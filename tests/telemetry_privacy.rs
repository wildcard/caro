//! #794 privacy contract for the local telemetry commands.
//!
//! Runs the real `caro` binary against an isolated synthetic HOME/XDG tree.
//! No network, no real user data. Asserts that read-only and clear commands
//! never create a telemetry database or directory.
#![cfg(unix)]

use std::fs;
use std::path::{Path, PathBuf};
use std::process::{Command, Output};
use tempfile::TempDir;

fn caro(home: &Path, args: &[&str]) -> Output {
    Command::new(env!("CARGO_BIN_EXE_caro"))
        .args(args)
        .env("HOME", home)
        .env("XDG_DATA_HOME", home.join("data"))
        .env("XDG_CONFIG_HOME", home.join("config"))
        .env_remove("CARO_TELEMETRY_ENABLED")
        .output()
        .expect("failed to run caro")
}

/// Return every events.db file under `root`, recursively.
fn find_dbs(root: &Path) -> Vec<PathBuf> {
    let mut found = Vec::new();
    let mut stack = vec![root.to_path_buf()];
    while let Some(dir) = stack.pop() {
        let Ok(entries) = fs::read_dir(&dir) else {
            continue;
        };
        for entry in entries.flatten() {
            let path = entry.path();
            if path.is_dir() {
                stack.push(path);
            } else if path.file_name().is_some_and(|n| n == "events.db") {
                found.push(path);
            }
        }
    }
    found
}

#[test]
fn show_on_fresh_home_creates_no_database() {
    let home = TempDir::new().unwrap();
    let out = caro(home.path(), &["telemetry", "show"]);
    assert!(
        out.status.success(),
        "stderr: {}",
        String::from_utf8_lossy(&out.stderr)
    );
    assert!(String::from_utf8_lossy(&out.stdout).contains("No telemetry events queued"));
    assert!(
        find_dbs(home.path()).is_empty(),
        "show must not create events.db"
    );
}

#[test]
fn export_on_fresh_home_writes_empty_array_and_no_database() {
    let home = TempDir::new().unwrap();
    let target = home.path().join("export.json");
    let out = caro(
        home.path(),
        &["telemetry", "export", "-o", target.to_str().unwrap()],
    );
    assert!(
        out.status.success(),
        "stderr: {}",
        String::from_utf8_lossy(&out.stderr)
    );
    assert_eq!(fs::read_to_string(&target).unwrap().trim(), "[]");
    assert!(
        find_dbs(home.path()).is_empty(),
        "export must not create events.db"
    );
}

#[test]
fn clear_on_fresh_home_creates_nothing() {
    let home = TempDir::new().unwrap();
    let out = caro(home.path(), &["telemetry", "clear", "--force"]);
    assert!(
        out.status.success(),
        "stderr: {}",
        String::from_utf8_lossy(&out.stderr)
    );
    assert!(
        find_dbs(home.path()).is_empty(),
        "clear must not create events.db"
    );
}

#[test]
fn status_on_fresh_home_creates_no_database() {
    let home = TempDir::new().unwrap();
    let out = caro(home.path(), &["telemetry", "status"]);
    assert!(
        out.status.success(),
        "stderr: {}",
        String::from_utf8_lossy(&out.stderr)
    );
    assert!(
        find_dbs(home.path()).is_empty(),
        "status must not create events.db"
    );
}
