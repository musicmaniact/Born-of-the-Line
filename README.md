# Born of the Line

**Draw a character. Bring it to life. Play the whole story as it.**

### ▶ [Play it now](https://musicmaniact.github.io/Born-of-the-Line/)

No download. It runs in the browser on a phone, tablet or computer. Turn the phone sideways for the best view.

![A thief runs off with your pearls](docs/thief.jpg)

## What you do

1. **Make a character.** Draw it with a finger, pen or mouse, start from a skeleton, or use your own pictures: front, side and back make one solid body.
2. **Say what each part does.** Legs run, arms swing, antennas shoot lightning. A table can kick like a horse.
3. **Play 60 stages** in ten lands, with puzzles, captains, guardians and giants you climb.
4. **Grow.** Fights give stars, and stars make your own moves stronger.

| | |
|---|---|
| ![Stampede](docs/stampede.jpg) | ![A freed creature fights beside you](docs/friend.jpg) |

## Controls

**Phone or tablet:** put your left thumb anywhere on the lower left to move. The buttons on the right attack, jump, dash, guard and use your powers.

**Easier to read:** Settings > Picture has larger text and clearer warnings.

## Your save

Your characters and progress stay in the browser you play in. To move them to another phone or another link, use **Settings > Saves > Save a file**, then **Load a file** in the new place.

## For whoever works on the code

`index.html` is the finished game in one file. It is made from the pieces in `src/`:

| Folder | What is in it |
|---|---|
| `src/game/` | the game itself, one file per system, in the order they run |
| `src/page/` | the page, the style, the loading screen and three.js |
| `src/assets/` | music and pictures |
| `src/order.txt` | the list of pieces, top to bottom |

Change something in `src/`, then:

```
python3 build.py
```

Commit both `src/` and the new `index.html`. All the pieces share one scope, so the order matters.

## Made with

[three.js](https://threejs.org) r170 (MIT). Fonts: Fraunces and DM Sans (SIL Open Font License 1.1). The license texts are inside the page.

Current version: **049**
