---
title: Arrays
order: 2
keywords: array arrays declare declaring list vector vec create index length size append matrix 2d zeros
description: Declare one, fill it, read an element, get its length, add to it.
---

## c
@see c/arrays c/memory-allocation c/pointers

```c Fixed size, known when you write the code
double v[5] = {0.1, 0.2, 0.3, 0.4, 0.5};
int counts[100] = {0};               // all 100 elements set to 0
size_t n = sizeof v / sizeof v[0];   // number of elements: 5

v[0] = 1.5;                          // first element
v[n - 1] = 9.9;                      // last element
```

- `double v[5]` makes room for 5 doubles, one after another in memory. The size must be a constant.
- `= {…}` fills it in order. `= {0}` sets every element to 0. Without an initialiser, a local array holds **garbage**.
- Indexes run from `0` to `n - 1`. C doesn't check the bounds: `v[5]` reads or writes past the end, silently.
- `sizeof v / sizeof v[0]` is the total bytes divided by the bytes per element. It only works where `v` was declared (see below).

```c Size only known at run time (e.g. from a file)
size_t n = 1000;
double *samples = malloc(n * sizeof *samples);
if (samples == NULL) { return 1; }   // out of memory

samples[0] = 1.5;                    // use it like an array
free(samples);                       // give the memory back
```

- `malloc` asks for `n` doubles' worth of memory and returns a **pointer** to the first one.
- `sizeof *samples` is the size of one element, so the line stays right if you change the type.
- You index a pointer exactly like an array. Every `malloc` needs one `free` when you're done.

```c Passing an array to a function
double mean(const double *x, size_t n) {
    double sum = 0;
    for (size_t k = 0; k < n; k++) sum += x[k];
    return sum / n;
}
```

- An array passed to a function turns into a pointer to its first element, so the function can't tell how long it is. **Always pass the length** too.
- `const` promises the function won't change the data.

```c 2-D: rows × columns
double grid[3][4] = {0};   // 3 rows, 4 columns
grid[1][2] = 7.0;          // row 1, column 2
```

- Index with `[row][column]`. Each row is stored after the previous one in memory.

> **In practice:** on a microcontroller, prefer fixed-size arrays (or `static` ones) over `malloc`. Their size is known when you compile, and there's no heap to run out of.

## cpp
@see cpp/vectors cpp/pairs-and-tuples cpp/algorithms

```cpp std::vector: the default choice
std::vector<double> v = {0.1, 0.2, 0.3};
v.push_back(0.4);            // add to the end
double first = v[0];
double last = v.back();
std::size_t n = v.size();    // 4

std::vector<double> zeros(1000, 0.0);   // 1000 elements, all 0
```

- `std::vector<double>` is a growable array of doubles. It frees its own memory, so no `malloc`/`free`.
- `push_back` appends, growing as needed. `size()` always knows the length.
- `v[i]` doesn't check the bounds (like C). `v.at(i)` does, and throws an error if `i` is out of range.

```cpp std::array: fixed size, like a C array that knows its length
std::array<int, 3> gains = {1, 2, 4};
std::size_t n = gains.size();   // 3
```

- The size is part of the type and must be a constant. It costs nothing more than a C array.

> **In practice:** pass vectors to functions as `const std::vector<double>&`. The `&` avoids copying the whole array.

## python
@glossary recipes
@see python/lists numpy/numpy-arrays numpy/slicing numpy/numpy-shape

```python A list: any values, grows freely
values = [0.1, 0.2, 0.3]
values.append(0.4)        # add to the end
first = values[0]
last = values[-1]         # negative counts from the end
n = len(values)           # 4
```

- Square brackets make a **list**. It can hold anything, even mixed types, and grows with `append`.
- Indexes start at `0`. `-1` is the last element, `-2` the one before.
- `len()` gives the number of elements.

