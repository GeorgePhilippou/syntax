---
title: Plotting
order: 1
keywords: plot plotting graph figure chart axes line legend subplot save png pdf matplotlib
description: Draw data, label it, put several lines or plots together, and save it.
---

## python
@glossary recipes
@see matplotlib/figure-and-axes matplotlib/line-plot matplotlib/legends matplotlib/subplots matplotlib/twin-axes matplotlib/figures-for-papers recipes/recipe-sweeps

```python A labelled line plot, saved to a file
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(6, 4))
ax.plot(t, i_uA, label="run 1")
ax.set_xlabel("Time (s)")
ax.set_ylabel("Current (µA)")
ax.legend()
fig.tight_layout()
fig.savefig("current.png", dpi=300)
plt.show()
```

- `import matplotlib.pyplot as plt` loads the plotting library under the short name `plt`.
- `fig, ax = plt.subplots(...)` makes a **figure** (the whole image) and one **axes** (the box the data is drawn in). `figsize` is width and height in inches.
- `ax.plot(x, y)` draws `y` against `x` as a line. `label=` is the name the legend will show.
- `ax.set_xlabel` / `ax.set_ylabel` set the axis titles. Put units in brackets.
- `ax.legend()` shows the labels. Without it, `label=` does nothing.
- `fig.tight_layout()` adjusts the margins so labels aren't cut off.
- `fig.savefig(...)` writes the file. The extension picks the format: `.png`, `.pdf`, `.svg`. `dpi` sets the resolution of a `.png`.
- `plt.show()` opens the window. Save **before** this: once you close the window, the figure is gone.

```python Several lines on one plot
fig, ax = plt.subplots()
for rate, (v, i) in sweeps.items():
    ax.plot(v, i * 1e6, label=f"{rate} mV/s")
ax.set_xlabel("Potential (V)")
ax.set_ylabel("Current (µA)")
ax.legend(title="Scan rate", frameon=False)
```

- Each `ax.plot` call adds another line to the same axes, and the colour moves on automatically.
- `sweeps.items()` gives `(key, value)` pairs: here the scan rate and a `(v, i)` pair of arrays.
- `i * 1e6` converts A to µA for the plot only. It works on the whole array at once because `i` is a NumPy array.
- `f"{rate} mV/s"` is an f-string: the value of `rate` is put in the text.

```python Two plots stacked, sharing the time axis
fig, (ax1, ax2) = plt.subplots(2, 1, sharex=True, figsize=(7, 5))
ax1.plot(t, i_uA)
ax1.set_ylabel("Current (µA)")
ax2.plot(t, accel, color="C1")
ax2.set_ylabel("Acceleration (g)")
ax2.set_xlabel("Time (s)")
```

- `plt.subplots(2, 1)` means 2 rows, 1 column. It returns one axes per plot, unpacked here into `ax1` and `ax2`.
- `sharex=True` links the x axes: zoom one and the other follows, and only the bottom one shows tick labels.
- `color="C1"` is the second default colour (`C0` … `C9`), so it matches the rest of matplotlib.

> **In practice:** use the `fig, ax` style even for quick plots. `plt.plot(...)` works, but `ax.` carries straight over to subplots, twin axes and paper figures without rewriting.
> **Watch out:** if nothing appears when running a script, you're missing `plt.show()`. In Spyder or Jupyter the plot shows on its own.

## matlab
@see matlab/line-plot

```matlab A labelled line plot, saved to a file
figure;
plot(t, i_uA, 'LineWidth', 1.2, 'DisplayName', 'run 1');
xlabel('Time (s)');
ylabel('Current (\muA)');
legend('Location', 'best');
grid on
exportgraphics(gcf, 'current.png', 'Resolution', 300);
```

- `figure` opens a new, empty figure window. Without it, `plot` draws over the last one.
- `plot(x, y, Name, Value)` draws `y` against `x`. Options come in pairs: `'LineWidth', 1.2`.
- `'DisplayName'` is the name the legend will show for that line.
- `xlabel` / `ylabel` set the axis titles. `\mu` is TeX for µ.
- `legend('Location', 'best')` shows the names and puts the box where it covers the least data.
- `gcf` means "get current figure". `exportgraphics` saves it. Use `.pdf` and `'ContentType', 'vector'` for papers.

```matlab Several lines on one plot
figure; hold on
for k = 1:numel(rates)
    plot(v{k}, i{k} * 1e6, 'DisplayName', sprintf('%d mV/s', rates(k)));
end
hold off
xlabel('Potential (V)'); ylabel('Current (\muA)');
legend
```

- `hold on` keeps what's already drawn. Without it, each `plot` replaces the last line.
- `1:numel(rates)` counts from 1 to the number of scan rates. MATLAB indexes from **1**.
- `v{k}` with curly braces takes the contents out of a cell array. Cells suit sweeps of different lengths.
- `sprintf('%d mV/s', ...)` builds the label text from a number.

```matlab Two plots stacked, sharing the time axis
tiledlayout(2, 1);
ax1 = nexttile; plot(t, i_uA);  ylabel('Current (\muA)');
ax2 = nexttile; plot(t, accel); ylabel('Acceleration (g)'); xlabel('Time (s)');
linkaxes([ax1 ax2], 'x');
```

- `tiledlayout(2, 1)` sets up a grid of 2 rows, 1 column.
- `nexttile` moves to the next tile and returns its axes. The `plot` after it draws there.
- `linkaxes(..., 'x')` makes zooming in time apply to both plots.

> **In practice:** in MATLAB, `;` at the end of a line only hides the output. It doesn't change what the line does.
