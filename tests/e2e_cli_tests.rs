/// End-to-End CLI Black-box Tests
///
/// These tests run the actual caro binary as a user would and verify behavior
/// from a user's perspective. Tests are based on the comprehensive manual QA
/// test cases and validate the complete user experience.
use std::io::Read;
use std::path::Path;
use std::process::{Command, Stdio};
use std::thread;
use std::time::{Duration, Instant};

use serde_json::Value;
use tempfile::TempDir;

/// Helper struct for running caro CLI commands and capturing output
struct CliTestRunner {
    binary_path: String,
    temp_dir: TempDir,
}

impl CliTestRunner {
    /// Create a new CLI test runner with temporary directory
    fn new() -> Self {
        let binary_path = if Path::new("target/debug/caro").exists() {
            "target/debug/caro".to_string()
        } else {
            // Fallback to cargo run for cases where binary isn't built
            "cargo".to_string()
        };

        let temp_dir = TempDir::new().expect("Failed to create temp dir");

        Self {
            binary_path,
            temp_dir,
        }
    }

    /// Run a caro command and return stdout, stderr, and exit status
    fn run_command(&self, args: &[&str]) -> CliTestResult {
        let start_time = std::time::Instant::now();

        let mut cmd = if self.binary_path == "cargo" {
            let mut cmd = Command::new("cargo");
            cmd.arg("run").arg("--");
            cmd.args(args);
            cmd
        } else {
            let mut cmd = Command::new(&self.binary_path);
            cmd.args(args);
            cmd
        };

        // Set clean environment
        cmd.env("CARO_CONFIG_DIR", self.temp_dir.path());
        cmd.env_remove("CARO_CACHE_DIR");

        let deadline = call_deadline();
        let output = run_with_deadline(&mut cmd, deadline);
        if output.timed_out {
            let tail: String = {
                let lines: Vec<&str> = output.stderr.lines().collect();
                lines[lines.len().saturating_sub(20)..].join("\n")
            };
            panic!(
                "caro call killed after the {:?} deadline (CARO_E2E_CALL_DEADLINE_SECS). Args: {:?}\nLast stderr lines:\n{}",
                deadline.unwrap_or_default(),
                args,
                tail
            );
        }

        let execution_time = start_time.elapsed();

        CliTestResult {
            stdout: output.stdout,
            stderr: output.stderr,
            exit_code: output.exit_code,
            execution_time,
        }
    }

    /// Run command and expect success (exit code 0)
    fn run_success(&self, args: &[&str]) -> String {
        let result = self.run_command(args);
        assert_eq!(
            result.exit_code, 0,
            "Command failed. Args: {:?}\nStdout: {}\nStderr: {}",
            args, result.stdout, result.stderr
        );
        result.stdout
    }

    /// Run command and expect failure (non-zero exit code)
    #[allow(dead_code)]
    fn run_failure(&self, args: &[&str]) -> CliTestResult {
        let result = self.run_command(args);
        assert_ne!(
            result.exit_code, 0,
            "Command unexpectedly succeeded. Args: {:?}\nStdout: {}",
            args, result.stdout
        );
        result
    }
}

/// Result of running a CLI command
#[derive(Debug)]
struct CliTestResult {
    stdout: String,
    stderr: String,
    exit_code: i32,
    execution_time: Duration,
}

/// Hard per-call deadline for one caro process (#1654), in seconds, from
/// `CARO_E2E_CALL_DEADLINE_SECS`. Unset, empty or `0` means no deadline.
fn call_deadline() -> Option<Duration> {
    std::env::var("CARO_E2E_CALL_DEADLINE_SECS")
        .ok()
        .and_then(|v| v.trim().parse::<u64>().ok())
        .filter(|secs| *secs > 0)
        .map(Duration::from_secs)
}

/// Output of one child process run by [`run_with_deadline`].
struct CallOutput {
    stdout: String,
    stderr: String,
    exit_code: i32,
    timed_out: bool,
}

