# Chill Hub image prompts

Prompts for an AI image generator, written for the Pixel Specimen look: black, off-white and one flat violet, coarse pixels, no gradients.

## How to use them

1. Paste the **style block** first, then one asset prompt after it. Every prompt assumes the style block.
2. Ask for **one colour on a transparent background** wherever a prompt says "single colour". The app then tints the art itself (off-white in dark mode, black in light mode), so one file serves both themes.
3. Generate large (1024 px or more), then shrink with **nearest-neighbour** scaling so the pixels stay crisp. Never use smooth or bicubic scaling.
4. Game art must be **original**. Do not ask for a game's logo, characters, maps or official artwork, and reject any result that copies them. The prompts below describe each game's mood with generic objects instead.
5. If the generator adds text, letters, or a signature, regenerate. No image here contains words.

## Style block (paste before every prompt)

```
Style: 1-bit pixel art, drawn on a coarse visible pixel grid as if on a 64 by 64 canvas and enlarged without smoothing. Hard square pixels, no anti-aliasing, no gradients, no glow, no soft shadows, no 3D rendering, no outlines thinner than one pixel. Shading only by ordered dithering (checkerboard and dot patterns). Flat graphic composition with generous empty space, like a 1980s bitmap type specimen or early Macintosh icon. Palette limited to exactly what the prompt names. No text, no letters, no numbers, no logos, no watermark, no border.
```

## 1. Logo and app icon

**App icon** (1024 x 1024, save as `apps/mobile/assets/icon.png`)

```
A square app icon. Solid near-black background (#0E0E0E). In the centre, a chunky pixel game-controller d-pad shape built from five large squares in a plus arrangement, off-white (#ECECEA), with the centre square replaced by a flat violet (#B57BFF) square. Below it, a row of five small squares: three violet, two dark grey (#3A3A37), like seats filling up. Bold, readable at 48 px, nothing else in the frame.
```

**Android adaptive icon, foreground** (1024 x 1024, transparent, `android-icon-foreground.png`)

```
The same plus-shaped d-pad mark with a violet (#B57BFF) centre square and off-white (#ECECEA) arms, and the row of five small squares beneath it. Transparent background. The whole mark sits inside the central 60 percent of the canvas with empty margin all round, so it survives circular and rounded-square cropping.
```

Set the adaptive icon background to the flat colour `#0E0E0E` in `app.json` instead of an image.

**Android monochrome icon** (1024 x 1024, transparent, `android-icon-monochrome.png`)

```
The same plus-shaped d-pad mark and row of five squares as a single flat white silhouette on a transparent background, every square the same white, centred inside the central 60 percent of the canvas.
```

**Favicon and splash mark** (512 x 512, transparent, `favicon.png` and `splash-icon.png`)

```
Only the plus-shaped d-pad mark, no row of squares: four off-white (#ECECEA) squares around one violet (#B57BFF) centre square, on a transparent background, filling 70 percent of the canvas.
```

## 2. Game artwork

Each game needs a **tile** (512 x 512, single colour on transparent; shown as small as 60 px, so one bold object only) and an optional **banner** (1600 x 600, for the top of a lobby page).

Tile template:

```
A single-colour 1-bit pixel icon, pure white on a transparent background, one bold object filling 70 percent of a square canvas, readable at 60 px: [OBJECT].
```

Banner template:

```
A wide 1-bit pixel-art scene, off-white (#ECECEA) pixels on solid near-black (#0E0E0E), with one small area of flat violet (#B57BFF) as the only accent: [SCENE]. Dithered shading, large empty area on the left third for a title to sit over.
```

