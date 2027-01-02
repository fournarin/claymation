# A clay film in one lesson

Children draw a creature, it turns into clay, and they save it as a short film. No coding, nothing to install and no account.

- **You need:** a phone, tablet or computer for each child or pair, with an up to date browser and internet. Try one of the devices yourself before the lesson.
- **Time:** about 30 to 40 minutes.
- **Ages:** about 5 to 11. Younger children may want help with the last step.
- **12 and up:** part two at the bottom of this page changes the playground bunny's code instead of drawing. About 20 to 30 minutes, and a keyboard makes it much easier.

The time and ages are a first guess. This plan has not been tried with a class yet, so [say how it went](https://github.com/fournarin/claymation/discussions) if you try it.

## Make the film

Open **<https://fournarin.github.io/claymation/>**. A red cat is there to start with. Press **Clear** for an empty sheet.

1. **Draw a creature.** Tap a lump of colour at the bottom, then draw one big closed shape with a finger or the mouse. Lift and wait: the drawing fills in and stands up as clay. Let it land before touching it.
2. **Give it arms and legs.** Put a finger on the clay and drag out past its edge. Or draw a line that starts on the empty paper and ends on the creature. If you like, press **Stickers** and drag eyes, hats or shoes onto it.
3. **Draw it a friend.** Draw another closed shape on an empty part of the paper, well away from the first.
4. **Pick a place.** Press **Make a film**, then choose **In a pond**, **On a hill**, **With words** (type a word) or **On paper**. Making the set can take half a minute on a phone.
5. **Save the film.** Press **Save the film**. Some phones and tablets then ask for one more tap and open their sharing menu, where the button reads **Send the film**. **Save a picture** works too.

**Already have drawings on paper?** Press **Bring a paper drawing to life**, or **Photo** at the bottom, take the picture from right above in good light, and the drawing gets up as clay in its own colours. **The whole picture** and **Only the figure** switch between the page as one slab and the creature by itself. Felt pens and crayons come out best. The photo stays on the device, but the link and the film show the drawing. The saved film begins with it, unless you untick **Begin with the photo**, so leave names off the paper if the film will be shared.

No idea what to draw? **Draw one** shows how one is made.

## What tends to go wrong

| What happens | What to do |
| --- | --- |
| The face is on the wrong part | Press **Face** under **Stickers**, then tap the part that should have it. The button shows once a creature has more than one part. |
| A finger on the creature squashes it instead of drawing | That is how clay behaves. To draw a line, start on the empty paper. |
| A line sticks to a creature, or two friends come out as one | Press **Undo** and leave more space. |
| The clay rises before the drawing is finished | Draw the next line right away, touching it, or press **Undo** and try again. |
| "Seven fit on the table" | Press **Undo** or **Clear**. |
| **Clear** was pressed by mistake | Press **Undo**. |
| The sounds are too much for one room | Press **Mute** at the top. |
| The creatures hardly move on their own | Check whether the device is set to reduce motion. |
| The page says something went wrong | Reload. If it says WebGL is turned off, use another browser or device. |

Save the film before closing the tab.

## On an iPad

The page was tried at the screen sizes of two iPads, upright and sideways, in Chrome on a computer that acts like a tablet. Drawing by touch, **Make a film** and **Save a picture** all worked, and nothing ran off the side of the screen.

Nobody has checked these on a real iPad yet, so try them before the lesson:

- drawing with a finger and with an Apple Pencil, in Safari
- saving the film, which goes through Safari's own video encoder and its sharing menu
- how fast the clay moves, and whether an older iPad has the memory for it

If you have one at hand, [tell us how it went](https://github.com/fournarin/claymation/discussions) and which model it was.

## Talk about it afterwards

- **Why does it move in small jumps?** Real clay films are made by moving the clay a little, taking a picture, and doing it again. This page copies that: it changes the pose 12 times a second and holds still in between. Try it: one child moves like a creature in small steps, freezing after each one.
- **What did the computer add, and what did you decide?** The shape, colour, limbs and place are the child's choices. The code turns them into clay and moves them.

## Privacy

What children draw is not uploaded. The clay and the film are made in the browser on the device, and there is no account or sign-in. Like any website, the host can see that a device opened the page.

The drawing can still leave the device if someone sends it:

- The drawing is kept in the page's address, so it may show up in the browser's history on a shared device.
- **Copy the link** makes a link that holds the drawing, and the typed word if **With words** is picked. Anyone with the link can see it. Ask children not to type their names.
- On phones and tablets, the film and the picture go through the device's sharing menu, which can send them to other apps and people.
- **Show it to others** points to a public thread on GitHub. You may want to tell the class to leave it, and the other links on the page, alone.

## Part two, for ages 12 and up: change the bunny's code

Part one draws a creature. This part changes a small program instead, in the [playground](https://fournarin.github.io/claymation/playground/): code on the left, the clay scene it makes on the right. Like part one, this has not been tried with a class yet, so [say how it went](https://github.com/fournarin/claymation/discussions) if you try it.

Open the playground link. It starts on a pink bunny that hops on the spot. Wait until the bunny appears on the right: the first sculpt can take a few seconds. If the page opens on something else, this device edited it before. Pick **A hopping bunny** from the menu at the top left to start again. That menu asks first if you have changed the code.

The bunny's code is 28 lines. The numbers in the left-hand gutter are line numbers, and each step below names one. If the numbers ever change, find the line by its words instead.

- Line 2 says how long the scene lasts (2 seconds), its light and its backdrop colour.
- Line 6 is the camera. `width: 2.3, height: 2.3` is the size of the window it films through.
- Line 8 is the key idea: a piece is a shape, the box it fits in and a colour.
- Lines 9 to 11 build the ears and body. Lines 14 to 18 add the eyes and nose.
- Lines 21 to 27 move it. `update(t)` is called twelve times a second with the time in seconds.

Leave **Auto-run** ticked at the top. The scene re-sculpts about a second after you stop typing, so most changes show up on their own. If one does not, press **Run**, or Ctrl+Enter (Command+Enter on a Mac). The bar under the code says **Sculpting...** while it works.

### 1. Change its colour (line 11)

Near the end of line 11 is `0xf58aa5`, the pink. Change just that to `0x5aa9e6`:

```js
const bunny = piece(body, [-0.6, -0.1, -0.5, 0.6, 1.4, 0.5], 0x5aa9e6, { material: { hand: 1 } });
```

`0x` followed by six numbers or letters (a to f only) is a colour code, and this one is blue. You should see a blue bunny, still hopping. The eyes and the small red nose stay as they are, because they are separate pieces on lines 14 to 18. Try a colour code of your own.

### 2. Make the ears longer (lines 9, 11 and 6)

Line 9 makes one ear: a capsule (a ball dragged into a sausage) from the head, at 0.75, up to 1.22. Line 10 uses it twice, once on each side, so one change lengthens both ears.

Change `1.22` to `1.5` on line 9, so it reads `[side * 0.22, 1.5, 0]`. That is not enough on its own. A piece is only sculpted inside its box, and the top of this bunny's box is the `1.4` on line 11 (the box is six numbers: the low corner, then the high corner). The longer ear pokes out of the top, and the playground says so in red under the code: the piece is "cut flat at the top" and is "bigger than its box". So change that `1.4` to `1.7` on the same line 11.

The ears also leave the top of the picture at the top of each hop. Pull the camera back on line 6: change `width: 2.3, height: 2.3` to `width: 3, height: 3`, a wider window.

You should see both ears much longer, and the whole bunny a bit smaller in the picture because the camera moved back. The ear tips stay in the picture at the top of every hop.

### 3. Make it hop higher (line 23)

Line 23 is:

```js
const h = kit.hop(t, 1, 0.35);          // one hop a second, 0.35 high
```

Change both `0.35`s to `0.55`: the one in the code, and the one in the note after `//` (the note is only for people reading the code, but keep it true). The three values given to `hop` are the time, how long one hop lasts (1 second) and how high it goes.

You should see the bunny hop more than half as high again, stretch in the air and squash when it lands, with its shadow well clear of it at the top. Try other numbers. If the ear tips leave the picture, widen the camera on line 6 again, as in step 2.

### 4. Add something of your own

Paste new lines just after line 18 (`bunny.add(nose);`). Adding lines moves the lines below them down, and the gutter numbers move with them. The last line of each example is the important one: `bunny.add(hat)` sticks the hat to the bunny, so it hops and squashes with it. A piece added to the scene instead would be left behind when the bunny hops.

A hat first. A cone is the pointy party hat, a flat cylinder is its brim, and `op.blend` melts the two shapes into one piece:

```js
const hat = piece(op.blend(0.03, sd.cone(0, 0.72, 0, 0.19, 0.03, 0.38), sd.cylinder(0, 0.73, 0, 0.24, 0.03, 0.02)), [-0.3, 0.66, -0.3, 0.3, 1.16, 0.3], 0xffc53d);
bunny.add(hat);
```

You should see a small yellow party hat wedged between the ears, bouncing along with the bunny. Change its colour code, or the cone numbers (its place, base width, tip width and height), to make it your own.

Or a carrot at the mouth. A capsule stretched thin is the orange body, pointing down and forwards from beside the nose, and three thin capsules are the green tops:

```js
const carrot = piece(sd.capsule([0.2, 0.4, 0.33], [0.34, 0.1, 0.47], 0.085, 0.02), [0.08, 0.0, 0.22, 0.46, 0.52, 0.58], 0xf4842b);
bunny.add(carrot);
const tops = piece(op.union(sd.capsule([0.2, 0.4, 0.33], [0.13, 0.54, 0.3], 0.045, 0.012), sd.capsule([0.2, 0.4, 0.33], [0.21, 0.57, 0.36], 0.045, 0.012), sd.capsule([0.2, 0.4, 0.33], [0.29, 0.53, 0.31], 0.045, 0.012)), [0.05, 0.32, 0.2, 0.38, 0.64, 0.45], 0x5f9e46);
bunny.add(tops);
```

You should see an orange carrot pointing down by the nose, with a green tuft at its top, moving with the bunny.

Now it is yours. Copy one of those examples and change its numbers and colour, move the carrot, or build a new piece following the nose on lines 17 and 18 (a shape, its box, a colour, then `bunny.add(...)`). If a new piece has no box around all of it, you will meet the "cut flat" error below.

### Save and share

Nothing is uploaded. The code runs in the browser on this device, and the playground keeps your last draft, and the scenes you save under **My scenes**, in this browser on this device only.

**Share link** at the top copies a link that holds the whole scene: your code is packed into the link itself, after `#code=`. Whoever opens that link gets this exact scene and can change their own copy. As in part one, a link can show up in this device's history, and anyone with it can see the code, so do not type names in the code. **Download** saves the code as a file instead.

### When an error shows up

An error does not break the page. The last working bunny stays on the right, the bar under the code turns red and names the problem, and a `line N` button appears next to it. Press that button to jump to the line, which is also marked and scrolled into view. Fix the line, wait a second (or press **Run**), and the scene re-sculpts.

| What happens | What to do |
| --- | --- |
| "cut flat at the top... bigger than its box" | The piece outgrew its box. Make the box numbers on that piece's line bigger, as in step 2. |
| A message about a missing comma or bracket, naming a line | Compare that line with the step. One changed character is usually it. |
| The ear tips vanish off the top at the hop | Widen the camera on line 6, as in step 2. |
| A shared link "did not open" | The link was probably cut in transit. Send a fresh **Share link** copy, whole. |

Save or share the scene before closing the tab: closing it throws away anything that is not in a downloaded file, a copied link, or this browser's draft.
