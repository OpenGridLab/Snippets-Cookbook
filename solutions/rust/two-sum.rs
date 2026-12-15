use std::io::{self, Read};
use std::collections::HashMap;

fn main() {
    let mut input = String::new();
    if io::stdin().read_to_string(&mut input).is_err() { return; }
    let mut tokens = input.split_whitespace();
    let n: usize = tokens.next().unwrap().parse().unwrap();
    let target: i32 = tokens.next().unwrap().parse().unwrap();
    let mut seen = HashMap::new();
    for i in 0..n {
        let x: i32 = tokens.next().unwrap().parse().unwrap();
        if let Some(&prev) = seen.get(&(target - x)) {
            println!("{} {}", prev, i);
            return;
        }
        seen.insert(x, i);
    }
    println!("no answer");
}
