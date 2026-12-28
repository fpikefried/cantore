// Audition tab: the page layout. The rules behind it are in audition-rules.js.
import { $, esc, options, field } from '../helpers.js';
import { LANGUAGES, ERAS, GENRES, VOICE_TYPES, VOICE_TOP_NOTES, genreName } from '../choices.js';
import { CATALOG } from '../catalog.js';
import { data, findPiece, addPiece, save, render } from '../state.js';
import { bestPackage, findGaps, differences, suggestions, recentRating } from '../audition-rules.js';

// What the audition asks for. An empty value means "any".
let needs = { count: 5, languages: 3, maxMins: 6, genre: '', language: 'French', era: 'Baroque', includeLearning: true };
let suggestGenre = '';
let compareWith = null;

const ANY = ['', 'Any'];

const needsForm = () => `<form class="card" id="needs-form">
  <div class="grid">
    ${field('Number of pieces', `<input id="need-count" type="number" min="1" max="8" value="${needs.count}">`)}
    ${field('Different languages, at least', `<input id="need-languages" type="number" min="1" max="5" value="${needs.languages}">`)}
    ${field('Longest piece (minutes)', `<input id="need-mins" type="number" min="1" max="15" step="0.5" value="${needs.maxMins}">`)}
    ${field('Must include genre', `<select id="need-genre">${options([ANY, ...GENRES], needs.genre)}</select>`)}
    ${field('Must include language', `<select id="need-language">${options([ANY, ...LANGUAGES], needs.language)}</select>`)}
    ${field('Must include era', `<select id="need-era">${options([ANY, ...ERAS], needs.era)}</select>`)}
  </div>
  <label class="gap-top"><input type="checkbox" id="need-learning"${needs.includeLearning ? ' checked' : ''}> Include pieces I'm still learning</label>
</form>`;

const packageCard = (p, i) => `<div class="card">
  <div class="row"><h3>${i + 1}. ${esc(p.title)}</h3><span class="pill ${p.status === 'Ready' ? 'ready' : 'prog'}">${esc(p.status)}</span></div>
  <div class="m">${esc(p.composer)} · ${esc(genreName(p.kind))} · ${esc(p.lang)} · ${+p.mins} min · recent voice rating ${recentRating(p.id).toFixed(1)}</div>
</div>`;

const gapsCard = gaps =>
  `<div class="card">${
    gaps.length
      ? `<h3 class="prog">Gaps to close</h3>${gaps.map(gap => `<div>${esc(gap)}</div>`).join('')}`
      : '<h3 class="ready">All requirements met</h3>'
  }</div>`;

function contrastRow({ piece, reasons }) {
  const [label, style] =
    reasons.length > 2 ? ['Strong contrast', 'ready'] : reasons.length < 2 ? ['Very similar', 'prog'] : ['Some contrast', ''];
  return `<div class="sec">
    <div class="row"><strong>${esc(piece.title)}</strong><span class="pill ${style}">${label}</span></div>
    <div class="m">${reasons.length ? 'Differs in ' + esc(reasons.join(', ')) : 'Same language, era and genre'}</div>
  </div>`;
}

function contrastCheck() {
  if (data.pieces.length < 2) return '';
  const base = findPiece(compareWith) || data.pieces[0];
  const rows = data.pieces
    .filter(p => p !== base)
    .map(piece => ({ piece, reasons: differences(base, piece) }))
    .sort((a, b) => b.reasons.length - a.reasons.length);
  const missing = data.pieces.some(p => !p.tempo || !p.mood);
  return `<h2>Contrast check</h2>
  ${field(
    'Compare my pieces with',
    `<select id="compare-with">${options(
      data.pieces.map(p => [p.id, p.title]),
      base.id,
    )}</select>`,
  )}
  <div class="card gap-top">
    ${rows.map(contrastRow).join('')}
    ${missing ? '<p class="m">Some pieces have no tempo or mood yet. Add them in My music for a fuller comparison.</p>' : ''}
  </div>`;
}

const suggestionCard = ({ song, reasons }) => `<div class="card">
  <h3>${esc(song.title)}</h3>
  <div class="m">${esc(song.composer)}, ${esc(song.work)} · ${genreName(song.kind)} · ${song.lang} · ${song.mins} min</div>
  <div>${esc(reasons.join(' · ') || (suggestGenre ? `Broadens your ${genreName(suggestGenre).toLowerCase()} list` : 'Broadens your repertoire'))}</div>
  <p class="gap-top"><button data-learn="${esc(song.title)}">Add to my music</button></p>
</div>`;

export function view() {
  const chosen = bestPackage(needs);
  const gaps = findGaps(chosen, needs);
  return `<h2>What is the audition asking for?</h2>
  ${needsForm()}
  <h2>Suggested package</h2>
  ${chosen.map(packageCard).join('') || '<p>No pieces qualify. Raise the time limit or include pieces you are learning.</p>'}
  ${gapsCard(gaps.messages)}
  ${contrastCheck()}
  <h2>Pieces to consider learning</h2>
  <div class="grid file-status">
    ${field('Your voice type', `<select id="voice-type">${options(VOICE_TYPES, data.voice)}</select>`)}
    ${field('Suggest from genre', `<select id="suggest-genre">${options([['', 'All genres'], ...GENRES], suggestGenre)}</select>`)}
    ${field('Comfortable top note', `<select id="voice-top">${options(VOICE_TOP_NOTES, data.top)}</select>`)}
  </div>
  ${suggestions(needs, gaps, suggestGenre).map(suggestionCard).join('')}
  <p class="m">Suggestions come from a small built-in list and simple rules. Ask your teacher whether a piece suits your voice.</p>`;
}

function readNeeds() {
  needs = {
    count: Math.min(8, Math.max(1, Math.round(+$('need-count').value) || 1)),
    languages: +$('need-languages').value || 1,
    maxMins: +$('need-mins').value || 15,
    genre: $('need-genre').value,
    language: $('need-language').value,
    era: $('need-era').value,
    includeLearning: $('need-learning').checked,
  };
}

export function onClick(button) {
  if (!button.dataset.learn) return;
  const { voice, ...song } = CATALOG.find(s => s.title === button.dataset.learn);
  addPiece({ ...song, status: 'Learning' });
  render();
}

export function onChange(input) {
  if (input.closest('#needs-form')) readNeeds();
  else if (input.id === 'suggest-genre') suggestGenre = input.value;
  else if (input.id === 'compare-with') compareWith = input.value;
  else if (input.id === 'voice-type' || input.id === 'voice-top') {
    data.voice = $('voice-type').value;
    data.top = $('voice-top').value;
    save();
  } else return;
  render();
}
