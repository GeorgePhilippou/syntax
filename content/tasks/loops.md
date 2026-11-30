---
title: Loops
order: 4
keywords: loop loops for while iterate range repeat each index enumerate break continue count
description: Repeat something a number of times, or once for every item.
---

## c
@see c/for-loop c/arrays

```c Count, or go through an array
double v[4] = {0.1, 0.2, 0.3, 0.4};
size_t n = sizeof v / sizeof v[0];

for (size_t k = 0; k < n; k++) {
    printf("%zu: %.2f\n", k, v[k]);
}
```

- `for (start; keep going while; after each pass)`: here start at `k = 0`, continue while `k < n`, add 1 after each pass.
- `k < n` (not `<=`) because the last index is `n - 1`.
- `size_t` is the unsigned type for sizes and indexes. Print it with `%zu`.

```c While, and leaving early
int tries = 0;
while (tries < 10) {
    tries++;
    if (tries == 3) continue;   // skip the rest of this pass
    if (tries == 8) break;      // leave the loop now
}
```

- `while (condition)` repeats as long as the condition is true. It checks before each pass.
- `continue` jumps to the next pass. `break` leaves the loop completely.

> **In practice:** firmware main loops are usually `while (1) { … }`, which runs forever.

## cpp
@see cpp/if-else cpp/vectors cpp/algorithms

```cpp Over every element
std::vector<double> v = {0.1, 0.2, 0.3};
for (double x : v) {
    std::cout << x << '\n';
}
for (std::size_t k = 0; k < v.size(); k++) {
    std::cout << k << ": " << v[k] << '\n';
}
```

- `for (double x : v)` is a range-for: it runs once per element, with `x` as a copy of each.
- Use `for (double& x : v)` (with `&`) to change the elements in place, and `const auto& x` to read big objects without copying.
- The classic counting loop is the same as in C, using `v.size()` for the length.

## python
@glossary recipes
@see python/for-loop python/comprehensions numpy/vectorising

```python Count, or go through a list
for k in range(5):            # 0, 1, 2, 3, 4
    print(k)

for name in files:            # each item
    print(name)

for k, name in enumerate(files):   # index and item
    print(k, name)

for t, v in zip(times, volts):     # two lists side by side
    print(t, v)
```

- `range(5)` counts from 0 and **stops before** 5. `range(2, 10, 2)` gives 2, 4, 6, 8.
- `for item in collection` hands you each item in turn. No index needed.
- `enumerate` adds the index. `zip` pairs up items from two lists and stops at the shorter one.
- Indentation (4 spaces) marks what's inside the loop. There are no braces.

```python While, and building a list
results = []
for v in volts:
    if v < 0:
        continue           # skip this one
    results.append(v * 2)

squares = [v * 2 for v in volts if v >= 0]   # same, in one line
```

- `continue` skips to the next item. `break` leaves the loop.
- The last line is a **list comprehension**: `[expression for item in list if condition]`.

> **In practice:** with NumPy arrays you often don't need a loop at all. `volts * 2` or `volts[volts > 0]` work on everything at once and are much faster.

## matlab
@see matlab/for-loop

```matlab Count, or go through a vector
for k = 1:5
    fprintf('%d\n', k);
end

for k = 1:numel(v)
    fprintf('%d: %.2f\n', k, v(k));
end
```

- `1:5` is the vector `[1 2 3 4 5]`, and the loop takes each value in turn. It **includes** 5.
- Indexes start at 1, so `1:numel(v)` covers every element.
- Every block ends with `end`.

```matlab While, and leaving early
tries = 0;
while tries < 10
    tries = tries + 1;
    if tries == 3, continue; end
    if tries == 8, break; end
end
```

- There's no `++` in MATLAB. Write `tries = tries + 1`.
- `continue` and `break` work as in Python and C.

> **Watch out:** `for x = M` with a matrix loops over its **columns**, not its elements. Use `for x = M(:)'` for every element.

## rust
@see rust/for-loop rust/iterators

```rust Count, or go through a Vec
let v = vec![0.1, 0.2, 0.3];
for k in 0..5 {           // 0, 1, 2, 3, 4
    println!("{k}");
}
for x in &v {             // each element, borrowed
    println!("{x}");
}
for (k, x) in v.iter().enumerate() {
    println!("{k}: {x}");
}
```

- `0..5` is a range that stops before 5. `0..=5` includes it.
- `for x in &v` borrows each element, so `v` can still be used afterwards. Without `&`, the loop takes ownership and uses `v` up.
- `.iter().enumerate()` gives `(index, element)` pairs.

```rust While, loop and breaking out
let mut tries = 0;
while tries < 10 {
    tries += 1;
    if tries == 3 { continue; }
    if tries == 8 { break; }
}
let mut n = 0;
let found = loop {
    n += 1;
    if n * n > 50 { break n; }   // loop can return a value
};
```

- `loop` runs forever until a `break`. `break value` makes the whole `loop` produce that value.

## bash
@see bash/for-loop bash/batch

```bash Over files, a list or numbers
for f in data/*.csv; do
    echo "Processing $f"
done

for rate in 10 50 100; do
    echo "$rate mV/s"
done

for i in {1..5}; do
    echo "$i"
done
```

- `for name in items; do … done`: the items can be a glob like `*.csv`, words or a range `{1..5}`.
- `"$f"` in quotes keeps file names with spaces in one piece.

```bash Read a file line by line
while IFS= read -r line; do
    echo "got: $line"
done < log.txt
```

- `< log.txt` feeds the file into the loop. `read -r line` takes one line at a time.
- `IFS=` and `-r` keep leading spaces and backslashes exactly as they are.
