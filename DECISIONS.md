# Decisions

What we chose and why, newest step last.

## Direction
- **No accounts or sign-in.** Visitors can use the app straight away, and there is no server, database or secret key to manage. This replaces the original plan to use Supabase.
- **Data stays in one browser on one device.** Songs, notes, markups, diary and recordings are saved there. They do not appear on other devices, and clearing the browser's data removes them. Safari can also clear them after about a week without a visit.
- **PDFs are not saved.** The user opens their score again on each visit. This also avoids storing copyrighted sheet music.
- **Markups are saved.** They come back when a PDF with the same file name is opened. Opening a file with a different name asks before erasing them.

## Step 1: split the prototype
- **Plain HTML, CSS and JavaScript, with no framework or build step.** It is close to the prototype, easy to read, and what is in GitHub is exactly what runs.
- **GitHub Pages for hosting.** Free for a public repository, with no extra account.
- **PDF.js is included in the project** (`vendor/pdfjs`) instead of loaded from another website, so the score viewer does not depend on a third party.
- **"Start over" fixed.** Demo songs are now complete from the start, so "First Real Love" is always musical theatre and tempo and mood are kept. It also deletes recordings.
- **`Cantore.html` is kept unchanged** as the reference for features and wording.

## GitHub rules
- Only the owner merges pull requests.
- Claude never deletes repositories or changes account settings, and only uses this repository.

## After step 1
- **Voice chart label fixed.** The "5" above the tallest bar was cut off in the prototype.
- **README written for employers,** with screenshots that use sample data.
- **Phone recording made sturdier.** Takes are stored as plain bytes, because iPhones can fail to play stored audio files. Each device records in its own default format and quality, and problems are explained in plain words.
- **Arrow keys turn score pages.** Left and right work in the window and in full screen, even just after choosing an ink color. Up and down still change a selected menu.
- **Practice from memory now works from the translation.** The singer sees the meaning and recalls the original words, then checks. The usual fields come back when the box is unticked. This replaces showing first letters. Attempts are not marked or saved.
- **Recording in the app is for computers only.** It was unreliable on phones, so phones and tablets add a voice memo instead.
- **New visitors see demo content first.** Six songs, one with text and a translation, and sample diary sessions show what the app does straight away. This matters more than starting empty while the app is being shown to employers.
- **Sample sessions are labeled and can be removed together,** so they are never mistaken for real practice.
- **"Widmung" is the song with text** because the poem is out of copyright. The translation was written for this project.