/// Run `cmd` with piped output. When `deadline` passes, kill the child's whole
/// process group (Unix), so no orphan keeps the job busy, and reap it.
/// Output is drained on threads so a full pipe cannot block the child.
/// The own process group also means Ctrl-C on an interactive `cargo test`
/// does not reach the child; the deadline (or the run's end) stops it.
fn run_with_deadline(cmd: &mut Command, deadline: Option<Duration>) -> CallOutput {
    // stdin is null, as `Command::output()` sets it: caro reads stdin when it
    // is not a terminal, so an inherited open pipe would block every call.
    cmd.stdin(Stdio::null())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped());
    #[cfg(unix)]
    {
        use std::os::unix::process::CommandExt;
        cmd.process_group(0);
    }
    let start = Instant::now();
    let mut child = cmd.spawn().expect("Failed to execute caro");
    let mut out = child.stdout.take().expect("piped stdout");
    let mut err = child.stderr.take().expect("piped stderr");
    let out_reader = thread::spawn(move || {
        let mut buf = Vec::new();
        out.read_to_end(&mut buf).ok();
        buf
    });
    let err_reader = thread::spawn(move || {
        let mut buf = Vec::new();
        err.read_to_end(&mut buf).ok();
        buf
    });

    // Wait until the child has exited AND both pipes are closed: a descendant
    // can keep them open after the child exits. The deadline covers both.
    let pgid = child.id();
    let mut timed_out = false;
    let mut exited = false;
    loop {
        if !exited {
            exited = child.try_wait().expect("Failed to poll caro").is_some();
        }
        if exited && out_reader.is_finished() && err_reader.is_finished() {
            break;
        }
        if deadline.is_some_and(|d| start.elapsed() >= d) {
            timed_out = true;
            // The group id stays reserved while any member lives, so this is
            // safe even after the child itself was reaped.
            #[cfg(unix)]
            // SAFETY: plain syscall; a negative pid signals the whole group.
            unsafe {
                libc::kill(-(pgid as i32), libc::SIGKILL);
            }
            #[cfg(not(unix))]
            child.kill().ok();
            break;
        }
        thread::sleep(Duration::from_millis(20));
    }
    // Reaps the child, or returns the status `try_wait` already cached.
    let status = child.wait().expect("Failed to reap caro");

    let stdout = out_reader.join().expect("stdout reader");
    let stderr = err_reader.join().expect("stderr reader");
    CallOutput {
        stdout: String::from_utf8_lossy(&stdout).to_string(),
        stderr: String::from_utf8_lossy(&stderr).to_string(),
        exit_code: status.code().unwrap_or(-1),
        timed_out,
    }
}

/// Deadline tests (#1654). They run `sh`, not caro: no model, no network.
#[cfg(unix)]
mod harness_deadline {
    use super::*;

    fn sh(script: &str) -> Command {
        let mut cmd = Command::new("sh");
        cmd.arg("-c").arg(script);
        cmd
    }

    /// Running, not a zombie. A killed orphan can stay a zombie when PID 1
    /// does not reap it (some containers), so read /proc where it exists.
    fn alive(pid: i32) -> bool {
        if let Ok(stat) = std::fs::read_to_string(format!("/proc/{pid}/stat")) {
            let state = stat.rsplit(')').next().unwrap_or("").trim_start();
            return !state.starts_with('Z') && !state.starts_with('X');
        }
        // SAFETY: signal 0 only checks that the process exists.
        unsafe { libc::kill(pid, 0) == 0 }
    }

    #[test]
    fn no_deadline_keeps_exit_code_and_output() {
        let out = run_with_deadline(&mut sh("echo hi; exit 3"), None);
        assert!(!out.timed_out);
        assert_eq!(out.exit_code, 3);
        assert_eq!(out.stdout.trim(), "hi");
    }

    #[test]
    fn hung_call_is_killed_at_deadline() {
        let start = Instant::now();
        let out = run_with_deadline(&mut sh("sleep 30"), Some(Duration::from_millis(300)));
        assert!(out.timed_out);
        assert!(
            start.elapsed() < Duration::from_secs(5),
            "took {:?}",
            start.elapsed()
        );
    }

    #[test]
    fn deadline_kills_the_whole_process_group() {
        // The shell prints its background child's pid, then waits on it.
        let out = run_with_deadline(
            &mut sh("sleep 30 & echo $!; wait"),
            Some(Duration::from_millis(300)),
        );
        assert!(out.timed_out);
        let grandchild: i32 = out.stdout.trim().parse().expect("grandchild pid");
        thread::sleep(Duration::from_millis(200));
        assert!(
            !alive(grandchild),
            "grandchild {grandchild} survived the deadline"
        );
    }

