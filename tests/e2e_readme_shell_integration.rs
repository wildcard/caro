//! Regression guard for #1804: every command in README.md's
//! "Shell Integration (Optional)" section must run and print a script.
//!
//! The section once said `caro init <shell>`, which exits 2 with a clap
//! error, so users who copied it got an error on every new shell.
use assert_cmd::Command;
use tempfile::TempDir;

/// Returns the `caro ...` command lines inside the code blocks of the
/// README's "Shell Integration (Optional)" section.
fn documented_commands() -> Vec<Vec<String>> {
    let readme = include_str!("../README.md");
    let start = readme
        .find("### Shell Integration (Optional)")
        .expect("README must keep the Shell Integration section");
    let rest = &readme[start + 3..];
    let section = &rest[..rest.find("\n### ").unwrap_or(rest.len())];

    let mut commands = Vec::new();
    let mut in_code = false;
    for line in section.lines() {
        if line.trim_start().starts_with("```") {
            in_code = !in_code;
            continue;
        }
        if !in_code {
            continue;
        }
        // `eval "$(caro shell-init zsh)"` or `caro shell-init fish | source`
        let cmd = match line.find("$(") {
            Some(i) => &line[i + 2..line[i..].find(')').map(|j| i + j).unwrap()],
            None => line.split('|').next().unwrap(),
        };
        let words: Vec<String> = cmd.split_whitespace().map(String::from).collect();
        if words.first().map(String::as_str) == Some("caro") {
            commands.push(words);
        }
    }
    commands
}

#[test]
fn readme_shell_integration_commands_print_a_script() {
    let commands = documented_commands();
    assert_eq!(
        commands.len(),
        3,
        "expected one snippet each for zsh, bash and fish, got {commands:?}"
    );

    let home = TempDir::new().unwrap();
    for words in commands {
        let out = Command::cargo_bin("caro")
            .unwrap()
            .args(&words[1..])
            .env("HOME", home.path())
            .env("XDG_CONFIG_HOME", home.path().join("config"))
            .env("XDG_DATA_HOME", home.path().join("data"))
            .output()
            .unwrap();
        assert!(
            out.status.success(),
            "README snippet `{}` failed: {}",
            words.join(" "),
            String::from_utf8_lossy(&out.stderr)
        );
        // `caro shell-init <shell>` starts with this header; checking it
        // catches a command that exits 0 but prints something else.
        let marker = format!("# caro shell integration ({})", words[words.len() - 1]);
        let stdout = String::from_utf8_lossy(&out.stdout);
        assert!(
            stdout.starts_with(&marker),
            "README snippet `{}` did not print the {} integration script",
            words.join(" "),
            words[words.len() - 1]
        );
    }
}
