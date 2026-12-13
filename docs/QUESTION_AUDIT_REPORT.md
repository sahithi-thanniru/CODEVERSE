# CODEVERSE Complete Question Quality Audit Report

- **Total Questions Audited**: 406 (345 interactive level missions across 115 playable levels + 61 placement questions across 26 worlds)
- **Correct (Verified Clean)**: 400
- **Incorrect Fixed**: 1 (`py-28-m1`)
- **Ambiguous Fixed**: 5 (`py-15-m1`, `py-45-m1`, `py-48-m1`, `web-4-m2`, `java-6-boss`)
- **Validation Bug Fixed**: C World Level 1 (`c-1-m2`) + all `find_error` missions now preserve fix selections when Line is missing, track isolated per-question state by `mission.id`, and expose explicit Step 1 / Step 2 indicators.

| World | Stage | Chapter | Level | Question # | Existing Answer | Verified Answer | Status | Explanation Issue | Fix Applied |
|---|---|---|---|---|---|---|---|---|---|
| python | Beginner | Ch 1 | 1 | Q1 (`py-1-m1`) | `[1] hero_xp = 150` | `[1] hero_xp = 150` | Correct | None | None |
| python | Beginner | Ch 1 | 1 | Q2 (`py-1-m2`) | `[0] Nova:20` | `[0] Nova:20` | Correct | None | None |
| python | Beginner | Ch 1 | 1 | Q3 (`py-1-boss`) | `3 code checks verified` | `3 code checks verified` | Correct | None | None |
| python | Beginner | Ch 1 | 2 | Q1 (`py-2-m1`) | `Line 2 -> if xp >= 200:` | `Line 2 -> if xp >= 200:` | Correct | None | None |
| python | Beginner | Ch 1 | 2 | Q2 (`py-2-m2`) | `1=if; 2=elif` | `1=if; 2=elif` | Correct | None | None |
| python | Beginner | Ch 1 | 2 | Q3 (`py-2-boss`) | `3 code checks verified` | `3 code checks verified` | Correct | None | None |
| python | Beginner | Ch 1 | 3 | Q1 (`py-3-m1`) | `[0] 6` | `[0] 6` | Correct | None | None |
| python | Beginner | Ch 1 | 3 | Q2 (`py-3-m2`) | `1=while; 2=-=` | `1=while; 2=-=` | Correct | None | None |
| python | Beginner | Ch 1 | 3 | Q3 (`py-3-boss`) | `3 code checks verified` | `3 code checks verified` | Correct | None | None |
| python | Beginner | Ch 1 | 4 | Q1 (`py-4-m1`) | `[0] ['cyan', 'jade']` | `[0] ['cyan', 'jade']` | Correct | None | None |
| python | Beginner | Ch 1 | 4 | Q2 (`py-4-m2`) | `[0] Tuples are immutable and protect fixed coordinates ` | `[0] Tuples are immutable and protect fixed coordinates ` | Correct | None | None |
| python | Beginner | Ch 1 | 4 | Q3 (`py-4-boss`) | `3 code checks verified` | `3 code checks verified` | Correct | None | None |
| python | Beginner | Ch 1 | 5 | Q1 (`py-5-m1`) | `Line 2 -> power = gear.get('shield', 0)` | `Line 2 -> power = gear.get('shield', 0)` | Correct | None | None |
| python | Beginner | Ch 1 | 5 | Q2 (`py-5-m2`) | `[0] 3` | `[0] 3` | Correct | None | None |
| python | Beginner | Ch 1 | 5 | Q3 (`py-5-boss`) | `3 code checks verified` | `3 code checks verified` | Correct | None | None |
| python | Beginner | Ch 1 | 6 | Q1 (`py-6-m1`) | `[0] 130` | `[0] 130` | Correct | None | None |
| python | Beginner | Ch 1 | 6 | Q2 (`py-6-m2`) | `1=def; 2=return` | `1=def; 2=return` | Correct | None | None |
| python | Beginner | Ch 1 | 6 | Q3 (`py-6-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| python | Beginner | Ch 1 | 7 | Q1 (`py-7-m1`) | `[0] It catches expected conversion errors without hidin` | `[0] It catches expected conversion errors without hidin` | Correct | None | None |
| python | Beginner | Ch 1 | 7 | Q2 (`py-7-m2`) | `Line 4 -> except ZeroDivisionError:` | `Line 4 -> except ZeroDivisionError:` | Correct | None | None |
| python | Beginner | Ch 1 | 7 | Q3 (`py-7-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| python | Beginner | Ch 1 | 8 | Q1 (`py-8-m1`) | `1=__init__; 2=self` | `1=__init__; 2=self` | Correct | None | None |
| python | Beginner | Ch 1 | 8 | Q2 (`py-8-m2`) | `[0] 35` | `[0] 35` | Correct | None | None |
| python | Beginner | Ch 1 | 8 | Q3 (`py-8-boss`) | `3 code checks verified` | `3 code checks verified` | Correct | None | None |
| python | Beginner | Ch 1 | 9 | Q1 (`py-9-m1`) | `[0] [2, 6]` | `[0] [2, 6]` | Correct | None | None |
| python | Beginner | Ch 1 | 9 | Q2 (`py-9-m2`) | `[0] sorted(players, key=lambda p: p[1], reverse=True)` | `[0] sorted(players, key=lambda p: p[1], reverse=True)` | Correct | None | None |
| python | Beginner | Ch 1 | 9 | Q3 (`py-9-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| python | Beginner | Ch 1 | 10 | Q1 (`py-10-m1`) | `Line 2 -> def __init__(self, members=None):` | `Line 2 -> def __init__(self, members=None):` | Correct | None | None |
| python | Beginner | Ch 1 | 10 | Q2 (`py-10-m2`) | `[0] 100` | `[0] 100` | Correct | None | None |
| python | Beginner | Ch 1 | 10 | Q3 (`py-10-boss`) | `3 code checks verified` | `3 code checks verified` | Correct | None | None |
| python | Beginner | Ch 2 | 11 | Q1 (`py-11-m1`) | `[0] 3.5 3 8` | `[0] 3.5 3 8` | Correct | None | None |
| python | Beginner | Ch 2 | 11 | Q2 (`py-11-m2`) | `1=//; 2=**` | `1=//; 2=**` | Correct | None | None |
| python | Beginner | Ch 2 | 11 | Q3 (`py-11-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| python | Beginner | Ch 2 | 12 | Q1 (`py-12-m1`) | `[0] 50` | `[0] 50` | Correct | None | None |
| python | Beginner | Ch 2 | 12 | Q2 (`py-12-m2`) | `Line 2 -> return (a + b) / 2` | `Line 2 -> return (a + b) / 2` | Correct | None | None |
| python | Beginner | Ch 2 | 12 | Q3 (`py-12-boss`) | `1 code checks verified` | `1 code checks verified` | Correct | None | None |
| python | Beginner | Ch 2 | 13 | Q1 (`py-13-m1`) | `[0] PN` | `[0] PN` | Correct | None | None |
| python | Beginner | Ch 2 | 13 | Q2 (`py-13-m2`) | `[0] TypeError: strings are immutable and cannot be modi` | `[0] TypeError: strings are immutable and cannot be modi` | Correct | None | None |
| python | Beginner | Ch 2 | 13 | Q3 (`py-13-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| python | Beginner | Ch 2 | 14 | Q1 (`py-14-m1`) | `[0] CODE` | `[0] CODE` | Correct | None | None |
| python | Beginner | Ch 2 | 14 | Q2 (`py-14-m2`) | `1=:; 2=-1` | `1=:; 2=-1` | Correct | None | None |
| python | Beginner | Ch 2 | 14 | Q3 (`py-14-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| python | Beginner | Ch 2 | 15 | Q1 (`py-15-m1`) | `[0] 'python'` | `[0] 'python'` | Ambiguous (Fixed) | Whitespace-only option difference could render ambiguously; expanded .strip()/.lower() walkthrough | Wrapped string options in explicit single quotes and clarified whitespace trace in chapter2.ts |
| python | Beginner | Ch 2 | 15 | Q2 (`py-15-m2`) | `[0] Unchanged, because string methods return a new stri` | `[0] Unchanged, because string methods return a new stri` | Correct | None | None |
| python | Beginner | Ch 2 | 15 | Q3 (`py-15-boss`) | `1 code checks verified` | `1 code checks verified` | Correct | None | None |
| python | Beginner | Ch 2 | 16 | Q1 (`py-16-m1`) | `[0] py-lvl-16` | `[0] py-lvl-16` | Correct | None | None |
| python | Beginner | Ch 2 | 16 | Q2 (`py-16-m2`) | `Line 2 -> line = ', '.join(tags)` | `Line 2 -> line = ', '.join(tags)` | Correct | None | None |
| python | Beginner | Ch 2 | 16 | Q3 (`py-16-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| python | Beginner | Ch 2 | 17 | Q1 (`py-17-m1`) | `[0] -1` | `[0] -1` | Correct | None | None |
| python | Beginner | Ch 2 | 17 | Q2 (`py-17-m2`) | `[0] fix in bug` | `[0] fix in bug` | Correct | None | None |
| python | Beginner | Ch 2 | 17 | Q3 (`py-17-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| python | Beginner | Ch 2 | 18 | Q1 (`py-18-m1`) | `[0] LVL 07` | `[0] LVL 07` | Correct | None | None |
| python | Beginner | Ch 2 | 18 | Q2 (`py-18-m2`) | `1=:; 2=2` | `1=:; 2=2` | Correct | None | None |
| python | Beginner | Ch 2 | 18 | Q3 (`py-18-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| python | Beginner | Ch 2 | 19 | Q1 (`py-19-m1`) | `[0] .isalnum()` | `[0] .isalnum()` | Correct | None | None |
| python | Beginner | Ch 2 | 19 | Q2 (`py-19-m2`) | `[0] 4` | `[0] 4` | Correct | None | None |
| python | Beginner | Ch 2 | 19 | Q3 (`py-19-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| python | Beginner | Ch 2 | 20 | Q1 (`py-20-m1`) | `[0] hero` | `[0] hero` | Correct | None | None |
| python | Beginner | Ch 2 | 20 | Q2 (`py-20-m2`) | `Line 3 -> if len(cleaned) < 3:` | `Line 3 -> if len(cleaned) < 3:` | Correct | None | None |
| python | Beginner | Ch 2 | 20 | Q3 (`py-20-boss`) | `3 code checks verified` | `3 code checks verified` | Correct | None | None |
| python | Beginner | Ch 3 | 21 | Q1 (`py-21-m1`) | `[0] [0]` | `[0] [0]` | Correct | None | None |
| python | Beginner | Ch 3 | 21 | Q2 (`py-21-m2`) | `[0] Hero` | `[0] Hero` | Correct | None | None |
| python | Beginner | Ch 3 | 21 | Q3 (`py-21-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| python | Beginner | Ch 3 | 22 | Q1 (`py-22-m1`) | `Line 2 -> if user is not None and user.get('role') == '` | `Line 2 -> if user is not None and user.get('role') == '` | Correct | None | None |
| python | Beginner | Ch 3 | 22 | Q2 (`py-22-m2`) | `[0] True` | `[0] True` | Correct | None | None |
| python | Beginner | Ch 3 | 22 | Q3 (`py-22-boss`) | `1 code checks verified` | `1 code checks verified` | Correct | None | None |
| python | Beginner | Ch 3 | 23 | Q1 (`py-23-m1`) | `1=if; 2=else` | `1=if; 2=else` | Correct | None | None |
| python | Beginner | Ch 3 | 23 | Q2 (`py-23-m2`) | `[0] KO` | `[0] KO` | Correct | None | None |
| python | Beginner | Ch 3 | 23 | Q3 (`py-23-boss`) | `1 code checks verified` | `1 code checks verified` | Correct | None | None |
| python | Beginner | Ch 3 | 24 | Q1 (`py-24-m1`) | `[0] 1:Aria then 2:Bo` | `[0] 1:Aria then 2:Bo` | Correct | None | None |
| python | Beginner | Ch 3 | 24 | Q2 (`py-24-m2`) | `[0] for i, item in enumerate(items):` | `[0] for i, item in enumerate(items):` | Correct | None | None |
| python | Beginner | Ch 3 | 24 | Q3 (`py-24-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| python | Beginner | Ch 3 | 25 | Q1 (`py-25-m1`) | `[0] {'a': 10, 'b': 20}` | `[0] {'a': 10, 'b': 20}` | Correct | None | None |
| python | Beginner | Ch 3 | 25 | Q2 (`py-25-m2`) | `1=zip; 2=scores` | `1=zip; 2=scores` | Correct | None | None |
| python | Beginner | Ch 3 | 25 | Q3 (`py-25-boss`) | `1 code checks verified` | `1 code checks verified` | Correct | None | None |
| python | Beginner | Ch 3 | 26 | Q1 (`py-26-m1`) | `[0] [1, 3]` | `[0] [1, 3]` | Correct | None | None |
| python | Beginner | Ch 3 | 26 | Q2 (`py-26-m2`) | `[0] Jumps immediately to the next iteration of the loop` | `[0] Jumps immediately to the next iteration of the loop` | Correct | None | None |
| python | Beginner | Ch 3 | 26 | Q3 (`py-26-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| python | Beginner | Ch 3 | 27 | Q1 (`py-27-m1`) | `[0] 3` | `[0] 3` | Correct | None | None |
| python | Beginner | Ch 3 | 27 | Q2 (`py-27-m2`) | `1=row; 2=row` | `1=row; 2=row` | Correct | None | None |
| python | Beginner | Ch 3 | 27 | Q3 (`py-27-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| python | Beginner | Ch 3 | 28 | Q1 (`py-28-m1`) | `Line 4 -> steps -= 1  # indent 4 spaces inside while lo` | `Line 4 -> steps -= 1  # indent 4 spaces inside while lo` | Incorrect (Fixed) | Indented fix option equaled trimmed buggy line text | Annotated line 4 unindented comment and explicit indent fix in chapter3.ts |
| python | Beginner | Ch 3 | 28 | Q2 (`py-28-m2`) | `[0] 3` | `[0] 3` | Correct | None | None |
| python | Beginner | Ch 3 | 28 | Q3 (`py-28-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| python | Beginner | Ch 3 | 29 | Q1 (`py-29-m1`) | `[0] False True` | `[0] False True` | Correct | None | None |
| python | Beginner | Ch 3 | 29 | Q2 (`py-29-m2`) | `[0] Stops immediately and returns `True` without checki` | `[0] Stops immediately and returns `True` without checki` | Correct | None | None |
| python | Beginner | Ch 3 | 29 | Q3 (`py-29-boss`) | `1 code checks verified` | `1 code checks verified` | Correct | None | None |
| python | Beginner | Ch 3 | 30 | Q1 (`py-30-m1`) | `[0] 1` | `[0] 1` | Correct | None | None |
| python | Beginner | Ch 3 | 30 | Q2 (`py-30-m2`) | `1=all; 2=zip` | `1=all; 2=zip` | Correct | None | None |
| python | Beginner | Ch 3 | 30 | Q3 (`py-30-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| python | Beginner | Ch 4 | 31 | Q1 (`py-31-m1`) | `[0] 3 4` | `[0] 3 4` | Correct | None | None |
| python | Beginner | Ch 4 | 31 | Q2 (`py-31-m2`) | `[0] Removes and returns the last element in O(1) time` | `[0] Removes and returns the last element in O(1) time` | Correct | None | None |
| python | Beginner | Ch 4 | 31 | Q3 (`py-31-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| python | Beginner | Ch 4 | 32 | Q1 (`py-32-m1`) | `Line 2 -> top = sorted(scores, reverse=True)` | `Line 2 -> top = sorted(scores, reverse=True)` | Correct | None | None |
| python | Beginner | Ch 4 | 32 | Q2 (`py-32-m2`) | `[0] ['a', 'bb', 'ccc']` | `[0] ['a', 'bb', 'ccc']` | Correct | None | None |
| python | Beginner | Ch 4 | 32 | Q3 (`py-32-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| python | Beginner | Ch 4 | 33 | Q1 (`py-33-m1`) | `[0] 10 [20, 30, 40]` | `[0] 10 [20, 30, 40]` | Correct | None | None |
| python | Beginner | Ch 4 | 33 | Q2 (`py-33-m2`) | `1=y; 2=x` | `1=y; 2=x` | Correct | None | None |
| python | Beginner | Ch 4 | 33 | Q3 (`py-33-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| python | Beginner | Ch 4 | 34 | Q1 (`py-34-m1`) | `[0] 2` | `[0] 2` | Correct | None | None |
| python | Beginner | Ch 4 | 34 | Q2 (`py-34-m2`) | `[0] set()` | `[0] set()` | Correct | None | None |
| python | Beginner | Ch 4 | 34 | Q3 (`py-34-boss`) | `1 code checks verified` | `1 code checks verified` | Correct | None | None |
| python | Beginner | Ch 4 | 35 | Q1 (`py-35-m1`) | `1=items; 2=>=` | `1=items; 2=>=` | Correct | None | None |
| python | Beginner | Ch 4 | 35 | Q2 (`py-35-m2`) | `[0] 90` | `[0] 90` | Correct | None | None |
| python | Beginner | Ch 4 | 35 | Q3 (`py-35-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| python | Beginner | Ch 4 | 36 | Q1 (`py-36-m1`) | `[0] If `'stats'` is missing, `.get('stats', {})` return` | `[0] If `'stats'` is missing, `.get('stats', {})` return` | Correct | None | None |
| python | Beginner | Ch 4 | 36 | Q2 (`py-36-m2`) | `[0] 4 0` | `[0] 4 0` | Correct | None | None |
| python | Beginner | Ch 4 | 36 | Q3 (`py-36-boss`) | `1 code checks verified` | `1 code checks verified` | Correct | None | None |
| python | Beginner | Ch 4 | 37 | Q1 (`py-37-m1`) | `[0] 2` | `[0] 2` | Correct | None | None |
| python | Beginner | Ch 4 | 37 | Q2 (`py-37-m2`) | `[0] The existing value `d[k]` without overwriting it` | `[0] The existing value `d[k]` without overwriting it` | Correct | None | None |
| python | Beginner | Ch 4 | 37 | Q3 (`py-37-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| python | Beginner | Ch 4 | 38 | Q1 (`py-38-m1`) | `[0] [1, 2, 3]` | `[0] [1, 2, 3]` | Correct | None | None |
| python | Beginner | Ch 4 | 38 | Q2 (`py-38-m2`) | `Line 2 -> items = base_items.copy()` | `Line 2 -> items = base_items.copy()` | Correct | None | None |
| python | Beginner | Ch 4 | 38 | Q3 (`py-38-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| python | Beginner | Ch 4 | 39 | Q1 (`py-39-m1`) | `[0] set` | `[0] set` | Correct | None | None |
| python | Beginner | Ch 4 | 39 | Q2 (`py-39-m2`) | `[0] 3` | `[0] 3` | Correct | None | None |
| python | Beginner | Ch 4 | 39 | Q3 (`py-39-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| python | Beginner | Ch 4 | 40 | Q1 (`py-40-m1`) | `[0] [1, 2, 3]` | `[0] [1, 2, 3]` | Correct | None | None |
| python | Beginner | Ch 4 | 40 | Q2 (`py-40-m2`) | `1=get; 2=sorted` | `1=get; 2=sorted` | Correct | None | None |
| python | Beginner | Ch 4 | 40 | Q3 (`py-40-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| python | Beginner | Ch 5 | 41 | Q1 (`py-41-m1`) | `Line 3 -> msg = spawn('Aria', level=5, world='python')` | `Line 3 -> msg = spawn('Aria', level=5, world='python')` | Correct | None | None |
| python | Beginner | Ch 5 | 41 | Q2 (`py-41-m2`) | `[0] 100/40` | `[0] 100/40` | Correct | None | None |
| python | Beginner | Ch 5 | 41 | Q3 (`py-41-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| python | Beginner | Ch 5 | 42 | Q1 (`py-42-m1`) | `[0] tuple` | `[0] tuple` | Correct | None | None |
| python | Beginner | Ch 5 | 42 | Q2 (`py-42-m2`) | `[0] 60` | `[0] 60` | Correct | None | None |
| python | Beginner | Ch 5 | 42 | Q3 (`py-42-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| python | Beginner | Ch 5 | 43 | Q1 (`py-43-m1`) | `[0] 2` | `[0] 2` | Correct | None | None |
| python | Beginner | Ch 5 | 43 | Q2 (`py-43-m2`) | `1=**; 2=get` | `1=**; 2=get` | Correct | None | None |
| python | Beginner | Ch 5 | 43 | Q3 (`py-43-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| python | Beginner | Ch 5 | 44 | Q1 (`py-44-m1`) | `[0] def is_valid(name: str) -> bool:` | `[0] def is_valid(name: str) -> bool:` | Correct | None | None |
| python | Beginner | Ch 5 | 44 | Q2 (`py-44-m2`) | `1=str; 2=->` | `1=str; 2=->` | Correct | None | None |
| python | Beginner | Ch 5 | 44 | Q3 (`py-44-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| python | Beginner | Ch 5 | 45 | Q1 (`py-45-m1`) | `Line 2 -> def add_xp(xp, bonus):` | `Line 2 -> def add_xp(xp, bonus):` | Ambiguous (Fixed) | Buggy line targeted line 3 while fix modified line 2 signature | Aligned buggyLineNumber=2 with signature fix `def add_xp(xp, bonus):` in chapter5.ts |
| python | Beginner | Ch 5 | 45 | Q2 (`py-45-m2`) | `[0] Same inputs always return the same output, with no ` | `[0] Same inputs always return the same output, with no ` | Correct | None | None |
| python | Beginner | Ch 5 | 45 | Q3 (`py-45-boss`) | `1 code checks verified` | `1 code checks verified` | Correct | None | None |
| python | Beginner | Ch 5 | 46 | Q1 (`py-46-m1`) | `[0] 5 4` | `[0] 5 4` | Correct | None | None |
| python | Beginner | Ch 5 | 46 | Q2 (`py-46-m2`) | `1=from; 2=import` | `1=from; 2=import` | Correct | None | None |
| python | Beginner | Ch 5 | 46 | Q3 (`py-46-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| python | Beginner | Ch 5 | 47 | Q1 (`py-47-m1`) | `[0] json.loads(text)` | `[0] json.loads(text)` | Correct | None | None |
| python | Beginner | Ch 5 | 47 | Q2 (`py-47-m2`) | `Line 3 -> data = json.loads(raw)` | `Line 3 -> data = json.loads(raw)` | Correct | None | None |
| python | Beginner | Ch 5 | 47 | Q3 (`py-47-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| python | Beginner | Ch 5 | 48 | Q1 (`py-48-m1`) | `Line 2 -> return sum(scores) / len(scores) if scores el` | `Line 2 -> return sum(scores) / len(scores) if scores el` | Ambiguous (Fixed) | Multi-line fix string replaced single line cleanly when expressed as inline conditional guard | Updated fixOptions[0] to clean single-line `return sum(scores) / len(scores) if scores else 0.0` |
| python | Beginner | Ch 5 | 48 | Q2 (`py-48-m2`) | `[0] Prints 0 instead of -4 because 0 is larger than all` | `[0] Prints 0 instead of -4 because 0 is larger than all` | Correct | None | None |
| python | Beginner | Ch 5 | 48 | Q3 (`py-48-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| python | Beginner | Ch 5 | 49 | Q1 (`py-49-m1`) | `[0] They handle invalid/edge cases immediately at the t` | `[0] They handle invalid/edge cases immediately at the t` | Correct | None | None |
| python | Beginner | Ch 5 | 49 | Q2 (`py-49-m2`) | `1=not; 2=return` | `1=not; 2=return` | Correct | None | None |
| python | Beginner | Ch 5 | 49 | Q3 (`py-49-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| python | Beginner | Ch 5 | 50 | Q1 (`py-50-m1`) | `[0] try/except JSONDecodeError + dict.get() defaults + ` | `[0] try/except JSONDecodeError + dict.get() defaults + ` | Correct | None | None |
| python | Beginner | Ch 5 | 50 | Q2 (`py-50-m2`) | `[0] ['Kai', 'Aria']` | `[0] ['Kai', 'Aria']` | Correct | None | None |
| python | Beginner | Ch 5 | 50 | Q3 (`py-50-boss`) | `3 code checks verified` | `3 code checks verified` | Correct | None | None |
| python | Intermediate | Placement | — | P1 (`py-place-1`) | `[0] The default list is created once and shared across all ` | `[0] The default list is created once and shared across all ` | Correct | None | None |
| python | Intermediate | Placement | — | P2 (`py-place-2`) | `[0] The wrapped function's `__name__`, `__doc__`, and metad` | `[0] The wrapped function's `__name__`, `__doc__`, and metad` | Correct | None | None |
| python | Advanced | Placement | — | P3 (`py-place-3`) | `[0] A data descriptor defines `__set__` or `__delete__` in ` | `[0] A data descriptor defines `__set__` or `__delete__` in ` | Correct | None | None |
| c | Beginner | Ch 1 | 1 | Q1 (`c-1-m1`) | `[0] %d` | `[0] %d` | Correct | None | None |
| c | Beginner | Ch 1 | 1 | Q2 (`c-1-m2`) | `Line 3 -> int level = 1;` | `Line 3 -> int level = 1;` | Correct | None | None |
| c | Beginner | Ch 1 | 1 | Q3 (`c-1-boss`) | `3 code checks verified` | `3 code checks verified` | Correct | None | None |
| c | Beginner | Ch 1 | 2 | Q1 (`c-2-m1`) | `[0] 3` | `[0] 3` | Correct | None | None |
| c | Beginner | Ch 1 | 2 | Q2 (`c-2-m2`) | `1=<; 2=i++` | `1=<; 2=i++` | Correct | None | None |
| c | Beginner | Ch 1 | 2 | Q3 (`c-2-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| c | Beginner | Ch 1 | 3 | Q1 (`c-3-m1`) | `Line 3 -> for (int i = 0; i < 4; i++) {` | `Line 3 -> for (int i = 0; i < 4; i++) {` | Correct | None | None |
| c | Beginner | Ch 1 | 3 | Q2 (`c-3-m2`) | `[0] 25` | `[0] 25` | Correct | None | None |
| c | Beginner | Ch 1 | 3 | Q3 (`c-3-boss`) | `3 code checks verified` | `3 code checks verified` | Correct | None | None |
| c | Beginner | Ch 1 | 4 | Q1 (`c-4-m1`) | `[0] 75` | `[0] 75` | Correct | None | None |
| c | Beginner | Ch 1 | 4 | Q2 (`c-4-m2`) | `1=&; 2=*` | `1=&; 2=*` | Correct | None | None |
| c | Beginner | Ch 1 | 4 | Q3 (`c-4-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| c | Beginner | Ch 1 | 5 | Q1 (`c-5-m1`) | `[0] 5 bytes (4 chars + '\0')` | `[0] 5 bytes (4 chars + '\0')` | Correct | None | None |
| c | Beginner | Ch 1 | 5 | Q2 (`c-5-m2`) | `[0] 4` | `[0] 4` | Correct | None | None |
| c | Beginner | Ch 1 | 5 | Q3 (`c-5-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| c | Beginner | Ch 1 | 6 | Q1 (`c-6-m1`) | `1=->; 2=50` | `1=->; 2=50` | Correct | None | None |
| c | Beginner | Ch 1 | 6 | Q2 (`c-6-m2`) | `Line 3 -> u->level += 1;` | `Line 3 -> u->level += 1;` | Correct | None | None |
| c | Beginner | Ch 1 | 6 | Q3 (`c-6-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| c | Beginner | Ch 1 | 7 | Q1 (`c-7-m1`) | `[0] malloc(n * sizeof(int))` | `[0] malloc(n * sizeof(int))` | Correct | None | None |
| c | Beginner | Ch 1 | 7 | Q2 (`c-7-m2`) | `Line 5 -> int res = buf[0]; free(buf); return res;` | `Line 5 -> int res = buf[0]; free(buf); return res;` | Correct | None | None |
| c | Beginner | Ch 1 | 7 | Q3 (`c-7-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| c | Beginner | Ch 1 | 8 | Q1 (`c-8-m1`) | `[0] 8` | `[0] 8` | Correct | None | None |
| c | Beginner | Ch 1 | 8 | Q2 (`c-8-m2`) | `1=&; 2===` | `1=&; 2===` | Correct | None | None |
| c | Beginner | Ch 1 | 8 | Q3 (`c-8-boss`) | `1 code checks verified` | `1 code checks verified` | Correct | None | None |
| c | Beginner | Ch 1 | 9 | Q1 (`c-9-m1`) | `[0] 24` | `[0] 24` | Correct | None | None |
| c | Beginner | Ch 1 | 9 | Q2 (`c-9-m2`) | `[0] Infinite recursion exhausts the call stack (stack o` | `[0] Infinite recursion exhausts the call stack (stack o` | Correct | None | None |
| c | Beginner | Ch 1 | 9 | Q3 (`c-9-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| c | Beginner | Ch 1 | 10 | Q1 (`c-10-m1`) | `Line 2 -> Move `if (arr == NULL \|\| len <= 0) return 0` | `Line 2 -> Move `if (arr == NULL \|\| len <= 0) return 0` | Correct | None | None |
| c | Beginner | Ch 1 | 10 | Q2 (`c-10-m2`) | `[0] 30` | `[0] 30` | Correct | None | None |
| c | Beginner | Ch 1 | 10 | Q3 (`c-10-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| c | Intermediate | Placement | — | P1 (`c-place-1`) | `[0] Array parameters decay to `int *` when passed to functi` | `[0] Array parameters decay to `int *` when passed to functi` | Correct | None | None |
| c | Intermediate | Placement | — | P2 (`c-place-2`) | `[0] AddressSanitizer (-fsanitize=address)` | `[0] AddressSanitizer (-fsanitize=address)` | Correct | None | None |
| c | Advanced | Placement | — | P3 (`c-place-3`) | `[0] Copying between overlapping source and destination buff` | `[0] Copying between overlapping source and destination buff` | Correct | None | None |
| cpp | Beginner | Ch 1 | 1 | Q1 (`cpp-1-m1`) | `[0] Avoids copying the string while guaranteeing it can` | `[0] Avoids copying the string while guaranteeing it can` | Correct | None | None |
| cpp | Beginner | Ch 1 | 1 | Q2 (`cpp-1-m2`) | `[0] 150` | `[0] 150` | Correct | None | None |
| cpp | Beginner | Ch 1 | 1 | Q3 (`cpp-1-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| cpp | Beginner | Ch 1 | 2 | Q1 (`cpp-2-m1`) | `1=const; 2=:` | `1=const; 2=:` | Correct | None | None |
| cpp | Beginner | Ch 1 | 2 | Q2 (`cpp-2-m2`) | `[0] It manages heap memory automatically via RAII and t` | `[0] It manages heap memory automatically via RAII and t` | Correct | None | None |
| cpp | Beginner | Ch 1 | 2 | Q3 (`cpp-2-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| cpp | Intermediate | Placement | — | P1 (`cpp-place-1`) | `[0] std::unique_ptr` | `[0] std::unique_ptr` | Correct | None | None |
| cpp | Intermediate | Placement | — | P2 (`cpp-place-2`) | `[0] Casts `x` to an rvalue reference so move constructors/a` | `[0] Casts `x` to an rvalue reference so move constructors/a` | Correct | None | None |
| cpp | Advanced | Placement | — | P3 (`cpp-place-3`) | `[0] Discards the untaken branch at compile time so invalid ` | `[0] Discards the untaken branch at compile time so invalid ` | Correct | None | None |
| java | Beginner | Ch 1 | 1 | Q1 (`java-1-m1`) | `[0] boolean` | `[0] boolean` | Correct | None | None |
| java | Beginner | Ch 1 | 1 | Q2 (`java-1-m2`) | `Line 3 -> int level = 10;` | `Line 3 -> int level = 10;` | Correct | None | None |
| java | Beginner | Ch 1 | 1 | Q3 (`java-1-boss`) | `3 code checks verified` | `3 code checks verified` | Correct | None | None |
| java | Beginner | Ch 1 | 2 | Q1 (`java-2-m1`) | `[0] a.equals(b)` | `[0] a.equals(b)` | Correct | None | None |
| java | Beginner | Ch 1 | 2 | Q2 (`java-2-m2`) | `[0] 12` | `[0] 12` | Correct | None | None |
| java | Beginner | Ch 1 | 2 | Q3 (`java-2-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| java | Beginner | Ch 1 | 3 | Q1 (`java-3-m1`) | `1=int; 2=return` | `1=int; 2=return` | Correct | None | None |
| java | Beginner | Ch 1 | 3 | Q2 (`java-3-m2`) | `[0] Different parameter types or parameter counts` | `[0] Different parameter types or parameter counts` | Correct | None | None |
| java | Beginner | Ch 1 | 3 | Q3 (`java-3-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| java | Beginner | Ch 1 | 4 | Q1 (`java-4-m1`) | `[0] 120` | `[0] 120` | Correct | None | None |
| java | Beginner | Ch 1 | 4 | Q2 (`java-4-m2`) | `[0] To validate updates and enforce invariants in one p` | `[0] To validate updates and enforce invariants in one p` | Correct | None | None |
| java | Beginner | Ch 1 | 4 | Q3 (`java-4-boss`) | `3 code checks verified` | `3 code checks verified` | Correct | None | None |
| java | Beginner | Ch 1 | 5 | Q1 (`java-5-m1`) | `1=extends; 2=@Override` | `1=extends; 2=@Override` | Correct | None | None |
| java | Beginner | Ch 1 | 5 | Q2 (`java-5-m2`) | `[0] Rogue` | `[0] Rogue` | Correct | None | None |
| java | Beginner | Ch 1 | 5 | Q3 (`java-5-boss`) | `3 code checks verified` | `3 code checks verified` | Correct | None | None |
| java | Beginner | Ch 1 | 6 | Q1 (`java-6-m1`) | `Line 2 -> class Quest implements Rewardable {` | `Line 2 -> class Quest implements Rewardable {` | Correct | None | None |
| java | Beginner | Ch 1 | 6 | Q2 (`java-6-m2`) | `[0] Any number, separated by commas` | `[0] Any number, separated by commas` | Correct | None | None |
| java | Beginner | Ch 1 | 6 | Q3 (`java-6-boss`) | `2 code checks verified` | `2 code checks verified` | Ambiguous (Fixed) | Prompt mentioned `interface Playable` while solutionPreview omitted interface header | Aligned prompt and included `interface Playable` inside solutionPreview in java.ts |
| java | Beginner | Ch 1 | 7 | Q1 (`java-7-m1`) | `1=String; 2=add` | `1=String; 2=add` | Correct | None | None |
| java | Beginner | Ch 1 | 7 | Q2 (`java-7-m2`) | `[0] 100` | `[0] 100` | Correct | None | None |
| java | Beginner | Ch 1 | 7 | Q3 (`java-7-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| java | Beginner | Ch 1 | 8 | Q1 (`java-8-m1`) | `[0] IllegalArgumentException` | `[0] IllegalArgumentException` | Correct | None | None |
| java | Beginner | Ch 1 | 8 | Q2 (`java-8-m2`) | `Line 3 -> } catch (NumberFormatException e) {` | `Line 3 -> } catch (NumberFormatException e) {` | Correct | None | None |
| java | Beginner | Ch 1 | 8 | Q3 (`java-8-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| java | Beginner | Ch 1 | 9 | Q1 (`java-9-m1`) | `[0] 2` | `[0] 2` | Correct | None | None |
| java | Beginner | Ch 1 | 9 | Q2 (`java-9-m2`) | `1=stream; 2=map` | `1=stream; 2=map` | Correct | None | None |
| java | Beginner | Ch 1 | 9 | Q3 (`java-9-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| java | Beginner | Ch 1 | 10 | Q1 (`java-10-m1`) | `[0] final` | `[0] final` | Correct | None | None |
| java | Beginner | Ch 1 | 10 | Q2 (`java-10-m2`) | `[0] 60` | `[0] 60` | Correct | None | None |
| java | Beginner | Ch 1 | 10 | Q3 (`java-10-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| java | Intermediate | Placement | — | P1 (`java-place-1`) | `[0] HashMap and HashSet rely on hashCode to locate the buck` | `[0] HashMap and HashSet rely on hashCode to locate the buck` | Correct | None | None |
| java | Intermediate | Placement | — | P2 (`java-place-2`) | `[0] try-with-resources` | `[0] try-with-resources` | Correct | None | None |
| java | Advanced | Placement | — | P3 (`java-place-3`) | `[0] A happens-before relationship ensuring visibility acros` | `[0] A happens-before relationship ensuring visibility acros` | Correct | None | None |
| javascript | Beginner | Ch 1 | 1 | Q1 (`js-1-m1`) | `[0] `'5' === 5` is false, `'5' == 5` is true` | `[0] `'5' === 5` is false, `'5' == 5` is true` | Correct | None | None |
| javascript | Beginner | Ch 1 | 1 | Q2 (`js-1-m2`) | `[0] Next:50` | `[0] Next:50` | Correct | None | None |
| javascript | Beginner | Ch 1 | 1 | Q3 (`js-1-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| javascript | Beginner | Ch 1 | 2 | Q1 (`js-2-m1`) | `[0] 1 2` | `[0] 1 2` | Correct | None | None |
| javascript | Beginner | Ch 1 | 2 | Q2 (`js-2-m2`) | `1=filter; 2=map` | `1=filter; 2=map` | Correct | None | None |
| javascript | Beginner | Ch 1 | 2 | Q3 (`js-2-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| javascript | Intermediate | Placement | — | P1 (`js-place-1`) | `[0] Microtasks (Promise `.then` / `queueMicrotask`)` | `[0] Microtasks (Promise `.then` / `queueMicrotask`)` | Correct | None | None |
| javascript | Advanced | Placement | — | P2 (`js-place-2`) | `[0] WeakMap keys do not prevent garbage collection when DOM` | `[0] WeakMap keys do not prevent garbage collection when DOM` | Correct | None | None |
| javascript | Advanced | Placement | — | P3 (`js-place-3`) | `[0] Mutating `Object.prototype` injects unexpected properti` | `[0] Mutating `Object.prototype` injects unexpected properti` | Correct | None | None |
| html | Beginner | Ch 1 | 1 | Q1 (`html-1-m1`) | `[0] <main>` | `[0] <main>` | Correct | None | None |
| html | Beginner | Ch 1 | 1 | Q2 (`html-1-m2`) | `Line 2 -> <img src="hero.png" alt="CODEVERSE cyber hero` | `Line 2 -> <img src="hero.png" alt="CODEVERSE cyber hero` | Correct | None | None |
| html | Beginner | Ch 1 | 1 | Q3 (`html-1-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| html | Intermediate | Placement | — | P1 (`html-place-1`) | `[0] Native buttons include keyboard focus, Enter/Space acti` | `[0] Native buttons include keyboard focus, Enter/Space acti` | Correct | None | None |
| html | Advanced | Placement | — | P2 (`html-place-2`) | `[0] Downloads in parallel without blocking parsing, then ex` | `[0] Downloads in parallel without blocking parsing, then ex` | Correct | None | None |
| css | Beginner | Ch 1 | 1 | Q1 (`css-1-m1`) | `[0] Padding and border are included inside the 200px wi` | `[0] Padding and border are included inside the 200px wi` | Correct | None | None |
| css | Beginner | Ch 1 | 1 | Q2 (`css-1-m2`) | `[0] justify-content: center` | `[0] justify-content: center` | Correct | None | None |
| css | Beginner | Ch 1 | 1 | Q3 (`css-1-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| css | Intermediate | Placement | — | P1 (`css-place-1`) | `[0] `:where()` always has zero specificity (0,0,0), making ` | `[0] `:where()` always has zero specificity (0,0,0), making ` | Correct | None | None |
| css | Advanced | Placement | — | P2 (`css-place-2`) | `[0] Cards adapt based on their parent container's width rat` | `[0] Cards adapt based on their parent container's width rat` | Correct | None | None |
| responsive-web-design | Beginner | Ch 1 | 1 | Q1 (`rwd-1-m1`) | `[0] Font scales with viewport width while never droppin` | `[0] Font scales with viewport width while never droppin` | Correct | None | None |
| responsive-web-design | Beginner | Ch 1 | 1 | Q2 (`rwd-1-m2`) | `1=auto-fit; 2=1fr` | `1=auto-fit; 2=1fr` | Correct | None | None |
| responsive-web-design | Beginner | Ch 1 | 1 | Q3 (`rwd-1-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| responsive-web-design | Intermediate | Placement | — | P1 (`rwd-place-1`) | `[0] Prevents sticky hover states on touchscreens while enab` | `[0] Prevents sticky hover states on touchscreens while enab` | Correct | None | None |
| responsive-web-design | Advanced | Placement | — | P2 (`rwd-place-2`) | `[0] `dvh` adapts dynamically when mobile browser address ba` | `[0] `dvh` adapts dynamically when mobile browser address ba` | Correct | None | None |
| react | Beginner | Ch 1 | 1 | Q1 (`react-1-m1`) | `[0] Object.is sees the same array reference, so React s` | `[0] Object.is sees the same array reference, so React s` | Correct | None | None |
| react | Beginner | Ch 1 | 1 | Q2 (`react-1-m2`) | `Line 3 -> {quests.map((q) => <li key={q.id}>{q.title}</` | `Line 3 -> {quests.map((q) => <li key={q.id}>{q.title}</` | Correct | None | None |
| react | Beginner | Ch 1 | 1 | Q3 (`react-1-boss`) | `1 code checks verified` | `1 code checks verified` | Correct | None | None |
| react | Intermediate | Placement | — | P1 (`react-place-1`) | `[0] Prevents race conditions where an older slow request ov` | `[0] Prevents race conditions where an older slow request ov` | Correct | None | None |
| react | Advanced | Placement | — | P2 (`react-place-2`) | `[0] Marks the state update as non-urgent so typing in input` | `[0] Marks the state update as non-urgent so typing in input` | Correct | None | None |
| nodejs | Beginner | Ch 1 | 1 | Q1 (`node-1-m1`) | `[0] It blocks the single JS event loop thread, stalling` | `[0] It blocks the single JS event loop thread, stalling` | Correct | None | None |
| nodejs | Beginner | Ch 1 | 1 | Q2 (`node-1-m2`) | `1=node:fs/promises; 2=await` | `1=node:fs/promises; 2=await` | Correct | None | None |
| nodejs | Beginner | Ch 1 | 1 | Q3 (`node-1-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| nodejs | Intermediate | Placement | — | P1 (`node-place-1`) | `[0] `pipeline()` automatically propagates errors and cleans` | `[0] `pipeline()` automatically propagates errors and cleans` | Correct | None | None |
| nodejs | Advanced | Placement | — | P2 (`node-place-2`) | `[0] When performing CPU-heavy work (image processing, crypt` | `[0] When performing CPU-heavy work (image processing, crypt` | Correct | None | None |
| typescript | Beginner | Ch 1 | 1 | Q1 (`ts-1-m1`) | `[0] `unknown` forces you to narrow or validate the valu` | `[0] `unknown` forces you to narrow or validate the valu` | Correct | None | None |
| typescript | Beginner | Ch 1 | 1 | Q2 (`ts-1-m2`) | `[0] string (and number in the remaining path)` | `[0] string (and number in the remaining path)` | Correct | None | None |
| typescript | Beginner | Ch 1 | 1 | Q3 (`ts-1-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| typescript | Intermediate | Placement | — | P1 (`ts-place-1`) | `[0] Validates that `cfg` conforms to `Config` without widen` | `[0] Validates that `cfg` conforms to `Config` without widen` | Correct | None | None |
| typescript | Advanced | Placement | — | P2 (`ts-place-2`) | `[0] Declares a type variable `U` captured from the matched ` | `[0] Declares a type variable `U` captured from the matched ` | Correct | None | None |
| sql | Beginner | Ch 1 | 1 | Q1 (`sql-1-m1`) | `[0] Reduces network/memory payload and enables index-on` | `[0] Reduces network/memory payload and enables index-on` | Correct | None | None |
| sql | Beginner | Ch 1 | 1 | Q2 (`sql-1-m2`) | `1=WHERE; 2=DESC` | `1=WHERE; 2=DESC` | Correct | None | None |
| sql | Beginner | Ch 1 | 1 | Q3 (`sql-1-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| sql | Beginner | Ch 1 | 2 | Q1 (`sql-2-m1`) | `[0] `WHERE` filters individual rows before grouping; `H` | `[0] `WHERE` filters individual rows before grouping; `H` | Correct | None | None |
| sql | Beginner | Ch 1 | 2 | Q2 (`sql-2-m2`) | `Line 4 -> HAVING COUNT(*) >= 5;` | `Line 4 -> HAVING COUNT(*) >= 5;` | Correct | None | None |
| sql | Beginner | Ch 1 | 2 | Q3 (`sql-2-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| sql | Intermediate | Placement | — | P1 (`sql-place-1`) | `[0] LEFT JOIN` | `[0] LEFT JOIN` | Correct | None | None |
| sql | Advanced | Placement | — | P2 (`sql-place-2`) | `[0] Keyset pagination jumps straight via index instead of s` | `[0] Keyset pagination jumps straight via index instead of s` | Correct | None | None |
| sql | Advanced | Placement | — | P3 (`sql-place-3`) | `[0] Prevents search_path hijacking where a caller shadows o` | `[0] Prevents search_path hijacking where a caller shadows o` | Correct | None | None |
| mysql | Beginner | Ch 1 | 1 | Q1 (`mysql-1-m1`) | `[0] InnoDB` | `[0] InnoDB` | Correct | None | None |
| mysql | Beginner | Ch 1 | 1 | Q2 (`mysql-1-m2`) | `[0] MySQL assigns the next sequential integer ID automa` | `[0] MySQL assigns the next sequential integer ID automa` | Correct | None | None |
| mysql | Beginner | Ch 1 | 1 | Q3 (`mysql-1-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| mysql | Intermediate | Placement | — | P1 (`mysql-place-1`) | `[0] InnoDB stores table rows clustered by Primary Key, so s` | `[0] InnoDB stores table rows clustered by Primary Key, so s` | Correct | None | None |
| mysql | Advanced | Placement | — | P2 (`mysql-place-2`) | `[0] ROW-based logging (`binlog_format=ROW`)` | `[0] ROW-based logging (`binlog_format=ROW`)` | Correct | None | None |
| postgresql | Beginner | Ch 1 | 1 | Q1 (`pg-1-m1`) | `[0] `timestamptz` stores a canonical UTC instant while ` | `[0] `timestamptz` stores a canonical UTC instant while ` | Correct | None | None |
| postgresql | Beginner | Ch 1 | 1 | Q2 (`pg-1-m2`) | `1=ON CONFLICT; 2=RETURNING` | `1=ON CONFLICT; 2=RETURNING` | Correct | None | None |
| postgresql | Beginner | Ch 1 | 1 | Q3 (`pg-1-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| postgresql | Intermediate | Placement | — | P1 (`pg-place-1`) | `[0] Builds the index without locking out concurrent SELECT,` | `[0] Builds the index without locking out concurrent SELECT,` | Correct | None | None |
| postgresql | Advanced | Placement | — | P2 (`pg-place-2`) | `[0] Each worker locks and claims the next unlocked job imme` | `[0] Each worker locks and claims the next unlocked job imme` | Correct | None | None |
| mongodb | Beginner | Ch 1 | 1 | Q1 (`mongo-1-m1`) | `[0] When the child list can grow unboundedly (e.g., tho` | `[0] When the child list can grow unboundedly (e.g., tho` | Correct | None | None |
| mongodb | Beginner | Ch 1 | 1 | Q2 (`mongo-1-m2`) | `1=$gte; 2=0` | `1=$gte; 2=0` | Correct | None | None |
| mongodb | Beginner | Ch 1 | 1 | Q3 (`mongo-1-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| mongodb | Intermediate | Placement | — | P1 (`mongo-place-1`) | `[0] Equality fields first, Sort fields next, Range fields l` | `[0] Equality fields first, Sort fields next, Range fields l` | Correct | None | None |
| mongodb | Advanced | Placement | — | P2 (`mongo-place-2`) | `[0] All new inserts route to a single shard holding the hig` | `[0] All new inserts route to a single shard holding the hig` | Correct | None | None |
| dsa | Beginner | Ch 1 | 1 | Q1 (`dsa-1-m1`) | `[0] O(n^2)` | `[0] O(n^2)` | Correct | None | None |
| dsa | Beginner | Ch 1 | 1 | Q2 (`dsa-1-m2`) | `[0] 4` | `[0] 4` | Correct | None | None |
| dsa | Beginner | Ch 1 | 1 | Q3 (`dsa-1-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| dsa | Beginner | Ch 1 | 2 | Q1 (`dsa-2-m1`) | `1=<; 2=--` | `1=<; 2=--` | Correct | None | None |
| dsa | Beginner | Ch 1 | 2 | Q2 (`dsa-2-m2`) | `[0] Decrement `right` to reduce the sum` | `[0] Decrement `right` to reduce the sum` | Correct | None | None |
| dsa | Beginner | Ch 1 | 2 | Q3 (`dsa-2-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| dsa | Beginner | Ch 1 | 3 | Q1 (`dsa-3-m1`) | `[0] true` | `[0] true` | Correct | None | None |
| dsa | Beginner | Ch 1 | 3 | Q2 (`dsa-3-m2`) | `[0] Hash Map / Map storing seen value -> index` | `[0] Hash Map / Map storing seen value -> index` | Correct | None | None |
| dsa | Beginner | Ch 1 | 3 | Q3 (`dsa-3-boss`) | `1 code checks verified` | `1 code checks verified` | Correct | None | None |
| dsa | Beginner | Ch 1 | 4 | Q1 (`dsa-4-m1`) | `[0] 20` | `[0] 20` | Correct | None | None |
| dsa | Beginner | Ch 1 | 4 | Q2 (`dsa-4-m2`) | `Line 5 -> else { if (stack.length === 0) return false; ` | `Line 5 -> else { if (stack.length === 0) return false; ` | Correct | None | None |
| dsa | Beginner | Ch 1 | 4 | Q3 (`dsa-4-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| dsa | Beginner | Ch 1 | 5 | Q1 (`dsa-5-m1`) | `1=2; 2=+` | `1=2; 2=+` | Correct | None | None |
| dsa | Beginner | Ch 1 | 5 | Q2 (`dsa-5-m2`) | `[0] The array must be sorted (monotonic)` | `[0] The array must be sorted (monotonic)` | Correct | None | None |
| dsa | Beginner | Ch 1 | 5 | Q3 (`dsa-5-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| dsa | Beginner | Ch 1 | 6 | Q1 (`dsa-6-m1`) | `[0] 9` | `[0] 9` | Correct | None | None |
| dsa | Beginner | Ch 1 | 6 | Q2 (`dsa-6-m2`) | `[0] It reuses the previous window sum in O(1) per step,` | `[0] It reuses the previous window sum in O(1) per step,` | Correct | None | None |
| dsa | Beginner | Ch 1 | 6 | Q3 (`dsa-6-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| dsa | Beginner | Ch 1 | 7 | Q1 (`dsa-7-m1`) | `1=next; 2=curr` | `1=next; 2=curr` | Correct | None | None |
| dsa | Beginner | Ch 1 | 7 | Q2 (`dsa-7-m2`) | `[0] `slow` moves 1 step (`slow.next`), `fast` moves 2 s` | `[0] `slow` moves 1 step (`slow.next`), `fast` moves 2 s` | Correct | None | None |
| dsa | Beginner | Ch 1 | 7 | Q3 (`dsa-7-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| dsa | Beginner | Ch 1 | 8 | Q1 (`dsa-8-m1`) | `[0] 2, 4, 6 (Sorted ascending)` | `[0] 2, 4, 6 (Sorted ascending)` | Correct | None | None |
| dsa | Beginner | Ch 1 | 8 | Q2 (`dsa-8-m2`) | `Line 2 -> if (!root) return 0; const left = maxDepth(ro` | `Line 2 -> if (!root) return 0; const left = maxDepth(ro` | Correct | None | None |
| dsa | Beginner | Ch 1 | 8 | Q3 (`dsa-8-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| dsa | Beginner | Ch 1 | 9 | Q1 (`dsa-9-m1`) | `[0] Breadth-First Search (BFS) with a Queue` | `[0] Breadth-First Search (BFS) with a Queue` | Correct | None | None |
| dsa | Beginner | Ch 1 | 9 | Q2 (`dsa-9-m2`) | `1=visited; 2=add` | `1=visited; 2=add` | Correct | None | None |
| dsa | Beginner | Ch 1 | 9 | Q3 (`dsa-9-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| dsa | Beginner | Ch 1 | 10 | Q1 (`dsa-10-m1`) | `[0] Overlapping subproblems and optimal substructure` | `[0] Overlapping subproblems and optimal substructure` | Correct | None | None |
| dsa | Beginner | Ch 1 | 10 | Q2 (`dsa-10-m2`) | `[0] 8` | `[0] 8` | Correct | None | None |
| dsa | Beginner | Ch 1 | 10 | Q3 (`dsa-10-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| dsa | Intermediate | Placement | — | P1 (`dsa-place-1`) | `[0] A queue of vertices with in-degree 0` | `[0] A queue of vertices with in-degree 0` | Correct | None | None |
| dsa | Advanced | Placement | — | P2 (`dsa-place-2`) | `[0] Descending from `W` down to `weight` so each item is us` | `[0] Descending from `W` down to `weight` so each item is us` | Correct | None | None |
| dsa | Advanced | Placement | — | P3 (`dsa-place-3`) | `[0] O(log n)` | `[0] O(log n)` | Correct | None | None |
| oop | Beginner | Ch 1 | 1 | Q1 (`oop-1-m1`) | `[0] Prevents external callers from putting the object i` | `[0] Prevents external callers from putting the object i` | Correct | None | None |
| oop | Beginner | Ch 1 | 1 | Q2 (`oop-1-m2`) | `[0] Dynamic dispatch invokes `Mage.attack()` and return` | `[0] Dynamic dispatch invokes `Mage.attack()` and return` | Correct | None | None |
| oop | Beginner | Ch 1 | 1 | Q3 (`oop-1-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| oop | Intermediate | Placement | — | P1 (`oop-place-1`) | `[0] Liskov Substitution Principle (LSP)` | `[0] Liskov Substitution Principle (LSP)` | Correct | None | None |
| oop | Advanced | Placement | — | P2 (`oop-place-2`) | `[0] Database Adapters implement Domain Port interfaces (dep` | `[0] Database Adapters implement Domain Port interfaces (dep` | Correct | None | None |
| problem-solving | Beginner | Ch 1 | 1 | Q1 (`ps-1-m1`) | `[0] Arrays with fewer than 2 distinct elements (e.g., `` | `[0] Arrays with fewer than 2 distinct elements (e.g., `` | Correct | None | None |
| problem-solving | Beginner | Ch 1 | 1 | Q2 (`ps-1-m2`) | `[0] 15` | `[0] 15` | Correct | None | None |
| problem-solving | Beginner | Ch 1 | 1 | Q3 (`ps-1-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| problem-solving | Intermediate | Placement | — | P1 (`ps-place-1`) | `[0] O(n) or O(n log n)` | `[0] O(n) or O(n log n)` | Correct | None | None |
| problem-solving | Advanced | Placement | — | P2 (`ps-place-2`) | `[0] Random stress testing compares both outputs on tiny inp` | `[0] Random stress testing compares both outputs on tiny inp` | Correct | None | None |
| git-github | Beginner | Ch 1 | 1 | Q1 (`git-1-m1`) | `[0] Lets you carefully craft clean, focused commits wit` | `[0] Lets you carefully craft clean, focused commits wit` | Correct | None | None |
| git-github | Beginner | Ch 1 | 1 | Q2 (`git-1-m2`) | `1=switch; 2=-c` | `1=switch; 2=-c` | Correct | None | None |
| git-github | Beginner | Ch 1 | 1 | Q3 (`git-1-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| git-github | Intermediate | Placement | — | P1 (`git-place-1`) | `[0] `revert` adds a new inverse commit preserving shared hi` | `[0] `revert` adds a new inverse commit preserving shared hi` | Correct | None | None |
| git-github | Advanced | Placement | — | P2 (`git-place-2`) | `[0] git reflog` | `[0] git reflog` | Correct | None | None |
| ai | Beginner | Ch 1 | 1 | Q1 (`ai-1-m1`) | `[0] `h(n)` never overestimates the true remaining cost ` | `[0] `h(n)` never overestimates the true remaining cost ` | Correct | None | None |
| ai | Beginner | Ch 1 | 1 | Q2 (`ai-1-m2`) | `[0] 7` | `[0] 7` | Correct | None | None |
| ai | Beginner | Ch 1 | 1 | Q3 (`ai-1-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| ai | Intermediate | Placement | — | P1 (`ai-place-1`) | `[0] Hybrid search captures both exact identifiers/acronyms ` | `[0] Hybrid search captures both exact identifiers/acronyms ` | Correct | None | None |
| ai | Advanced | Placement | — | P2 (`ai-place-2`) | `[0] Untrusted input can carry prompt injections, so securit` | `[0] Untrusted input can carry prompt injections, so securit` | Correct | None | None |
| machine-learning | Beginner | Ch 1 | 1 | Q1 (`ml-1-m1`) | `[0] Overfitting (high variance) — the model memorized t` | `[0] Overfitting (high variance) — the model memorized t` | Correct | None | None |
| machine-learning | Beginner | Ch 1 | 1 | Q2 (`ml-1-m2`) | `[0] 2.0` | `[0] 2.0` | Correct | None | None |
| machine-learning | Beginner | Ch 1 | 1 | Q3 (`ml-1-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| machine-learning | Intermediate | Placement | — | P1 (`ml-place-1`) | `[0] Predicting 'Not Fraud' 100% of the time scores 99.8% ac` | `[0] Predicting 'Not Fraud' 100% of the time scores 99.8% ac` | Correct | None | None |
| machine-learning | Advanced | Placement | — | P2 (`ml-place-2`) | `[0] Feature transformations during live inference differ fr` | `[0] Feature transformations during live inference differ fr` | Correct | None | None |
| data-science | Beginner | Ch 1 | 1 | Q1 (`ds-1-m1`) | `[0] Median (25) — robust against the 50,000 extreme out` | `[0] Median (25) — robust against the 50,000 extreme out` | Correct | None | None |
| data-science | Beginner | Ch 1 | 1 | Q2 (`ds-1-m2`) | `[0] 25` | `[0] 25` | Correct | None | None |
| data-science | Beginner | Ch 1 | 1 | Q3 (`ds-1-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| data-science | Intermediate | Placement | — | P1 (`ds-place-1`) | `[0] Repeated peeking breaks fixed-horizon false-positive gu` | `[0] Repeated peeking breaks fixed-horizon false-positive gu` | Correct | None | None |
| data-science | Advanced | Placement | — | P2 (`ds-place-2`) | `[0] Spurious correlation opens up between two otherwise ind` | `[0] Spurious correlation opens up between two otherwise ind` | Correct | None | None |
| numpy | Beginner | Ch 1 | 1 | Q1 (`np-1-m1`) | `[0] `ndarray` stores homogeneous typed C-contiguous mem` | `[0] `ndarray` stores homogeneous typed C-contiguous mem` | Correct | None | None |
| numpy | Beginner | Ch 1 | 1 | Q2 (`np-1-m2`) | `[0] array([4, 6])` | `[0] array([4, 6])` | Correct | None | None |
| numpy | Beginner | Ch 1 | 1 | Q3 (`np-1-boss`) | `1 code checks verified` | `1 code checks verified` | Correct | None | None |
| numpy | Intermediate | Placement | — | P1 (`np-place-1`) | `[0] Yes — `(3,)` aligns right as `(1, 3)` and `(4, 1)` stre` | `[0] Yes — `(3,)` aligns right as `(1, 3)` and `(4, 1)` stre` | Correct | None | None |
| numpy | Advanced | Placement | — | P2 (`np-place-2`) | `[0] Basic slicing returns a shared-memory view; fancy index` | `[0] Basic slicing returns a shared-memory view; fancy index` | Correct | None | None |
| pandas | Beginner | Ch 1 | 1 | Q1 (`pd-1-m1`) | `[0] Single `.loc[row, col]` avoids ambiguous view/copy ` | `[0] Single `.loc[row, col]` avoids ambiguous view/copy ` | Correct | None | None |
| pandas | Beginner | Ch 1 | 1 | Q2 (`pd-1-m2`) | `1=loc; 2=sort_values` | `1=loc; 2=sort_values` | Correct | None | None |
| pandas | Beginner | Ch 1 | 1 | Q3 (`pd-1-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| pandas | Intermediate | Placement | — | P1 (`pd-place-1`) | `[0] Unexpected row explosion if `users.user_id` contains du` | `[0] Unexpected row explosion if `users.user_id` contains du` | Correct | None | None |
| pandas | Advanced | Placement | — | P2 (`pd-place-2`) | `[0] `axis=1` constructs a Python Series per row and invokes` | `[0] `axis=1` constructs a Python Series per row and invokes` | Correct | None | None |
| web-development | Beginner | Ch 1 | 1 | Q1 (`web-1-m1`) | `[0] alt` | `[0] alt` | Correct | None | None |
| web-development | Beginner | Ch 1 | 1 | Q2 (`web-1-m2`) | `Line 2 -> <h1>Enter Webverse</h1>` | `Line 2 -> <h1>Enter Webverse</h1>` | Correct | None | None |
| web-development | Beginner | Ch 1 | 1 | Q3 (`web-1-boss`) | `3 code checks verified` | `3 code checks verified` | Correct | None | None |
| web-development | Beginner | Ch 1 | 2 | Q1 (`web-2-m1`) | `[0] box-sizing: border-box;` | `[0] box-sizing: border-box;` | Correct | None | None |
| web-development | Beginner | Ch 1 | 2 | Q2 (`web-2-m2`) | `1=box-sizing; 2=padding` | `1=box-sizing; 2=padding` | Correct | None | None |
| web-development | Beginner | Ch 1 | 2 | Q3 (`web-2-boss`) | `3 code checks verified` | `3 code checks verified` | Correct | None | None |
| web-development | Beginner | Ch 1 | 3 | Q1 (`web-3-m1`) | `1=justify-content; 2=align-items` | `1=justify-content; 2=align-items` | Correct | None | None |
| web-development | Beginner | Ch 1 | 3 | Q2 (`web-3-m2`) | `[0] grid-template-columns: repeat(3, 1fr);` | `[0] grid-template-columns: repeat(3, 1fr);` | Correct | None | None |
| web-development | Beginner | Ch 1 | 3 | Q3 (`web-3-boss`) | `3 code checks verified` | `3 code checks verified` | Correct | None | None |
| web-development | Beginner | Ch 1 | 4 | Q1 (`web-4-m1`) | `[0] Total:150` | `[0] Total:150` | Correct | None | None |
| web-development | Beginner | Ch 1 | 4 | Q2 (`web-4-m2`) | `Line 1 -> let streak = 5;` | `Line 1 -> let streak = 5;` | Ambiguous (Fixed) | Buggy line pointed to line 2 (`streak = streak + 1;`) while fix modified line 1 (`const` -> `let`) | Aligned buggyLineNumber=1 (`const streak = 5;`) with fix `let streak = 5;` in web-development.ts |
| web-development | Beginner | Ch 1 | 4 | Q3 (`web-4-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| web-development | Beginner | Ch 1 | 5 | Q1 (`web-5-m1`) | `[0] [50, 80]` | `[0] [50, 80]` | Correct | None | None |
| web-development | Beginner | Ch 1 | 5 | Q2 (`web-5-m2`) | `1=...; 2=+` | `1=...; 2=+` | Correct | None | None |
| web-development | Beginner | Ch 1 | 5 | Q3 (`web-5-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| web-development | Beginner | Ch 1 | 6 | Q1 (`web-6-m1`) | `[0] textContent escapes HTML automatically and prevents` | `[0] textContent escapes HTML automatically and prevents` | Correct | None | None |
| web-development | Beginner | Ch 1 | 6 | Q2 (`web-6-m2`) | `1=addEventListener; 2=click` | `1=addEventListener; 2=click` | Correct | None | None |
| web-development | Beginner | Ch 1 | 6 | Q3 (`web-6-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| web-development | Beginner | Ch 1 | 7 | Q1 (`web-7-m1`) | `Line 3 -> const data = await res.json();` | `Line 3 -> const data = await res.json();` | Correct | None | None |
| web-development | Beginner | Ch 1 | 7 | Q2 (`web-7-m2`) | `[0] Resolves with `response.ok === false`, so you must ` | `[0] Resolves with `response.ok === false`, so you must ` | Correct | None | None |
| web-development | Beginner | Ch 1 | 7 | Q3 (`web-7-boss`) | `3 code checks verified` | `3 code checks verified` | Correct | None | None |
| web-development | Beginner | Ch 1 | 8 | Q1 (`web-8-m1`) | `1=setXp; 2=prev` | `1=setXp; 2=prev` | Correct | None | None |
| web-development | Beginner | Ch 1 | 8 | Q2 (`web-8-m2`) | `[0] A stable unique identifier such as `world.slug`` | `[0] A stable unique identifier such as `world.slug`` | Correct | None | None |
| web-development | Beginner | Ch 1 | 8 | Q3 (`web-8-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| web-development | Beginner | Ch 1 | 9 | Q1 (`web-9-m1`) | `[0] `<button>` provides built-in keyboard focus, Enter/` | `[0] `<button>` provides built-in keyboard focus, Enter/` | Correct | None | None |
| web-development | Beginner | Ch 1 | 9 | Q2 (`web-9-m2`) | `Line 2 -> <button type="button" aria-label="Toggle menu` | `Line 2 -> <button type="button" aria-label="Toggle menu` | Correct | None | None |
| web-development | Beginner | Ch 1 | 9 | Q3 (`web-9-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| web-development | Beginner | Ch 1 | 10 | Q1 (`web-10-m1`) | `[0] 30` | `[0] 30` | Correct | None | None |
| web-development | Beginner | Ch 1 | 10 | Q2 (`web-10-m2`) | `[0] `NEXT_PUBLIC_` variables are inlined into browser b` | `[0] `NEXT_PUBLIC_` variables are inlined into browser b` | Correct | None | None |
| web-development | Beginner | Ch 1 | 10 | Q3 (`web-10-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| web-development | Intermediate | Placement | — | P1 (`web-place-1`) | `[0] Client modules are bundled and shipped to the user's br` | `[0] Client modules are bundled and shipped to the user's br` | Correct | None | None |
| web-development | Advanced | Placement | — | P2 (`web-place-2`) | `[0] Cumulative Layout Shift (CLS)` | `[0] Cumulative Layout Shift (CLS)` | Correct | None | None |
| web-development | Advanced | Placement | — | P3 (`web-place-3`) | `[0] transform and opacity` | `[0] transform and opacity` | Correct | None | None |
| aiml | Beginner | Ch 1 | 1 | Q1 (`aiml-1-m1`) | `[0] Computing stats on the test split leaks test distri` | `[0] Computing stats on the test split leaks test distri` | Correct | None | None |
| aiml | Beginner | Ch 1 | 1 | Q2 (`aiml-1-m2`) | `[0] 11` | `[0] 11` | Correct | None | None |
| aiml | Beginner | Ch 1 | 1 | Q3 (`aiml-1-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| aiml | Beginner | Ch 1 | 2 | Q1 (`aiml-2-m1`) | `[0] Recall on the minority spam class is 0%; Precision/` | `[0] Recall on the minority spam class is 0%; Precision/` | Correct | None | None |
| aiml | Beginner | Ch 1 | 2 | Q2 (`aiml-2-m2`) | `1=**; 2=len` | `1=**; 2=len` | Correct | None | None |
| aiml | Beginner | Ch 1 | 2 | Q3 (`aiml-2-boss`) | `2 code checks verified` | `2 code checks verified` | Correct | None | None |
| aiml | Intermediate | Placement | — | P1 (`aiml-place-1`) | `[0] Weights shrink toward zero, causing underfitting (high ` | `[0] Weights shrink toward zero, causing underfitting (high ` | Correct | None | None |
| aiml | Advanced | Placement | — | P2 (`aiml-place-2`) | `[0] Prevents large dot products from pushing softmax into r` | `[0] Prevents large dot products from pushing softmax into r` | Correct | None | None |
| aiml | Advanced | Placement | — | P3 (`aiml-place-3`) | `[0] Internal fragmentation and wasted contiguous pre-alloca` | `[0] Internal fragmentation and wasted contiguous pre-alloca` | Correct | None | None |