    /// The child exits but a descendant keeps stdout open: draining must
    /// still stop at the deadline.
    #[test]
    fn deadline_covers_output_held_by_a_descendant() {
        let start = Instant::now();
        let out = run_with_deadline(
            &mut sh("sleep 30 & echo started"),
            Some(Duration::from_millis(300)),
        );
        assert!(out.timed_out);
        assert!(
            start.elapsed() < Duration::from_secs(5),
            "took {:?}",
            start.elapsed()
        );
    }

    /// caro reads stdin when it is not a terminal, so the child must get
    /// /dev/null, as `Command::output()` gave it, not the test's stdin.
    #[test]
    fn child_stdin_is_null_not_inherited() {
        let out = run_with_deadline(&mut sh("cat; echo done"), Some(Duration::from_secs(5)));
        assert!(!out.timed_out, "child blocked reading inherited stdin");
        assert_eq!(out.stdout, "done\n");
    }

    #[test]
    fn large_output_does_not_block_the_child() {
        let out = run_with_deadline(
            &mut sh("head -c 2000000 /dev/zero | tr '\\0' x"),
            Some(Duration::from_secs(10)),
        );
        assert!(!out.timed_out);
        assert_eq!(out.stdout.len(), 2_000_000);
    }
}

// =============================================================================
// E2E Test Suite A: Core CLI Functionality
// =============================================================================

/// E2E-A1: Help Output Test
/// Verifies that --help produces comprehensive help information
#[test]
fn e2e_help_output() {
    let runner = CliTestRunner::new();
    let output = runner.run_success(&["--help"]);

    // Verify essential help content
    assert!(output.contains("caro converts natural language"));
    assert!(output.contains("Usage: caro"));
    assert!(output.contains("--shell"));
    assert!(output.contains("--safety"));
    assert!(output.contains("--output"));
    assert!(output.contains("--verbose"));
    assert!(output.contains("--version"));

    // Verify help describes shell options
    assert!(output.contains("bash") || output.contains("Shell type"));

    println!("✅ E2E-A1: Help output contains all expected elements");
}

/// E2E-A2: Version Information Test
/// Verifies that --version shows correct version format
#[test]
fn e2e_version_information() {
    let runner = CliTestRunner::new();
    let output = runner.run_success(&["--version"]);

    // Should show version in format "caro X.Y.Z"
    assert!(output.contains("caro"));
    assert!(output.matches(char::is_numeric).count() >= 3); // At least X.Y.Z

    println!("✅ E2E-A2: Version information displayed correctly");
}

/// E2E-A3: Basic Command Generation Test
/// Verifies that simple natural language input produces shell command output
#[test]
fn e2e_basic_command_generation() {
    let runner = CliTestRunner::new();
    let output = runner.run_success(&["list files in current directory"]);

    // Should contain command output
    assert!(output.contains("Command:") || output.len() > 10);
    assert!(!output.is_empty());

    // Should not contain error messages
    assert!(!output.to_lowercase().contains("error"));
    assert!(!output.to_lowercase().contains("failed"));

    println!("✅ E2E-A3: Basic command generation works");
}

/// E2E-A4: Performance Test - Startup Time
/// Verifies that CLI startup is reasonably fast
#[test]
fn e2e_performance_startup_time() {
    let runner = CliTestRunner::new();
    let result = runner.run_command(&["--version"]);

    // CLI should start within reasonable time (allowing for compilation in CI)
    assert!(
        result.execution_time < Duration::from_secs(30),
        "CLI startup took too long: {:?}",
        result.execution_time
    );

    println!(
        "✅ E2E-A4: CLI startup time acceptable ({:?})",
        result.execution_time
    );
}

// =============================================================================
// E2E Test Suite B: Output Formats
// =============================================================================

