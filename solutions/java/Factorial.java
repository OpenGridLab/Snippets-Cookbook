import java.util.Scanner;

public class Factorial {
    // n! = n * (n-1)!, and the chain stops at 0! = 1.
    // A long holds the result up to 20!; beyond that it overflows.
    static long factorial(int n) {
        if (n <= 1) return 1;
        return n * factorial(n - 1);
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        System.out.println(factorial(in.nextInt()));
    }
}