```python A NumPy array: numbers you'll do maths on
import numpy as np

v = np.array([0.1, 0.2, 0.3])
zeros = np.zeros(1000)
t = np.linspace(0, 10, 501)    # 501 points from 0 to 10
t2 = np.arange(0, 10, 0.02)    # step 0.02, stops before 10
grid = np.zeros((3, 4))        # 3 rows, 4 columns
grid[1, 2] = 7.0
print(v * 2, v.mean(), grid.shape)
```

- `np.array(...)` turns a list into an array of one type. Maths then applies to every element at once: `v * 2` doubles them all.
- `linspace` takes a **number of points**. `arange` takes a **step** and leaves out the end value.
- `grid[row, col]` indexes 2-D arrays. `.shape` gives `(rows, cols)`.

> **In practice:** use lists to collect things as you go (lines of a log, file names). Turn them into a NumPy array once you have them all: `np.array(rows)`.
> **Watch out:** `b = a` doesn't copy, for lists or arrays: both names refer to the same data. Use `a.copy()`.

## matlab
@see matlab/numpy-arrays matlab/slicing matlab/lists

```matlab Vectors and matrices
v = [0.1 0.2 0.3];        % row vector (spaces or commas)
c = [0.1; 0.2; 0.3];      % column vector (semicolons)
z = zeros(1, 1000);       % 1 row, 1000 columns
t = linspace(0, 10, 501);
t2 = 0:0.02:10;           % start:step:stop (includes 10)
M = zeros(3, 4);
M(2, 3) = 7;              % row 2, column 3
```

- Everything in MATLAB is a matrix. `[a b c]` is one row, `[a; b; c]` is one column.
- Indexes start at **1**, with round brackets: `v(1)` is the first element, `v(end)` the last.
- `start:step:stop` includes `stop` when the step lands on it.
- `zeros(n)` with a single number makes an **n × n** matrix. Write `zeros(1, n)` for a vector.

```matlab Grow, measure, pick out
v(end + 1) = 0.4;         % append
n = numel(v);             % number of elements
[rows, cols] = size(M);
big = v(v > 0.15);        % elements over 0.15
```

- `numel` counts every element. `size` gives each dimension. `length` gives the longest dimension only, which can surprise you with matrices.
- `v(v > 0.15)` uses a true/false mask to keep the matching elements.

> **In practice:** if you know the final size, preallocate with `zeros` before a loop. Growing with `end + 1` inside a long loop is slow.

## rust
@see rust/vectors rust/iterators

```rust Fixed-size array
let v: [f64; 5] = [0.1, 0.2, 0.3, 0.4, 0.5];
let counts = [0u32; 100];   // 100 zeros
let first = v[0];
let n = v.len();            // 5
```

- `[f64; 5]` is "5 values of type f64". The length is part of the type and fixed.
- `[0u32; 100]` repeats one value 100 times.
- Indexing past the end **panics** (stops the program with an error) instead of reading garbage.

```rust Vec: growable
let mut v: Vec<f64> = Vec::new();
v.push(1.5);
v.push(2.5);
let zeros = vec![0.0; 1000];
let n = v.len();
let maybe = v.get(10);      // None instead of a panic
```

- `Vec<f64>` grows as you `push`. It needs `mut` because pushing changes it.
- `vec![x; n]` builds one with `n` copies of `x`.
- `v.get(i)` returns an `Option`: `Some(&value)` or `None` when out of range.

> **In practice:** functions should take `&[f64]` (a slice). It accepts arrays and Vecs alike, without copying.

## bash
@see bash/arrays bash/for-loop

```bash Create, read, add, count
rates=(10 50 100)
echo "${rates[0]}"          # first: 10
echo "${rates[@]}"          # all of them
rates+=(200)                # append
echo "${#rates[@]}"         # count: 4
```

- `name=(a b c)` with no spaces around `=` makes an array. Elements are separated by spaces.
- `${rates[@]}` expands to every element. Keep it in double quotes so values containing spaces stay whole.
- `${#rates[@]}` is the number of elements.

> **Watch out:** `$rates` on its own gives only the first element.
