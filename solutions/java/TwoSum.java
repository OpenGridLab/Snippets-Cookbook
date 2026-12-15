import java.util.HashMap;
import java.util.Map;
import java.util.Scanner;

public class TwoSum {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();
        int target = in.nextInt();

        // Remember each number's index. For every new number, check whether
        // the number it needs was already seen.
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < n; i++) {
            int x = in.nextInt();
            if (seen.containsKey(target - x)) {
                System.out.println(seen.get(target - x) + " " + i);
                return;
            }
            seen.put(x, i);
        }
        System.out.println("no answer");
    }
}