/// E2E-B1: JSON Output Format Test
/// Verifies that --output json produces valid JSON
#[test]
fn e2e_json_output_format() {
    let runner = CliTestRunner::new();
    // Note: Flags must come BEFORE trailing args with unquoted prompts
    let output = runner.run_success(&["--output", "json", "show", "disk", "usage"]);

    // Should be valid JSON
    let json_result: Result<Value, _> = serde_json::from_str(&output);
    assert!(json_result.is_ok(), "Output is not valid JSON: {}", output);

    let json_value = json_result.unwrap();

    // Should contain expected fields
    assert!(json_value.get("generated_command").is_some());
    assert!(json_value.get("explanation").is_some());

    println!("✅ E2E-B1: JSON output format is valid and complete");
}

/// E2E-B2: YAML Output Format Test
/// Verifies that --output yaml produces valid YAML
///
/// Quarantined (weekly flaky-test scan, 2026-12-07): flaked at 8.3% (2/24
/// Extended Tests runs this week) on the TinyLlama and Qwen 0.5B legs.
/// Root cause: `AgentLoop`'s hardcoded 15s timeout (src/agent/mod.rs) gives
/// repair only `timeout / 2` = 7.5s; under CI load the initial generation
/// occasionally eats that whole budget before validation even runs, so the
/// "Timeout approaching, skipping repair" branch fires and the command
/// fails validation with no chance to self-correct. Re-enable once the
/// repair-timeout budget is fixed or made configurable for CI (tracked:
/// open an issue referencing this PR).
#[test]
#[ignore = "flaky: races AgentLoop's repair-timeout budget under CI load, see test doc comment"]
fn e2e_yaml_output_format() {
    let runner = CliTestRunner::new();
    // Note: Flags must come BEFORE trailing args with unquoted prompts
    let output = runner.run_success(&["--output", "yaml", "show", "system", "info"]);

    // Should contain YAML-style output
    assert!(output.contains(":"));
    assert!(!output.starts_with("{")); // Not JSON

    // Should contain expected fields
    assert!(output.contains("generated_command") || output.contains("command"));
    assert!(output.contains("explanation"));

    println!("✅ E2E-B2: YAML output format is properly structured");
}

/// E2E-B3: Plain Output Format Test
/// Verifies that plain output (default) is human-readable
#[test]
fn e2e_plain_output_format() {
    let runner = CliTestRunner::new();
    let output = runner.run_success(&["list files"]);

    // Plain output should be human-readable
    assert!(!output.starts_with("{")); // Not JSON
    assert!(!output.contains("generated_command:")); // Not YAML

    // Should contain readable command information
    assert!(output.contains("Command:") || output.len() > 5);

    println!("✅ E2E-B3: Plain output format is human-readable");
}

// =============================================================================
// E2E Test Suite C: Shell Types and Configuration
// =============================================================================

/// E2E-C1: Shell Type Selection Test
/// Verifies that different shell types are accepted
#[test]
fn e2e_shell_type_selection() {
    let runner = CliTestRunner::new();

    let shells = ["bash", "zsh", "fish", "sh"];

    for shell in &shells {
        // Flags go before the prompt: trailing words after the prompt join it
        // (`trailing_var_arg`), which sent "list files --shell bash" to the
        // model instead of testing `--shell` (#1654).
        let output = runner.run_success(&["--shell", shell, "list files"]);
        assert!(!output.is_empty(), "No output for shell: {}", shell);
        assert!(
            !output.to_lowercase().contains("error"),
            "Error with shell {}: {}",
            shell,
            output
        );
    }

    println!("✅ E2E-C1: All major shell types accepted (bash, zsh, fish, sh)");
}

/// E2E-C2: Safety Level Configuration Test
/// Verifies that different safety levels are accepted
#[test]
fn e2e_safety_level_configuration() {
    let runner = CliTestRunner::new();

    let safety_levels = ["strict", "moderate", "permissive"];

    for level in &safety_levels {
        let output =
            runner.run_success(&["list all files in current directory", "--safety", level]);
        assert!(!output.is_empty(), "No output for safety level: {}", level);
        assert!(
            !output.to_lowercase().contains("error"),
            "Error with safety level {}: {}",
            level,
            output
        );
    }

    println!("✅ E2E-C2: All safety levels accepted (strict, moderate, permissive)");
}

/// E2E-C3: Configuration Display Test
/// Verifies that --show-config displays configuration information
#[test]
fn e2e_configuration_display() {
    let runner = CliTestRunner::new();
    let output = runner.run_success(&["--show-config"]);

    // Should contain configuration information
    assert!(output.contains("Configuration") || output.contains("config"));
    assert!(output.contains("Safety level") || output.contains("safety"));

    println!("✅ E2E-C3: Configuration display shows relevant information");
}

