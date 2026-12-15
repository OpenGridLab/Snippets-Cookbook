main :: IO ()
main = do
  input <- getLine
  let n = read input :: Int
  mapM_ putStrLn [fizzBuzz i | i <- [1..n]]
  where
    fizzBuzz i
      | i `mod` 15 == 0 = "FizzBuzz"
      | i `mod` 3 == 0  = "Fizz"
      | i `mod` 5 == 0  = "Buzz"
      | otherwise       = show i
