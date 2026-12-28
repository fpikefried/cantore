# cantore
Cantore brings a singer's repertoire into one place, from opera and art song to musical theatre. Study text, IPA and translations, mark up scores, log how your voice feels and record your practice. When an audition comes up, Cantore suggests which pieces to bring, shows how they contrast and points out what's missing.

## How it works
Cantore is plain HTML, CSS and JavaScript, with no build step. Everything a user enters stays in their own browser. PDFs are opened on the device and never uploaded or saved.

| Where | What |
|---|---|
| `index.html`, `css/` | The page and its styles |
| `js/main.js` | Starts the app and connects the tabs |
| `js/tabs/` | One file for each tab |
| `js/state.js`, `js/recordings.js` | Saved data and audio |
| `js/audition-rules.js` | How audition packages and suggestions are chosen |
| `vendor/pdfjs/` | Mozilla's PDF.js (Apache 2.0 licence) |
| `Cantore.html` | The original single-file prototype |

See [DECISIONS.md](DECISIONS.md) for what was chosen and why.

To run it on a computer, serve the folder and open http://localhost:8000:

```bash
python3 -m http.server 8000
```