// =============================================================================
// E2E Test Suite D: Error Handling and Edge Cases
// =============================================================================

/// E2E-D1: Empty Input Handling Test
/// Verifies that empty input displays help message (WP05: SC-004)
#[test]
fn e2e_empty_input_handling() {
    let runner = CliTestRunner::new();
    let result = runner.run_command(&[""]);

    // Should succeed (exit code 0) and show help message
    assert_eq!(
        result.exit_code, 0,
        "Should succeed with help display when empty prompt provided"
    );
    assert!(
        result.stdout.contains("Usage: caro [OPTIONS] <PROMPT>"),
        "Should show help message, got: {}",
        result.stdout
    );
    assert!(
        result.stdout.contains("Examples:"),
        "Help should include examples"
    );

    println!("✅ E2E-D1: Empty input displays help message (SC-004)");
}

/// E2E-D2: Invalid Shell Type Handling Test
/// Verifies handling of invalid shell types
#[test]
#[ignore = "LLM-dependent test - flaky on CI without proper model"]
fn e2e_invalid_shell_type_handling() {
    let runner = CliTestRunner::new();
    let result = runner.run_command(&["test command", "--shell", "invalid_shell"]);

    // Should either succeed with warning or fail with clear error
    if result.exit_code == 0 {
        // If it succeeds, should contain a warning
        let combined_output = format!("{}{}", result.stdout, result.stderr);
        assert!(
            combined_output.to_lowercase().contains("warning")
                || combined_output.to_lowercase().contains("invalid")
                || combined_output.to_lowercase().contains("default"),
            "No warning for invalid shell. Output: {}",
            combined_output
        );
    } else {
        // If it fails, error should be clear
        assert!(
            !result.stderr.is_empty() || !result.stdout.is_empty(),
            "No error message for invalid shell"
        );
    }

    println!("✅ E2E-D2: Invalid shell type handled appropriately");
}

/// E2E-D3: Long Input Handling Test
/// Verifies handling of very long command inputs
#[test]
fn e2e_long_input_handling() {
    let runner = CliTestRunner::new();
    let long_input = "a".repeat(1000);
    let result = runner.run_command(&[&long_input]);

    // Should handle long input without crashing (exit or clean error, not panic)
    // The model may fail on gibberish input, but the binary should not crash
    assert!(
        result.exit_code == 0
            || !result.stderr.contains("panic") && !result.stderr.contains("thread"),
        "Process crashed with long input: {}",
        result.stderr
    );

    println!(
        "✅ E2E-D3: Long input (1000 chars) handled successfully (exit code: {})",
        result.exit_code
    );
}

/// E2E-D4: Special Characters Handling Test
/// Verifies handling of special characters in input
#[test]
fn e2e_special_characters_handling() {
    let runner = CliTestRunner::new();
    let special_input = "test with special chars: @#$%^&*()[]{}|\\;':\"<>?,./";
    let output = runner.run_success(&[special_input]);

    // Should handle special characters without crashing
    assert!(!output.is_empty());

    println!("✅ E2E-D4: Special characters handled successfully");
}

// =============================================================================
// E2E Test Suite E: Verbose Mode and Debugging
// =============================================================================

/// E2E-E1: Verbose Mode Test
/// Verifies that --verbose provides additional debugging information
#[test]
#[ignore = "Test uses incorrect CLI interface - test subcommand doesn't accept natural language"]
fn e2e_verbose_mode() {
    let runner = CliTestRunner::new();
    let normal_output = runner.run_success(&["test", "command"]);
    // Note: Flags must come BEFORE trailing args
    let verbose_output = runner.run_success(&["--verbose", "test", "command"]);

    // Verbose output should contain more information
    assert!(
        verbose_output.len() >= normal_output.len(),
        "Verbose output should be longer or equal to normal output"
    );

    // Should contain debug information
    assert!(
        verbose_output.contains("Debug")
            || verbose_output.contains("Backend")
            || verbose_output.contains("Generated in"),
        "Verbose output should contain debug information: {}",
        verbose_output
    );

    println!("✅ E2E-E1: Verbose mode provides additional debugging information");
}

