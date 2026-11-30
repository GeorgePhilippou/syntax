---
title: Git undo
order: 6
keywords: git undo revert reset restore discard amend unstage reflog recover mistake uncommit
description: Find your situation, run the command. Run git status first; it tells you where you are.
---

## git
@see git/discard-local-changes git/recover-lost-work git/status-and-diff

```bash I edited a file and want it back as it was (not committed yet)
git restore analysis.py      # one file
git restore .                # everything in this folder and below
```

- `git restore <file>` replaces your working copy with the last committed version.
- **This deletes your edits.** They were never committed, so Git can't get them back.

```bash I staged a file by mistake (git add)
git restore --staged data/big.csv
```

- `--staged` only takes the file out of the next commit. Your edits stay in the file.

```bash Fix the last commit: wrong message or a forgotten file (not pushed yet)
git commit --amend -m "Better message"

git add forgotten.py
git commit --amend --no-edit
```

- `--amend` replaces the last commit with a new one that includes whatever is staged now.
- `--no-edit` keeps the old message.
- Only do this before you push. After pushing, the old commit is already on GitHub.

```bash Undo the last commit but keep the changes (not pushed yet)
git reset --soft HEAD~1     # changes stay staged
git reset HEAD~1            # changes stay, unstaged
```

- `HEAD~1` means "one commit before the current one".
- `reset` moves your branch back to that commit. `--soft` leaves the files and the staging area alone, so nothing is lost.

```bash Undo a commit that's already pushed
git log --oneline           # find the commit's short hash
git revert a1b2c3d
git push
```

- `revert` makes a **new** commit that does the opposite of `a1b2c3d`. History stays intact, so it's safe on shared branches.

```bash Get one file as it was in an older commit
git log --oneline -- analysis.py
git restore --source a1b2c3d -- analysis.py
```

- `git log -- <file>` lists only the commits that changed that file.
- `--source` takes the file from that commit into your working copy. Commit it if you want to keep it.

```bash I lost commits (bad reset, deleted branch)
git reflog                  # every place HEAD has been
git switch -c rescue HEAD@{2}
```

- `reflog` is Git's undo history: it records where you were before each reset, checkout or commit.
- `switch -c rescue <place>` makes a new branch at that point, so the commits are safe again.

```bash Delete new files Git isn't tracking (build output, stray CSVs)
git clean -n                # dry run: list what would go
git clean -fd               # delete untracked files and folders
```

- Always run `-n` first. `clean` deletes files that were never in Git, so they can't be recovered.

> **Safe vs destructive:** `restore --staged`, `reset --soft`, `revert` and `reflog` never lose work. `restore <file>`, `reset --hard` and `clean -f` throw away uncommitted changes for good.
> **Watch out:** never `reset` or `--amend` a commit you've already pushed. Use `revert`.
