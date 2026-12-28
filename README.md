# Cantore

**A practice app that helps singers get from learning a song to being ready to audition with it.**

Cantore gives practice something to work toward. Singers of opera, art song and musical theatre can study the words, mark up the score, log each session and track every section of a piece until it is solid. When a piece is ready, they mark it **Ready**.

The Audition tab builds on that work. It takes what an audition asks for, suggests the strongest package from the singer's own songs, favors the ones that are ready, and shows which gaps to work on next.

**[Open the app](https://fpikefried.github.io/cantore/)** (no sign-up needed)

![Audition tab, showing a suggested package of five songs and a missing French piece](docs/screenshots/audition.png)

## Contents
- [The problem](#the-problem)
- [From learning to ready](#from-learning-to-ready)
- [A two-minute tour](#a-two-minute-tour)
- [What I built](#what-i-built)
- [How the audition matcher works](#how-the-audition-matcher-works)
- [From prototype to web app](#from-prototype-to-web-app)
- [Product decisions and trade-offs](#product-decisions-and-trade-offs)
- [How it is built](#how-it-is-built)
- [Privacy](#privacy)
- [Testing](#testing)
- [Known limits and next steps](#known-limits-and-next-steps)
- [Run it yourself](#run-it-yourself)

## The problem
A singer preparing a piece works with many separate things: the score, the text and its pronunciation, a translation, notes for each section, recordings, and a sense of how their voice is coping. Auditions add another puzzle. A call might ask for five contrasting pieces in three languages, including one Baroque and one French, and the singer has to work out which songs fit and what they still need to learn.

It is also hard to see progress. Practice can feel like repetition when it isn't clear which parts have improved, which still need work, or whether a piece is ready to perform.

Cantore connects these. It answers three questions: **How is this piece coming along? Is it ready? Does it get me closer to the audition I want?**

## From learning to ready

```mermaid
flowchart LR
  A[Practice<br/>study, mark up, record] --> B[Track progress<br/>sections and voice ratings]
  B --> C[Mark the piece Ready]
  C --> D[Match it to an audition]
  D --> E[See the gaps]
  E --> F[Learn something new]
  F --> A
```

1. **Practice.** A new piece starts as **Learning**. The singer studies the words, marks up the score and logs sessions in the diary.
2. **See progress.** Each section moves from **To work on** to **Getting there** to **Solid**, and the song shows a count such as "3 of 4 solid". Voice ratings show how singing has felt over time, and the first and latest recordings can be played one after the other.
3. **Decide it's ready.** The singer changes the piece from **Learning** to **Ready**. This is their decision, not an automatic score, because being ready to perform is a judgment for the singer and their teacher.
4. **Match it to an audition.** Ready pieces are favored in the suggested package, and so are pieces that have recently felt comfortable to sing. Unticking **Include pieces I'm still learning** shows what the singer could bring today.
5. **Work on the gaps.** If something is missing, such as a French piece, Cantore says so and suggests songs that would fill the gap. Adding one puts it in the library as **Learning**, and the cycle starts again.

## A two-minute tour
The app opens with six demo songs and a few sample diary sessions, so there is something to try straight away.

1. **Audition:** the demo songs meet every default requirement except one, a French piece. Look at **Gaps to close**, then scroll to the suggestions that would fill the gap.
2. **My music:** open **Section notes** on a song and press a progress level to change it.
3. **Score:** draw on the blank staff paper, or open a PDF from your device. Try full screen and undo.
4. **Study:** "Widmung" comes with its German text and a translation. Turn on **Practice from memory**, try to recall the German, then press **Show original**.
5. **Diary:** see how voice ratings change over time, then log a session of your own.
6. **See what Ready does:** in **My music**, edit a song and change its status to **Ready**. Then, in **Audition**, untick **Include pieces I'm still learning**. Only the ready song is left, along with the gaps still to close.

**Start over**, at the bottom of the page, resets everything.

## What I built

### Diary: how practice is going over time
- Log a session with the piece, date, minutes sung and notes.
- Rate how your voice feels, from 1 (strained) to 5 (easy and resonant).
- On a computer, record a take in the browser or attach an audio file. On a phone or tablet, add a voice memo.
- See the last 10 ratings as a chart, with past sessions below.

![Diary tab, showing the session form, a chart of voice ratings and past sessions](docs/screenshots/diary.png)

### My music: progress on every song
- Keep each song's composer, work, language, era, genre, length, top note, tempo and mood.
- Mark each song **Learning** or **Ready**. The label shows in the library and in audition packages.
- Break a song into sections with key notes, a score page number and a progress level: To work on, Getting there or Solid. Each song shows how many of its sections are solid.
- Compare your first and latest recordings of a song to hear your progress.
- Go straight from a song to its Study or Score page.

![My music tab, showing a song with its sections and progress levels](docs/screenshots/my-music.png)

### Study: the words
- Keep the original text, IPA pronunciation, translation and notes side by side. Everything saves as you type.
- **Practice from memory** shows only the translation. The singer recalls the words in the song's own language, then reveals the original to check. It ties the words to their meaning, not just their sound.

<img src="docs/screenshots/study-phone.png" alt="Study tab on a phone, showing a translation, the singer's attempt and the original German" width="300">

### Score: the music
- Open a PDF score, or use blank staff paper to try the tools.
- Mark it up with a pen in four colors, a highlighter and an eraser, using a mouse, finger or stylus.
- Undo and redo with buttons, or Cmd/Ctrl+Z and Cmd/Ctrl+Shift+Z.
- Turn pages with buttons or the left and right arrow keys.
- See a whole page at once, in the window or full screen, with your section notes alongside.
- Jump from a section to its page in the score.

![Score tab in full screen, with section notes beside a marked-up page](docs/screenshots/score.png)

### Audition: what you're working toward
- Enter what the audition asks for: number of pieces, languages, longest piece, and any required genre, language or era.
- Get a suggested package from your own songs, with each one labeled Ready or Learning, and a plain list of any gaps.
- Include songs you're still learning to plan ahead, or leave them out to see what you could bring today.
- Check how strongly your songs contrast, with the reasons.
- See up to four new pieces to consider, chosen from a built-in list of 42 for your voice type and range, each with the reason it was suggested.

## How the audition matcher works
The matcher uses clear rules rather than AI, so its choices can be explained.

1. **Filter.** Songs over the time limit are left out, as are songs still being learned if the singer chooses.
2. **Compare.** It tries combinations of the remaining songs and scores each one.
3. **Choose.** The highest score becomes the suggested package.

| What earns points | Points |
|---|---|
| Includes the required language | 50 |
| Includes the required genre | 45 |
| Includes the required era | 40 |
| Each different language, up to the number asked for | 20 |
| Each song marked Ready | 8 |
| Each different era or genre | 4 |
| Each different tempo | 3 |
| Each different mood or composer | 2 |
| Each song's recent voice rating (average of its last three sessions) | 1 to 5 |

The audition's requirements count most, then variety, then how ready and comfortable the singer is. To stay fast with a large library, it stops after 60,000 combinations, so with many songs the result is a strong package but not always the best possible one.

**Contrast check** compares language, era, tempo, mood and genre. Three or more differences is a strong contrast, two is some contrast, and fewer is very similar.

The rules are in [`js/audition-rules.js`](js/audition-rules.js).

### Where the song suggestions come from
New repertoire is suggested from a fixed list of 42 songs built into the app: 14 for soprano, 11 for mezzo-soprano, 9 for tenor and 8 for baritone. Claude wrote the list for the prototype from its general knowledge of the repertoire. It does not come from a database, publisher or website, and no singer or teacher has verified it.

The app chooses from the list using the singer's voice type, the audition's requirements and the songs they already sing. It leaves out songs over the time limit, ranks the rest by how well they fill the gaps, and shows up to four with reasons.

**What the list can't do yet**
- Only seven songs have a top note recorded, and the app can only check range for those. Singers should confirm the range and key of any suggestion themselves.
- The songs are in Italian, French, German and English, so the list can't fill a gap in another language.
- It covers opera arias, art songs and musical theatre, but not oratorio, traditional songs, or jazz and pop.

**What a full product would need:** a larger catalogue with verified ranges and keys, reviewed by voice teachers, and permission to use any outside data.

The list is in [`js/catalog.js`](js/catalog.js).

## From prototype to web app
I'm a product manager, not a developer. I started with a working prototype in a single file, [`Cantore.html`](Cantore.html), whose account saving only worked inside Claude. I then used it as the specification for a standalone web app, built with Claude Code. I set the requirements, scope and priorities, and I review and merge each step.

**What changed in step 1:**
- **Works anywhere.** The app no longer depends on Claude to run.
- **Readable project.** One dense file became small, named files, with one for each tab.
- **Fixed "Start over".** It used to show one song in the wrong genre and lose every demo song's tempo and mood until the page was reloaded. It also left recordings behind.
- **Safer markups.** Opening a different PDF used to erase markups without asking. Now it asks first.
- **Clearer failures.** The app now says so if a change or recording can't be saved.
- **Sturdier score viewer.** The PDF reader is part of the project instead of being loaded from another website.

## Product decisions and trade-offs

| Decision | Why | What it costs |
|---|---|---|
| The singer decides when a piece is Ready | Readiness is a judgment, not a formula | Solid sections and good ratings don't change the status automatically |
| No accounts | Anyone can try the app at once, with no personal data to protect on a server | Data doesn't move between devices |
| Data stays in the browser | Private, free to run and simple | Clearing browser data erases it |
| PDFs are not saved | Avoids storing copyrighted sheet music | Scores are reopened each visit, though markups are kept |
| Rules instead of AI for matching | Results are predictable and can be explained | Less flexible, with a fixed list of suggestions |
| Phones add a voice memo instead of recording in the app | In-browser recording was unreliable on phones, and singers already have a voice memo app | An extra step on phones |
| No framework or build step | What is in GitHub is exactly what runs | May need revisiting if the app grows a lot |

The original plan included email sign-in and a cloud database. I cut both to keep the first version simple. [DECISIONS.md](DECISIONS.md) has the running record.

## How it is built
Plain HTML, CSS and JavaScript, hosted free on GitHub Pages.

| Where | What |
|---|---|
| `index.html`, `css/style.css` | The page and its styles, including dark mode |
| `js/main.js` | Starts the app and connects the tabs |
| `js/tabs/` | One file for each tab |
| `js/audition-rules.js` | Audition packages, gaps, contrast and suggestions |
| `js/state.js` | Saves and loads the singer's data |
| `js/recordings.js` | Saves and loads audio |
| `js/pdf-files.js` | Opens PDFs |
| `js/sections.js` | The section list shared by My music and Score |
| `js/demo-songs.js`, `js/catalog.js` | Demo songs and the built-in repertoire list |
| `js/choices.js`, `js/helpers.js` | Menu options and small shared functions |
| `vendor/pdfjs/` | Mozilla's PDF.js, used under the Apache 2.0 license |
| `Cantore.html` | The original prototype, unchanged |

**Where data is kept:** songs, notes, markups and sessions are in the browser's `localStorage`. Recordings are larger, so they are in `IndexedDB`. An open PDF is only held in memory. Markups are stored relative to the page width, so they line up at any screen size.

## Privacy
- Songs, notes, markups and recordings stay in the visitor's own browser.
- PDFs are opened on the device and never uploaded.
- There are no accounts, analytics or advertising, and no secret keys in the code.
- The only outside request the app makes is to Google Fonts, for its typefaces.

## Testing
Step 1 was checked with an automated browser run in Chromium at desktop and phone sizes. It covered recording and playback, saving after a reload, every markup tool, undo and redo by keyboard, full screen, reopening and replacing PDFs, "Start over" and page layout. The Audition tab's text was also compared with the prototype's and matched.

Safari, Firefox, Edge and physical phones and tablets have not been fully tested yet.

## Known limits and next steps
**Limits today**
- Audition requirements are not saved. They go back to the defaults when the page is reloaded, and an audition can't have a name or date.
- Data stays on one device. Safari may also clear it after about a week without a visit.
- Songs and diary sessions can't be deleted one at a time yet.
- Top notes, timings and practice notes are starting points to check with a teacher or score. The voice diary is not medical advice.

**Planned**
1. An empty library for new visitors, with a button to load the demo songs, and a way to delete songs and sessions.
2. A wider desktop layout with a larger score.
3. A larger song list with verified ranges and keys, reviewed by voice teachers.
4. Final checks across browsers, phones and tablets.

## Run it yourself
Download the project, open a terminal in its folder and run:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` directly won't work, because browsers block JavaScript modules in loose files.
