use std::io::{self, Read};
fn main() {
    let mut input = String::new();
    if io::stdin().read_to_string(&mut input).is_err() { return; }
    if let Ok(n) = input.trim().parse::<i32>() {
        for i in 1..=n {
            if i % 15 == 0 { println!("FizzBuzz"); }
            else if i % 3 == 0 { println!("Fizz"); }
            else if i % 5 == 0 { println!("Buzz"); }
            else { println!("{}", i); }
        }
    }
}
