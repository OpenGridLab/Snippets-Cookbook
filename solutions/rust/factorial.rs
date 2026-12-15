use std::io::{self, Read};

fn factorial(n: i64) -> i64 {
    if n <= 1 {
        1
    } else {
        n * factorial(n - 1)
    }
}

fn main() {
    let mut input = String::new();
    if io::stdin().read_to_string(&mut input).is_ok() {
        if let Some(token) = input.split_whitespace().next() {
            if let Ok(n) = token.parse::<i64>() {
                println!("{}", factorial(n));
            }
        }
    }
}
