# Round 3: films with a story, old skill against new

Four requests written by an agent that had seen nothing of the skill. For each, two fresh agents made the film on the same machine with the same instructions: one with the skill from `main` (A), one with this version (B). The requests were not used to tune anything. Films 1 and 2 were made half way, before shots and sound were in the skill, so only 3 and 4 judge the final version.

1. An old walrus dentist on an iceberg polishes his own tusk, is blinded by the glare and slides into the sea. (16:9)
2. A girl and her grandpa have a staring contest over checkers until a butterfly lands on his nose. (16:9)
3. A goose in a business suit sprints down a jet bridge, finds the door shut, and flies after the plane. (9:16)
4. A shy boy at a laundromat holds up a lonely striped sock, and a very tall old woman is wearing its twin. (9:16)

## What was measured

Faults are what the new `--check` calls FIX, run on both versions. Agents with the new skill could run that check themselves, so it favours B.

| | A, old | B, new |
| --- | --- | --- |
| Faults in film 1, 2 (half way) | 0, 0 | 1, 1 |
| Faults in film 3, 4 | 3, 1 | 0, 0 |
| Length of film 3, 4 | 15.5 s, 22.5 s | 11.5 s, 14 s |
| Time to a finished film 1, 2 | 49, 51 min | 42, 33 min |
| Time of the last render of 3, 4 | 381, 577 s | 200, 361 s |
| Sound | none | music, effects, voices |

The agents of films 3 and 4 were cut off while rendering. Their scenes were finished, and were rendered afterwards as they stood, so there is no total time for them.

`SKILL.md` went from 20.8 to 21.6 KB. A page without people or places loads about 12 KB more of gzipped source than before; a page with them about 29 KB on top.

## What it looks like, in our opinion

The pictures of A and B are about equally good. An able agent builds lovely characters without any help, and some of A's are more particular than ours (the tall woman in 4). What B adds is the sound, a face seen close at the turn, an ending with a surprise, and shorter films.

Nobody has listened with human ears yet: loudness, tuning and clipping are tested, taste is not.

![Film 3, A above B](before-after-3.jpg)
![Film 4, A above B](before-after-4.jpg)