/// E2E-E2: Timing Information Test
/// Verifies that verbose mode includes timing information
#[test]
fn e2e_timing_information() {
    let runner = CliTestRunner::new();
    // Note: Flags must come BEFORE trailing args
    let output = runner.run_success(&["--verbose", "test", "command"]);

    // Should contain timing information in verbose mode
    assert!(
        output.contains("ms") || output.contains("time") || output.contains("Generated in"),
        "Verbose output should contain timing information: {}",
        output
    );

    println!("✅ E2E-E2: Timing information displayed in verbose mode");
}

// =============================================================================
// E2E Test Suite F: Integration and Workflow Tests
// =============================================================================

/// E2E-F1: Complete Workflow Test
/// Tests a complete user workflow with multiple options
#[test]
fn e2e_complete_workflow() {
    let runner = CliTestRunner::new();

    // Test complex command with multiple options
    // Note: All flags must come BEFORE trailing args
    let output = runner.run_success(&[
        "--shell",
        "bash",
        "--safety",
        "moderate",
        "--output",
        "json",
        "--verbose",
        "find",
        "all",
        "Python",
        "files",
        "in",
        "the",
        "project",
    ]);

    // Should produce valid JSON with debug info
    let json_result: Result<Value, _> = serde_json::from_str(&output);
    assert!(
        json_result.is_ok(),
        "Complex workflow should produce valid JSON"
    );

    println!("✅ E2E-F1: Complete workflow with all options works correctly");
}

/// E2E-F2: Multiple Commands Performance Test
/// Tests running multiple commands in sequence
#[test]
fn e2e_multiple_commands_performance() {
    let runner = CliTestRunner::new();

    let commands = [
        "list files",
        "show date",
        "check disk space",
        "display environment variables",
    ];

    let start_time = std::time::Instant::now();

    for cmd in &commands {
        let output = runner.run_success(&[cmd]);
        assert!(!output.is_empty(), "Command '{}' produced no output", cmd);
    }

    let total_time = start_time.elapsed();

    // Multiple commands should complete in reasonable time
    assert!(
        total_time < Duration::from_secs(60),
        "Multiple commands took too long: {:?}",
        total_time
    );

    println!("✅ E2E-F2: Multiple commands completed in {:?}", total_time);
}

/// E2E-F3: Output Consistency Test
/// Verifies that the same input produces consistent output
#[test]
fn e2e_output_consistency() {
    let runner = CliTestRunner::new();

    let test_input = "show current directory";
    let output1 = runner.run_success(&[test_input]);
    let output2 = runner.run_success(&[test_input]);

    // Outputs should be consistent (same command, same explanation structure)
    // Allow for minor variations in timing or mock data
    assert!(!output1.is_empty() && !output2.is_empty());
    assert_eq!(output1.len(), output2.len());

    println!("✅ E2E-F3: Output consistency verified for repeated commands");
}

// =============================================================================
// Test Utilities and Helpers
// =============================================================================

/// Helper function to build the binary before running E2E tests
/// This ensures we have a fresh binary for testing
#[cfg(test)]
fn ensure_binary_built() {
    use std::process::Command;

    let output = Command::new("cargo")
        .args(["build", "--bin", "caro"])
        .output()
        .expect("Failed to build caro binary");

    if !output.status.success() {
        panic!(
            "Failed to build caro binary: {}",
            String::from_utf8_lossy(&output.stderr)
        );
    }
}

/// Integration test that runs a subset of critical E2E tests
/// This can be used in CI/CD pipelines for quick validation
#[test]
fn e2e_smoke_test_suite() {
    ensure_binary_built();

    let runner = CliTestRunner::new();

    // Critical functionality tests
    println!("Running E2E smoke tests...");

    // Test 1: Basic functionality
    let help_output = runner.run_success(&["--help"]);
    assert!(help_output.contains("caro"));

    // Test 2: Command generation with unquoted prompt
    let cmd_output = runner.run_success(&["list", "files"]);
    assert!(!cmd_output.is_empty());

    // Test 3: JSON output (flags must come before trailing args)
    let json_output = runner.run_success(&["--output", "json", "test"]);
    assert!(serde_json::from_str::<Value>(&json_output).is_ok());

    // Test 4: Error handling
    let _result = runner.run_command(&["", "--shell", "invalid"]);
    // Should not panic regardless of output

    println!("✅ E2E Smoke Test Suite: All critical tests passed");
}

