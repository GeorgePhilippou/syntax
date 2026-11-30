---
title: Strings
order: 5
keywords: string strings text format number to string convert compare join split replace concatenate sprintf printf fstring
description: Put numbers into text, turn text into numbers, compare, split and join.
---

## python
@see python/strings python/printing-output

```python Numbers into text: f-strings
rate, i = 50, 1.2345e-6
label = f"{rate} mV/s"              # '50 mV/s'
msg = f"I = {i * 1e6:.2f} µA"       # 'I = 1.23 µA'
name = f"run_{3:03d}.csv"           # 'run_003.csv'
```

- An `f` before the quotes lets you put any expression in `{…}`.
- After a `:` comes the format. `.2f` gives 2 decimal places, `.3e` scientific notation, `03d` an integer padded with zeros to 3 digits.

```python Text into numbers, and back
x = float("0.250")     # 0.25
n = int("42")          # 42
s = str(3.5)           # '3.5'
```

- `float()` and `int()` raise a `ValueError` if the text isn't a number. Wrap them in `try`/`except` for untrusted input.

```python Split, join, find, replace, compare
parts = "t=12,v=0.25".split(",")     # ['t=12', 'v=0.25']
joined = ", ".join(["a", "b", "c"])  # 'a, b, c'
"run" in "run_001.csv"               # True
"run_001.csv".replace("_", "-")      # 'run-001.csv'
"  hi \n".strip()                    # 'hi'
"ABC".lower() == "abc"               # True
"data.csv".endswith(".csv")          # True
```

- `split(sep)` breaks a string into a list. `sep.join(list)` glues a list back together with `sep` between items.
- Strings can't be changed in place. `replace`, `strip` and `lower` return a **new** string.
- `==` compares the contents, as you'd expect.

## matlab
@see matlab/strings matlab/printing-output

```matlab Numbers into text
rate = 50; i = 1.2345e-6;
label = sprintf('%d mV/s', rate);          % '50 mV/s'
msg = sprintf('I = %.2f µA', i * 1e6);
s = num2str(3.5);                          % '3.5'
name = "run_" + 3 + ".csv";                % "run_3.csv" (string)
```

- `sprintf` uses C-style formats: `%d` integer, `%.2f` 2 decimals, `%e` scientific.
- `'single quotes'` make a **char array**, `"double quotes"` make a **string**. With strings, `+` joins text and converts numbers for you.

```matlab Text into numbers, compare, split, replace
x = str2double('0.250');            % 0.25 (NaN if not a number)
same = strcmp('abc', 'abc');        % true
parts = split("t=12,v=0.25", ",");
s = strrep('run_001.csv', '_', '-');
has = contains('run_001.csv', 'run');
```

- `str2double` returns `NaN` instead of failing, so check with `isnan`.
- Use `strcmp` to compare char arrays. `==` on two char arrays compares letter by letter, and fails when the lengths differ.

## c
@see c/strings c/printing-output c/character-tests

```c Numbers into text: snprintf
char label[32];
snprintf(label, sizeof label, "%d mV/s", 50);
char name[32];
snprintf(name, sizeof name, "run_%03d.csv", 3);   // "run_003.csv"
```

- A C string is a `char` array ending in a `'\0'` byte. You need room for that byte too.
- `snprintf(buffer, size, format, …)` writes formatted text into `buffer`. It never writes more than `size` bytes, so it can't overflow.

```c Text into numbers, compare, length, copy
double x = strtod("0.250", NULL);       // 0.25
long n = strtol("42", NULL, 10);        // base 10
size_t len = strlen("hello");           // 5 (not counting '\0')
int same = strcmp("abc", "abc") == 0;   // 0 means equal
char copy[16];
snprintf(copy, sizeof copy, "%s", "hello");   // safe copy
```

- `strtod` / `strtol` convert text to numbers. Pass a `char *end` instead of `NULL` to find out where the number stopped.
- `==` on two strings compares their **addresses**, not their text. Always use `strcmp`, which returns `0` when they match.
- `snprintf` with `"%s"` is the simplest safe way to copy. `strcpy` doesn't check the size.

> **Watch out:** most C string bugs are a buffer one byte too small for the `'\0'`.

## cpp
@see cpp/strings

```cpp std::string
std::string label = std::to_string(50) + " mV/s";
std::string name = "run_" + std::to_string(3) + ".csv";
double x = std::stod("0.250");
bool same = (label == "50 mV/s");      // == works on std::string
std::size_t where = name.find("run");  // std::string::npos if not found
std::string part = name.substr(4, 1);  // from index 4, 1 character
```

- `std::string` manages its own memory and grows as needed. `+` joins strings.
- `std::to_string` converts numbers to text. `std::stod` / `std::stoi` convert text to numbers, and throw if they can't.
- Unlike C, `==` compares the text.

```cpp Formatting with control over decimals
std::ostringstream out;
out << std::fixed << std::setprecision(2) << 1.2345 << " uA";
std::string msg = out.str();    // "1.23 uA"
```

- An `ostringstream` is `cout` that writes to a string. `std::fixed` plus `setprecision(2)` gives 2 decimal places.

## rust
@see rust/strings rust/printing-output

```rust Numbers into text: format!
let rate = 50;
let label = format!("{rate} mV/s");
let msg = format!("I = {:.2} uA", 1.2345);
let name = format!("run_{:03}.csv", 3);     // "run_003.csv"
```

- `format!` works like `println!`, but returns a `String` instead of printing.
- `{:.2}` gives 2 decimals, `{:03}` pads with zeros to 3 digits, and `{rate}` inserts a variable by name.

```rust Text into numbers, compare, split, replace
let x: f64 = "0.250".parse().unwrap();
let same = "abc" == "abc";
let parts: Vec<&str> = "t=12,v=0.25".split(',').collect();
let joined = ["a", "b"].join(", ");
let fixed = "run_001.csv".replace('_', "-");
let has = "run_001.csv".contains("run");
```

- `.parse()` returns a `Result`: `.unwrap()` stops the program if the text isn't a number. Use `?` or `match` in real code.
- There are two string types: `&str` is borrowed text (like `"literals"`), `String` is owned and growable. `.to_string()` turns a `&str` into a `String`.

## bash
@see bash/strings bash/variables

```bash Build, measure, cut, replace
rate=50
label="${rate} mV/s"
name=$(printf "run_%03d.csv" 3)     # run_003.csv
echo "${#name}"                     # length: 11
echo "${name%.csv}"                 # drop extension: run_003
echo "${name//_/-}"                 # replace all: run-003.csv
[[ $name == run_* ]] && echo "is a run file"
```

- Variables go inside double quotes: `"${rate} mV/s"`. Single quotes don't expand anything.
- `$(command)` captures the output of a command, here `printf` for padding.
- `${var%pattern}` removes from the end, `${var#pattern}` from the start, and `${var//old/new}` replaces every match.

> **Watch out:** no spaces around `=` when assigning. `rate = 50` tries to run a command called `rate`.
