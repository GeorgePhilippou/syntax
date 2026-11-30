---
title: Reading CSV files
order: 3
keywords: read csv file load import columns comma table data parse rows readtable readmatrix pandas loadtxt open
description: Load a comma-separated file into numbers you can work with.
---

## python
@glossary recipes
@see pandas/pandas-basics pandas/pandas-clean numpy/loading-and-saving-arrays python/csv-files recipes/recipe-load-clean

```python pandas: a table with named columns (the usual choice)
import pandas as pd

df = pd.read_csv("run_150ms.csv")
print(df.head())             # first 5 rows
print(df.columns)            # column names

t = df["t_ms"].to_numpy() / 1000      # seconds
i = df["current_A"].to_numpy()
```

- `pd.read_csv` reads the whole file into a **DataFrame**: a table with named columns. It uses the first line as the header.
- `df.head()` and `df.columns` let you check it read what you expected.
- `df["t_ms"]` picks one column. `.to_numpy()` turns it into a NumPy array for maths and plotting.

```python Options you'll need for messy files
df = pd.read_csv(
    "session.csv",
    skiprows=3,              # skip lines before the header
    sep=";",                 # not a comma
    names=["t", "v", "i"],   # no header line: name the columns
    comment="#",             # ignore lines starting with #
)
df["i"] = pd.to_numeric(df["i"], errors="coerce")   # bad values become NaN
df = df.dropna()
```

- `skiprows`, `sep` and `comment` handle the junk that loggers put at the top of a file or between lines.
- With `names=`, pandas treats the first line as data. Add `header=0` as well if there *is* a header you want to replace.
- `to_numeric(..., errors="coerce")` turns anything that isn't a number into `NaN` instead of failing. `dropna()` then removes those rows.

```python NumPy only: a plain grid of numbers
import numpy as np

data = np.loadtxt("run.csv", delimiter=",", skiprows=1)
t, v = data[:, 0], data[:, 1]
```

- `loadtxt` gives one 2-D array: rows × columns. `skiprows=1` skips the header.
- `data[:, 0]` means every row, column 0. It fails on missing or text values. Use `np.genfromtxt` or pandas for those.

> **In practice:** if a column won't do maths, look for stray spaces in the header (`df.columns = df.columns.str.strip()`) or text in the values (`pd.to_numeric`).

## matlab
@see matlab/pandas-basics matlab/loading-and-saving-arrays

```matlab readtable: named columns
T = readtable('run_150ms.csv');
head(T)                   % first rows
t = T.t_ms / 1000;        % seconds
i = T.current_A;
```

- `readtable` reads the file into a **table**, using the header line as column names. `T.name` gets one column as a vector.
- MATLAB changes headers that aren't valid names. For example, `current (A)` becomes `current_A_`. Check `T.Properties.VariableNames` if a name doesn't work.

```matlab readmatrix: just the numbers
M = readmatrix('run.csv');    % header skipped automatically
t = M(:, 1);
v = M(:, 2);
```

- `readmatrix` gives a plain numeric matrix. Text that isn't a number becomes `NaN`.
- `M(:, 1)` means every row, column 1. Columns start at 1.

> **In practice:** messy files can be handled with options too: `readtable(f, 'NumHeaderLines', 3, 'Delimiter', ';')`.

## c
@see c/reading-a-file c/strings

```c Line by line with fgets and sscanf
FILE *f = fopen("run.csv", "r");
if (f == NULL) { perror("run.csv"); return 1; }

char line[256];
fgets(line, sizeof line, f);          // skip the header line

double t, v;
while (fgets(line, sizeof line, f)) {
    if (sscanf(line, "%lf,%lf", &t, &v) == 2) {
        printf("t=%.3f v=%.4f\n", t, v);
    }
}
fclose(f);
```

- `fopen(name, "r")` opens for reading and returns `NULL` if the file can't be opened. `perror` prints why.
- `fgets(buffer, size, f)` reads **one line** into `line`, at most `size - 1` characters. It returns `NULL` at the end of the file, which ends the loop.
- `sscanf(line, "%lf,%lf", &t, &v)` pulls two doubles out of the text. `%lf` means double. The commas in the pattern must match the file.
- It returns how many values it filled. Checking `== 2` skips blank or broken lines.
- `&t` passes the address, so `sscanf` can write into `t`.

> **Watch out:** `%f` is for `float`, `%lf` for `double` in `scanf`-style functions. But `printf` uses `%f` for both.

## cpp
@see cpp/reading-a-file cpp/strings

```cpp getline, then split on commas
std::ifstream file("run.csv");
if (!file) { std::cerr << "can't open run.csv\n"; return 1; }

std::string line;
std::getline(file, line);              // skip the header
std::vector<double> t, v;
while (std::getline(file, line)) {
    std::stringstream row(line);
    std::string a, b;
    std::getline(row, a, ',');
    std::getline(row, b, ',');
    t.push_back(std::stod(a));
    v.push_back(std::stod(b));
}
```

- `std::ifstream` opens the file. `!file` is true when it failed.
- `std::getline(file, line)` reads one line and returns false at the end, which stops the `while`.
- A `stringstream` lets you read from the line itself. `getline(row, a, ',')` reads up to the next comma.
- `std::stod` converts text to a double. It throws an exception if the text isn't a number.

## rust
@check program
@see rust/reading-a-file rust/result-and

```rust Read the file, split each line
use std::fs;

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let text = fs::read_to_string("run.csv")?;
    let mut t = Vec::new();
    let mut v = Vec::new();
    for line in text.lines().skip(1) {          // skip the header
        let cols: Vec<&str> = line.split(',').collect();
        if cols.len() < 2 { continue; }
        t.push(cols[0].trim().parse::<f64>()?);
        v.push(cols[1].trim().parse::<f64>()?);
    }
    println!("{} rows", t.len());
    Ok(())
}
```

- `fs::read_to_string` reads the whole file into one `String`. The `?` returns the error from `main` if it fails.
- `.lines().skip(1)` goes line by line, skipping the first.
- `.split(',')` breaks a line into pieces. `.collect()` gathers them into a `Vec<&str>`.
- `.trim().parse::<f64>()` turns `" 0.25"` into `0.25`. It returns an error (passed up by `?`) if the text isn't a number.

> **In practice:** for real-world files with quotes or missing values, the `csv` crate (`cargo add csv`) handles the edge cases.

## bash
@see bash/grep bash/pipes

```bash Loop over columns
tail -n +2 run.csv | while IFS=, read -r t v i; do
    echo "t=$t v=$v"
done
```

- `tail -n +2` prints from line 2 onward, which skips the header.
- `IFS=,` makes `read` split on commas. Each column lands in the next variable: `t`, `v`, `i`.

```bash Quick looks without a script
head -n 5 run.csv                      # first lines
wc -l run.csv                          # how many lines
cut -d, -f2 run.csv | sort -n | tail -1   # largest value in column 2
```

- `cut -d, -f2` keeps only column 2. Columns start at 1.
- These are good for checking a file before you write the real analysis in Python.
