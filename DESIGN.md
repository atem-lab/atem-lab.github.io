---
name: ATEM
description: A software lab's home page, told as a poster on black polished stone, one screen at a time.
colors:
  stone: "#000000"
  paper: "#f2f0ea"
  sheet: "#dcd8cc"
  north-star-cyan: "#2de2e6"
  orrery-red: "#e8264f"
  mute: "#9a9894"
  ink-soft: "#55534f"
  screen: "#08080a"
  screen-line: "#2e2e32"
  card-grey: "#3b3b3e"
  rule-on-stone: "rgba(242, 240, 234, 0.3)"
typography:
  display:
    fontFamily: "Mona Sans, Helvetica Neue, Arial, sans-serif"
    fontSize: "calc(min(1vw, 1.75vh) * 8)"
    fontWeight: 900
    lineHeight: 0.9
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 75"
  mark:
    fontFamily: "Mona Sans, Helvetica Neue, Arial, sans-serif"
    fontSize: "calc(min(1vw, 1.75vh) * 15)"
    fontWeight: 900
    letterSpacing: "-0.035em"
    fontVariation: "'wdth' 125"
  say:
    fontFamily: "Mona Sans, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(19px, calc(min(1vw, 1.75vh) * 1.65), 48px)"
    fontWeight: 800
    lineHeight: 1.08
    letterSpacing: "-0.012em"
    fontVariation: "'wdth' 88"
  body:
    fontFamily: "Mona Sans, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(16px, calc(min(1vw, 1.75vh) * 1.05), 30px)"
    fontWeight: 600
    lineHeight: 1.3
    fontVariation: "'wdth' 94"
  label:
    fontFamily: "Mona Sans, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(11px, calc(min(1vw, 1.75vh) * 0.7), 19px)"
    fontWeight: 800
    letterSpacing: "0.04em"
    fontVariation: "'wdth' 112"
  mono-label:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "clamp(12px, calc(min(1vw, 1.75vh) * 0.78), 20px)"
    fontWeight: 500
    letterSpacing: "0.12em"
  north-star-name:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontWeight: 500
    letterSpacing: "-0.06em"
  orrery-name:
    fontFamily: "Major Mono Display, ui-monospace, monospace"
    fontWeight: 400
    letterSpacing: "-0.03em"
rounded:
  none: "0px"
  card: "0.6em"
  screen: "20px"
  screen-squircle: "44px"
  pill: "99em"
  round: "50%"
spacing:
  u: "min(1vw, 1.75vh)"
  m: "calc(min(1vw, 1.75vh) * 2.2)"
  bar: "max(46px, calc(min(1vw, 1.75vh) * 2.8))"
components:
  button-solid:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.stone}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0.75em 1.1em 0.7em"
  button-line:
    backgroundColor: "rgba(0, 0, 0, 0.35)"
    textColor: "{colors.paper}"
    rounded: "{rounded.none}"
    padding: "0.75em 1.1em 0.7em"
  button-send:
    backgroundColor: "{colors.stone}"
    textColor: "{colors.paper}"
    rounded: "{rounded.none}"
    padding: "0.85em 1.4em 0.8em"
  topic-pill:
    backgroundColor: "transparent"
    textColor: "{colors.stone}"
    rounded: "{rounded.none}"
    padding: "0.75em 1.1em 0.7em"
  form-sheet:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.stone}"
    rounded: "{rounded.none}"
  demo-screen:
    backgroundColor: "{colors.screen}"
    textColor: "{colors.paper}"
    rounded: "{rounded.screen}"
  portrait:
    rounded: "{rounded.round}"
    size: "calc(min(1vw, 1.75vh) * 9)"
---

# Design System: ATEM

This covers the home page (`index.html`, and its German twin from `scripts/de.py`). The North Star page (`north-star/`)
keeps its own world: the ASCII backdrop and pieces drawn after the app. The legal pages (`legal.css`, `legal.js`) are
the same world read at length, in two panels: at the left only the name, with an arrow back to the home page, and a giant condensed title on the stone (obsidian),
staying put while you read; at the right the sheet with all the text, sections opened by a 2px rule with a mono number and
a condensed-capitals name, the legal links and languages at its foot as under the form; they open as they are, with no motion. Under 1100px wide the panels
stack: the stone is a band at the top (drawn only while in view, fading into black under the title) and the sheet follows.

## Overview

**Creative North Star: "A poster on stone"**