// =============================================================================
// E2E Test Documentation and Usage
// =============================================================================

#[cfg(test)]
mod e2e_documentation {
    //! # End-to-End Test Documentation
    //!
    //! ## Overview
    //! These E2E tests validate the caro CLI from a user's perspective by running
    //! the actual binary and testing complete workflows.
    //!
    //! ## Test Categories
    //! - **Suite A**: Core CLI functionality (help, version, basic commands)
    //! - **Suite B**: Output formats (JSON, YAML, plain text)
    //! - **Suite C**: Shell types and configuration
    //! - **Suite D**: Error handling and edge cases
    //! - **Suite E**: Verbose mode and debugging
    //! - **Suite F**: Integration and workflow tests
    //!
    //! ## Running Tests
    //! ```bash
    //! # Run all E2E tests
    //! cargo test e2e_
    //!
    //! # Run specific test suite
    //! cargo test e2e_json_output_format
    //!
    //! # Run smoke tests (critical functionality only)
    //! cargo test e2e_smoke_test_suite
    //! ```
    //!
    //! ## Test Environment
    //! - Uses temporary directories for configuration isolation
    //! - Builds fresh binary before testing (when needed)
    //! - Tests actual CLI behavior as users would experience
    //!
    //! ## Adding New Tests
    //! 1. Follow naming convention: `e2e_[category]_[description]`
    //! 2. Use `CliTestRunner` for consistent test execution
    //! 3. Verify both success and failure scenarios
    //! 4. Include meaningful assertions and error messages
    //!
    //! ## CI/CD Integration
    //! These tests are designed to run in CI environments and validate
    //! that the CLI behaves correctly in real deployment scenarios.
}

// =============================================================================
// Feature 002: Unquoted CLI Arguments - E2E Tests
// =============================================================================

/// T007: Test basic unquoted prompt (US1 acceptance scenario 1)
/// Verifies that `caro list files` works without quotes
#[test]
fn e2e_unquoted_prompt_basic() {
    let runner = CliTestRunner::new();
    let output = runner.run_success(&["list", "files"]);

    // Should generate a command (not error)
    assert!(
        output.contains("Command:") || output.contains("ls"),
        "Expected command output, got: {}",
        output
    );

    println!("✅ T007: Basic unquoted prompt works");
}

/// T008: Test quoted prompt backward compatibility (US2 acceptance scenario 1)
/// Verifies that `caro "list files"` still works as before
#[test]
fn e2e_quoted_prompt_backward_compat() {
    let runner = CliTestRunner::new();
    let output = runner.run_success(&["list files"]);

    // Should generate a command (backward compatibility maintained)
    assert!(
        output.contains("Command:") || output.contains("ls"),
        "Expected command output, got: {}",
        output
    );

    println!("✅ T008: Quoted prompt backward compatibility maintained");
}

/// T009: Test flags before unquoted prompt (US1 acceptance scenario 3)
/// Verifies that `caro --verbose list files` parses flags correctly
#[test]
fn e2e_flags_before_unquoted_prompt() {
    let runner = CliTestRunner::new();
    let output = runner.run_success(&["--verbose", "list", "files"]);

    // Should generate a command with verbose mode
    assert!(
        output.contains("Command:") || output.contains("ls"),
        "Expected command output, got: {}",
        output
    );

    println!("✅ T009: Flags before unquoted prompt work correctly");
}

/// T010: Test multi-word unquoted prompts (US1 acceptance scenario 2)
/// Verifies that `caro find large files in current directory` works
#[test]
fn e2e_multi_word_unquoted_prompt() {
    let runner = CliTestRunner::new();
    let output = runner.run_success(&["find", "large", "files", "in", "current", "directory"]);

    // Should generate a command
    assert!(
        output.contains("Command:") || output.contains("find"),
        "Expected command output, got: {}",
        output
    );

    println!("✅ T010: Multi-word unquoted prompts work correctly");
}

// =============================================================================
// Feature 002: Flag and Stdin Input - E2E Tests (WP04)
// =============================================================================