| Game | [OBJECT] for the tile | [SCENE] for the banner |
|---|---|---|
| Mobile Legends: Bang Bang | a crossed sword and round shield | three lanes running diagonally through a jungle of dithered trees, a small stone tower at the end of each lane, the nearest tower's top lit violet |
| PUBG Mobile | a parachute carrying a small crate | a wide island seen from high above with dithered fields and a few tiny buildings, one parachute drifting down, a violet circle outline marking a zone |
| Dota 2 | a tall stone tower with a crystal on top | a river crossing a forest between two fortified hills, each with a glowing stone at its peak, one stone violet |
| Valorant | a spiked round device with a short antenna | a tight city courtyard with crates and archways in hard one-point perspective, a small spiked device on the ground pulsing violet |
| Genshin Impact | a paper wind glider seen from below | a figure on a cliff edge looking over floating islands and a distant tall tree, one violet glider in the sky |
| League of Legends | a crown resting on a crystal | a symmetrical river valley with a large crystal structure at each end, the near one violet, stone bridges between |
| Honor of Kings | a tiered pagoda-roof gate | a walled battlefield with three paths, banners on poles, and a pagoda gate in the distance, one banner violet |
| Chess.com | a chess knight piece in profile | a chessboard in steep perspective, pieces as tall pixel silhouettes mid-game, one square violet under a knight |

## 3. Empty and status art

All 640 x 480, single colour on transparent unless noted. They sit above a short headline, so keep the subject in the upper two thirds.

**No lobbies** (`empty-lobbies`)

```
Single-colour 1-bit pixel art, pure white on transparent: five empty square stools in a row in front of a blank pixel arcade cabinet, floor suggested by one dithered band. Calm, a little funny, clearly "nobody is here yet".
```

**Waiting for approval** (`status-review`)

```
Single-colour 1-bit pixel art, pure white on transparent: a student ID card standing upright with a blank portrait square and three blank lines, a large pixel hourglass beside it with dithered sand half fallen.
```

**Sign-up not approved** (`status-rejected`)

```
Single-colour 1-bit pixel art, pure white on transparent: a student ID card lying flat with a folded corner and a pixel pencil resting across it, suggesting "fix and resubmit" rather than failure. No cross marks, no red.
```

**No notifications** (`empty-notifications`)

```
Single-colour 1-bit pixel art, pure white on transparent: a pixel bell resting on its side on a flat surface, a small dithered shadow under it, three small plain squares drifting upward from it.
```

**Connection or server error** (`status-error`)

```
Single-colour 1-bit pixel art, pure white on transparent: a network cable unplugged from a wall socket, the two ends a short gap apart, a few stray pixels between them like a broken dotted line.
```

**Lobby closed or expired** (`status-closed`)

```
Single-colour 1-bit pixel art, pure white on transparent: an arcade cabinet with a dithered dark screen and a small square "closed" sign hanging from the joystick, sign left blank.
```

## 4. Welcome and web hero

**Welcome screen, phone** (1080 x 1350, portrait, full colour within the palette)

```
A tall 1-bit pixel-art scene on solid near-black (#0E0E0E) with off-white (#ECECEA) pixels: a college courtyard at night seen from above at an angle, five students sitting on steps each holding a phone or handheld, their screens the only flat violet (#B57BFF) in the image. Dithered trees and a building facade with dark windows behind them. Bottom 40 percent of the frame left nearly empty black for a headline and buttons.
```

**Website hero, desktop** (1920 x 1080, landscape)

```
A wide 1-bit pixel-art scene on solid near-black (#0E0E0E) with off-white (#ECECEA) pixels: the inside of a campus common room, a long table with five seats, three occupied by students with laptops and phones whose screens are flat violet (#B57BFF), two seats empty and outlined. Posters on the wall are blank dithered rectangles. Left 45 percent of the frame is empty black wall for a headline.
```

**Light-theme versions.** Run both hero prompts again with this line swapped in: `on solid light grey (#ECECEA) with near-black (#0E0E0E) pixels, the screens the only flat deep violet (#6D28D9)`.

**Default avatars** (set of 8, each 256 x 256, single colour on transparent)

```
Single-colour 1-bit pixel portrait icon, pure white on transparent, a head-and-shoulders silhouette on a 24 by 24 pixel grid enlarged without smoothing, front-facing, no facial detail beyond two square eyes. Variation: [VARIATION].
```

Variations: `short hair and round glasses` · `long hair tied back` · `headphones over a cap` · `hood up` · `curly hair` · `hijab` · `side-swept fringe and earbuds` · `beanie hat`.

## Checking a result before you keep it

- Squint at it at 60 px: can you still tell what it is?
- Only the named colours, and no smooth edges when you zoom in.
- No letters, logos, or recognisable characters from a real game.
- For single-colour files, the background is truly transparent, not white.