The home page is a poster cut into pages. Each screen holds one thought, set in giant condensed capitals of one
variable face (Mona Sans), on a field of black polished stone that moves slowly behind everything (the kit's obsidian
backdrop). A scroll turns exactly one page. There are no panels, no boxes around paragraphs, no decoration: the type,
the stone and the products' own screens carry the page.

Colour is rare and means something. The stone is black and the words are a warm paper white; a product's colour (North
Star cyan, Orrery red) appears only on that product: its name, its status dot, and the stone itself, which takes the
colour for as long as that product's page is on screen. The last screen turns the other way: a sheet of soft paper at
the foot of the stone, with black words and a plain form.

**Key Characteristics:**
- One locked page per screen; every size follows `--u`, which tracks the width but never outgrows the height, so each page fits the screen it is on.
- Giant uppercase lines at width 75 % (condensed) or 125 % (the mark), weight 900, shrunk by script only if still too wide.
- Words on the stone carry a soft black text shadow instead of a backing box.
- Product demos are neutral dark screens that play once and stop on their last step.
- Square buttons whose ground fills in from the left; no glow, no rounded buttons.

## Colors

Black stone, paper white, and two product colours used only where their product is.

### Primary
- **North Star Cyan** (`north-star-cyan`): North Star's name, its LIVE dot, its link in the bar, the topic pill when chosen, and the stone's tint on North Star's page.
- **Orrery Red** (`orrery-red`): Orrery's name, its SOON dot, its bar link, the selected word "context" on the why page, the waitlist tick, and the stone's tint on Orrery's page.

### Neutral
- **Stone** (`stone`): the page ground behind the obsidian field; text on paper; the send button.
- **Paper** (`paper`): every word on the stone; solid buttons; the selection colour.
- **Sheet** (`sheet`): the talk-to-us sheet, darker than paper so it does not glare.
- **Mute** (`mute`): small mono labels on the stone.
- **Soft Ink** (`ink-soft`): labels and notes on the sheet.
- **Screen** (`screen`, with `screen-line` as its edge): the product demos' ground; cards inside are `card-grey`.
- **Rule on Stone** (`rule-on-stone`): the hairlines that separate blocks on the stone.

### Named Rules
**The Colour Means Product Rule.** Cyan and red appear only on, or for, their own product. Everything else is paper on stone or ink on sheet.

**The Neutral Screen Rule.** Demo screens stay neutral grey-black; the tinted stone already says which product it is. Never fill a demo with the product colour.

## Typography

**Display Font:** Mona Sans (variable: width 75–125 %, weight 200–900), from the kit, with Helvetica Neue / Arial
**Body Font:** Mona Sans
**Label/Mono Font:** JetBrains Mono for small labels and demo controls; Major Mono Display for Orrery's name only

**Character:** one face doing every job by width and weight: condensed 900 for statements, wide 900 for the mark,
88–94 % for reading text. Mono appears only where something is a label or a product's own voice.

### Hierarchy
- **Display** (900, `--u` × 8, line-height 0.9, uppercase, width 75 %): one statement per page (A SOFTWARE LAB, WHO WE ARE, TALK TO US).
- **Mark** (900, `--u` × 15, width 125 %): ATEM with its block cursor, which blinks; on the first page only, then small in the bar (blinking there too).
- **Say** (800, `say` size, line-height 1.08, width 88 %): the sentence that follows a heading.
- **Body** (600, `body` size, line-height 1.3, width 94 %): paragraphs, at most about 34em wide.
- **Label** (800, uppercase, letter-spacing 0.04em, width 112 %): bar links, footer links, form labels, buttons (buttons at 900, width 110 %).
- **Mono label** (500, uppercase, letter-spacing 0.08–0.12em): kickers such as WHAT WE BELIEVE and BUILT WITHIN.

### Named Rules
**The One Face Rule.** Mona Sans sets everything except product names and mono labels; change width and weight before reaching for another face.

## Layout

Every page is exactly one screen tall (`100svh`), padded by the bar's height plus `m` at the top and `m` elsewhere,
its content in one column centred vertically. A "block" makes its giant lines set its width and the text under them take
exactly that width, so a page reads as one piece of type. Product pages split 0.8 : 1.2: words on the left, the demo
screen on the right (16 : 10), its controls above it, outside the screen. Who we are: heading, a lead with its button
beside it, the two founders in one row split by a hairline, a programme strip under a rule. Talk to us: the sheet at the
foot of the screen with the plain stone above it, two columns (heading and say; the form), the footer on the sheet.

