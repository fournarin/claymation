# Fresh eyes: does a reviewer that saw nothing catch what is wrong with a render?

The idea comes from u/WillowFar6967 on r/ClaudeCode: for things you can't write a check for, show the render to a fresh session with one narrow question, because the agent that made it keeps calling its own output fine.

**Short answer:** it sees a flaw when the question names it. It is no good at finding flaws on its own. Flawed scenes caught: 2 of 4 with questions written knowing the flaws, 1 of 6 with questions written from the prompt alone.

## How it was run

Final stills already in the repo were copied under neutral names (`img01.png` and so on), so the file name gave nothing away. Each went to a new subagent with no other context. It was told to open that one image, read no other file, run nothing, and answer one question with YES or NO and one sentence. It did not see the prompt, the scene code or the eval notes.

"Flawed" and "fine" come from the ratings and notes in `../README.md` (round 1) and `../round2/blind/README.md` (the blind reruns). Note what this does not test: the maker in those runs had already seen these flaws. It rated the lighthouse weak for its waves and wrote down that the balloon on the ground looked like an airship. It stopped at the six-round cap, not because it missed them. So this shows whether a fresh reviewer sees a flaw, not whether it catches one the maker missed.

## Run 1: questions written knowing the flaws

I wrote these questions after reading the eval notes, so this is a best case for aim.

| Image | Rated | Question | Answer | |
|---|---|---|---|---|
| Lighthouse, round 1 | weak | Do the waves read as water, a sea with waves rolling in? | no: "pale curved clay worms lying on top of" a flat slab | caught |
| Balloon festival, round 1 | ok, ground balloon looks like an airship | Does the thing lying on the ground read as a hot air balloon that has not been filled yet? | no: "fully puffed out like an airship" | caught |
| Fox, round 1 | ok, body a smooth lump with no paws | Does the fox have a face you can read at this size? | yes | missed: wrong question |
| Cat, round 1 | ok, body a featureless loaf | Can you make out the cat's face, ears and paws? | yes | missed: wrong question |
| Lighthouse, blind rerun | good | same as above | yes, though "the far swells could pass for hills" | right |
| Balloon festival, blind rerun | good | same as above | yes | right |
| Fox, blind rerun | good | same as above | yes | right |
| Cat, blind rerun | ok, face and paws fine | same as above | yes | right |
| Robot, round 1 | good | Does this read as a little robot watering a potted plant? | yes | right |
| Ramen, round 1 | good | Does this read as chopsticks lifting noodles out of a bowl of ramen? | yes | right |

Flawed scenes caught: **2 of 4**. Looking at the round 1 fox and cat again, both faces really are readable. Their flaw is the body, and I asked about the face, so the reviewer was right to pass them. Scenes failed where the thing asked about was fine: **0 of 6**.

## Run 2: questions written from the prompt alone

This is closer to real use. A fresh agent saw only the eight prompts and the rule (pick the part most likely to be wrong, ask one yes-or-no question). It saw no renders and no notes, and wrote one question per prompt. New reviewers then got each still and its question.

| Image | Rated | Question it wrote (shortened) | Answer | |
|---|---|---|---|---|
| Lighthouse, round 1 | weak | Can you make out the waves rolling in and breaking against the rock? | no: "the sea is flat" | caught |
| Penguin game, round 1 | weak, frame mostly empty snow | Is the penguin on its belly on the snow, tilted with the slope? | no: it "floats clearly above the snow" | false alarm: the still caught it mid-jump over a rock, as the game intends. The empty snow went unasked |
| Fox, round 1 | ok, body a smooth lump | Can you tell it is a red fox curled up, tail wrapped, ears and snout showing? | yes | missed |
| Bread, round 1 | ok, a plain dome, more toy than appetising | Can you see a loaf in the oven that looks like bread and not a lump? | yes | missed |
| Cat, round 1 | ok, body a featureless loaf, drops easy to miss | Can you see raindrops or streaks on the glass? | yes, "a few beaded droplets" | missed |
| Balloon festival, round 1 | ok, ground balloon looks like an airship | Are there many balloons, each with an envelope and a basket? | yes | missed |
| Robot, round 1 | good, notes say the water is "a string of beads rather than a stream" | Can you see a stream of water falling from the spout into the pot? | no: "a string of light-blue beads ... not a stream of water" | flagged the flaw the notes name |
| Ramen, round 1 | good | Do the noodles hang in one strand from the chopsticks into the bowl? | yes | right |

Flawed scenes caught: **1 of 6**. Most questions asked whether the subject was there and recognisable (is it a fox, are there balloons), which is the part that usually works. On the two good scenes it flagged one real small flaw (the robot's water) and passed the other.

## What changed in the skill because of this

Step 4 of `SKILL.md` keeps the reviewer, but for a narrower job. The agent should use it on a part it already doubts. It should take the question from what it fought with in its rounds or a checklist item it was unsure of, not from the prompt. It should ask how that part looks, not whether it is there. It should use a frame where that part is at rest. It is not a way to find flaws nobody suspected.

These are small runs, 18 reviews in all, and the grading of what counts as a flaw comes from the eval notes.
