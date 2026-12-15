use std::io::{self, BufRead};

fn main() {
    let stdin = io::stdin();
    if let Some(Ok(line)) = stdin.lock().lines().next() {
        let reversed: String = line.chars().rev().collect();
        println!("{}", reversed);
    }
}