The pager locks only on a mouse, trackpad or keyboard and only if every page fits. On any touch screen, on phones under
760px wide and in very short windows the page scrolls freely under the finger, with no snapping, and pages may grow taller
than the screen. On a phone the demos are laid out again rather than shrunk: North Star's plane stacks the problems over
the customer and the idea under its problem, the package two by two; Orrery's chat stands over what Orrery knows. A thin column of marks at the right shows the page (in ink while the paper sheet of the last screen is under them); the bar's small mark
appears once the first page is left. While the first page is up, a hint stands left of the marks: "scroll" in mono, on its side, over a hairline a short stroke keeps running down; it goes with the first page.

## Elevation & Depth

Flat. Depth comes from the stone behind (the obsidian field) and from text shadows (`0 0 14px #000, 0 0 4px #000`)
that keep words readable over it. The only real shadows belong to the demo screen (a 1px edge and a deep drop
shadow, `0 40px 120px rgba(0,0,0,0.85)`) and the cards inside it.

### Named Rules
**The No Backing Box Rule.** Never put a dark box behind a paragraph on the stone; use the text shadow.

## Shapes

Square everywhere a person acts: buttons, topic pills, inputs (an underline only), the sheet. Roundness belongs to
things that are not controls of the page: the demo screens (20px, a 44px squircle where `corner-shape` is supported),
the cards inside them, the status dots and the portraits (circles), and the Orrery demo's switch (a pill, as the
product's own control).

## Components

### Buttons
- **Shape:** square corners (0).
- **Solid:** paper ground, black uppercase words, an SVG arrow after the words (never the "→" character). On hover the ground turns to the product's colour.
- **Line:** 2px paper outline on a faint dark ground; on hover it fills with paper and the words turn black.
- **Send:** black ground, paper words, on the sheet only.
- **No glow:** buttons never carry a text shadow or a glow.

### Bar and footer links
- **Style:** small uppercase label type on no ground of its own. On hover the ground fills in from the left (320ms, `cubic-bezier(0.7, 0, 0.2, 1)`): paper for most links, the product's colour for North Star and Orrery, and the words turn black. The current page gets a short 2px rule under its link.

### Topic pills (form)
- **Style:** 2px black outline, black uppercase words; when chosen or hovered the ground fills from the left with the topic's colour (cyan, red, or black for the others, whose words then turn to sheet).

### Inputs / Fields
- **Style:** no box: words on the sheet over a 2px black underline, a small uppercase label above. The message field's placeholder is one sentence per topic that runs on into examples. Topics sit in one row: the three pills (North Star, Orrery, something else). Your data and a report are not offered on the page: a link from the privacy policy (`/?topic=privacy#talk`) or from the Impressum and the terms (`/?topic=report#talk`) opens the form on that one, shown at the right of the pills as a plain underlined word. The line under the message keeps its room for the topic that needs it (Orrery's waitlist box, a report's good-faith promise); only a report grows the sheet, upwards, by its one field (where the content is).
- **Error:** the note under the form turns deep red and says what to fix.

### Demo screen (signature)
- A neutral dark screen that tilts up into place when its page arrives, then plays its product's story once (North Star: problem, idea, plan, ask the agent; Orrery: the same question with context off, then on) and stops on the last step. Steps or a switch sit above it; the screen shows no product name.

### Founder row
- A 9u circle portrait in colour, the name in condensed 900 capitals, role with a round dot, the degree with TUM in bold, links as underlined words with a small arrow. Two founders sit side by side, divided by a hairline; on phones they stack.

## Do's and Don'ts

### Do:
- **Do** size everything in `--u` so each page fits its screen; check 1280×650, 1440×800 and 2560×1300 with the pager locked.
- **Do** tint the stone with a product's colour only while that product's page is on screen (`data-hue`), at 0.82.
- **Do** move between the home page and North Star's page as one strip: into North Star the home page slides out to the left as North Star slides in from the right (850ms), and back the other way; other pages change with a short fade (cross-document view transitions; a browser without them just changes page).
- **Do** keep the motion where it tells something: the product pages and why open with their reveal; who we are and talk to us have none.
- **Do** let animations always play; this site never gates motion on `prefers-reduced-motion`.
- **Do** take shared faces, colours and the backdrop from the kit (`/kit/<tag>/`), never from a third-party host.
- **Do** use made-up company names inside demos.

### Don't:
- **Don't** put boxes or panels behind text on the stone.
- **Don't** use rounded or glowing buttons, or the "→" character.
- **Don't** colour a demo screen with its product's colour, or write the product's name inside it.
- **Don't** loop a demo or rotate stills; play once, stay on the last step.
- **Don't** show an email address on the page, or a "© ATEM" line.
- **Don't** use a third party's logo (UnternehmerTUM, TUM) without written permission.