/// T019: Test -p/--prompt flag (US3 acceptance scenario 1)
/// Verifies that `caro -p "list files"` works for non-interactive mode
#[test]
fn e2e_prompt_flag() {
    let runner = CliTestRunner::new();
    let output = runner.run_success(&["-p", "list files"]);

    // Should generate a command
    assert!(
        output.contains("Command:") || output.contains("ls"),
        "Expected command output, got: {}",
        output
    );

    println!("✅ T019: -p/--prompt flag works");
}

/// T019b: Test --prompt long form
#[test]
fn e2e_prompt_flag_long_form() {
    let runner = CliTestRunner::new();
    let output = runner.run_success(&["--prompt", "find large files"]);

    // Should generate a command
    assert!(
        output.contains("Command:"),
        "Expected command output, got: {}",
        output
    );

    println!("✅ T019b: --prompt long form works");
}

/// T020: Test stdin piping (US4 acceptance scenario 1)
/// Note: E2E testing of actual piping is complex; we verify the mechanism works
/// Real stdin piping would be: echo "list files" | caro
#[test]
fn e2e_stdin_mechanism() {
    // This tests that the stdin reading mechanism exists
    // Actual piping is tested in integration/manual testing
    let runner = CliTestRunner::new();

    // When no stdin and no args, should show help (WP05)
    let result = runner.run_command(&[]);

    // Should succeed and show help message
    assert_eq!(
        result.exit_code, 0,
        "Should show help when no prompt provided"
    );
    assert!(
        result.stdout.contains("Usage: caro"),
        "Should display help message, got: {}",
        result.stdout
    );

    println!("✅ T020: Stdin mechanism verified (full piping tested manually)");
}

/// T021: Test precedence - flag overrides trailing args
#[test]
fn e2e_flag_overrides_trailing() {
    let runner = CliTestRunner::new();
    let output = runner.run_success(&["-p", "list files", "should", "be", "ignored"]);

    // Should use the flag prompt, not trailing args
    assert!(
        output.contains("Command:") || output.contains("ls"),
        "Expected command from flag prompt, got: {}",
        output
    );

    println!("✅ T021: Flag correctly overrides trailing args");
}

/// T022: Test non-interactive mode with -p flag
/// Verifies SC-005: Non-interactive mode works with -p flag
#[test]
fn e2e_noninteractive_with_flag() {
    let runner = CliTestRunner::new();

    // Using -p flag should work in non-interactive environments
    let output = runner.run_success(&["-p", "list files", "--output", "json"]);

    // Should generate output without prompting for confirmation
    assert!(
        output.contains("generated_command") || output.contains("Command:"),
        "Expected non-interactive output, got: {}",
        output
    );

    println!("✅ T022: Non-interactive mode with -p flag works (SC-005)");
}

// =============================================================================
// E2E Test Suite F: Shell Operator Handling (WP06)
// =============================================================================

/// E2E-F1: Shell operator truncation test
/// Verifies that standalone shell operators truncate the prompt (SC-007)
#[test]
fn e2e_shell_operator_truncation() {
    let runner = CliTestRunner::new();

    // Note: In shell, operators are usually processed before reaching the binary
    // This test simulates edge cases (quoted operators, scripts)
    // Testing with quoted operators to prevent shell from processing them
    let output = runner.run_success(&["list", "files", ">", "output.txt"]);

    // The prompt should be truncated to "list files" (before the >)
    // The command generation should work based on the truncated prompt
    assert!(
        output.contains("Command:") || output.contains("ls"),
        "Should generate command for truncated prompt, got: {}",
        output
    );

    println!("✅ E2E-F1: Shell operator truncation works (SC-007)");
}

/// E2E-F2: Embedded operator not truncated
/// Verifies that embedded operators (not standalone) are preserved
#[test]
fn e2e_embedded_operator_preserved() {
    let runner = CliTestRunner::new();

    // Embedded operator should NOT cause truncation
    let output = runner.run_success(&["find", "files>output.txt"]);

    // Should process the full prompt including the embedded operator
    assert!(
        output.contains("Command:"),
        "Should generate command with embedded operator, got: {}",
        output
    );

    println!("✅ E2E-F2: Embedded operators preserved correctly");
}
