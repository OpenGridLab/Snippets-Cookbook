package main
import "fmt"
func main() {
    var n int
    if _, err := fmt.Scan(&n); err != nil { return }
    for i := 1; i <= n; i++ {
        if i % 15 == 0 { fmt.Println("FizzBuzz") } else
        if i % 3 == 0 { fmt.Println("Fizz") } else
        if i % 5 == 0 { fmt.Println("Buzz") } else {
            fmt.Println(i)
        }
    }
}
