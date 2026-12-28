// Study tab: text, IPA, translation and notes, plus practice from memory.
import { $, esc, options, field } from '../helpers.js';
import { data, selectedPiece, save, render } from '../state.js';

let fromMemory = false;

export const piecePicker = piece =>
  field(
    'Piece',
    `<select id="piece-picker">${options(
      data.pieces.map(p => [p.id, p.title]),
      piece.id,
    )}</select>`,
  );

const area = (key, label, text) =>
  field(label, `<textarea data-study-field="${key}" rows="${Math.max(4, text.split('\n').length + 1)}">${esc(text)}</textarea>`);

const studyFields = ({ text, ipa, tr, note }) => `<div class="card gap-top">
  ${area('text', 'Original text', text)}
  ${area('ipa', 'IPA', ipa)}
  ${area('tr', 'Translation', tr)}
  ${area('note', 'Notes', note)}
</div>`;

// Shows only the translation. The singer recalls the original words, then checks them.
function memoryPractice({ lang, study }) {
  if (!study.tr.trim()) {
    const reason =
      lang === 'English'
        ? 'This song is in English, so there is no translation to work from.'
        : 'Add a translation first. Turn off practice from memory to type it in.';
    return `<div class="card gap-top">${reason}</div>`;
  }
  return `<div class="card gap-top">
    <h3>Translation</h3>
    <p class="pre memory">${esc(study.tr)}</p>
    <div class="grid wide">
      ${field(`Your words in ${esc(lang)}`, '<textarea id="attempt" rows="6" spellcheck="false" autocapitalize="off" autocorrect="off" autocomplete="off" placeholder="Type them, or sing them from memory"></textarea>')}
      <div id="original" hidden><div class="m">Original text</div><p class="pre memory">${esc(study.text) || 'No original text yet'}</p></div>
    </div>
    <p class="gap-top"><button class="go" data-reveal="1">Show original</button></p>
  </div>`;
}

export function view() {
  const piece = selectedPiece();
  if (!piece) return '<p>Add a piece in My music first.</p>';
  return `<h2>Study a piece</h2>
  ${piecePicker(piece)}
  <label class="gap-top"><input type="checkbox" id="from-memory"${fromMemory ? ' checked' : ''}> Practice from memory (translate it back into the song's language)</label>
  ${fromMemory ? memoryPractice(piece) : studyFields(piece.study)}`;
}

export function onClick(button) {
  if (!button.dataset.reveal) return;
  const original = $('original');
  original.hidden = !original.hidden;
  button.textContent = original.hidden ? 'Show original' : 'Hide original';
}

export function onChange(input) {
  if (input.id !== 'from-memory') return;
  fromMemory = input.checked;
  render();
}

export function onInput(input) {
  const key = input.dataset.studyField;
  if (!key) return;
  selectedPiece().study[key] = input.value;
  save();
}
