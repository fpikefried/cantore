// My music tab: the song library, and the form for adding or editing a piece.
import { $, esc, options, field, confirmPress } from '../helpers.js';
import { LANGUAGES, ERAS, TEMPOS, MOODS, GENRES, PIECE_TOP_NOTES, PROGRESS, genreName } from '../choices.js';
import { data, ui, findPiece, addPiece, save, render } from '../state.js';
import { sectionList, solidCount } from '../sections.js';

let openNotes = null; // piece whose section notes stay open after a redraw

const BLANK_PIECE = { lang: 'Italian', era: 'Classical', kind: 'Aria', status: 'Learning', mins: 4, sections: [] };
const NOT_SET = ['', 'Not set'];

const sectionFields = section => `<div class="section-fields sec">
  <label>Section name or bar numbers<input class="section-name" value="${esc(section.name)}"></label>
  <label>Page in your score (optional)<input class="section-page" type="number" min="1" value="${esc(section.pg || '')}"></label>
  <label>Key notes<textarea class="section-note" rows="2">${esc(section.note)}</textarea></label>
  <div class="row">
    <label>Progress<select class="section-progress">${options(
      PROGRESS.map((name, i) => [i, name]),
      section.st,
    )}</select></label>
    <button type="button" data-remove-section="1">Remove section</button>
  </div>
</div>`;

function pieceForm() {
  const isNew = ui.editing === 'new';
  const p = isNew ? BLANK_PIECE : findPiece(ui.editing);
  return `<form class="card" id="piece-form">
    <h3>${isNew ? 'Add a piece' : 'Edit piece'}</h3>
    <div class="grid">
      ${field('Title', `<input id="piece-title" required value="${esc(p.title)}">`)}
      ${field('Composer', `<input id="piece-composer" required value="${esc(p.composer)}">`)}
      ${field('Opera or cycle', `<input id="piece-work" value="${esc(p.work)}">`)}
      ${field('Language', `<select id="piece-lang">${options(LANGUAGES, p.lang)}</select>`)}
      ${field('Era', `<select id="piece-era">${options(ERAS, p.era)}</select>`)}
      ${field('Genre', `<select id="piece-kind">${options(GENRES, p.kind)}</select>`)}
      ${field('Minutes', `<input id="piece-mins" type="number" step="0.5" min="0.5" value="${+p.mins}">`)}
      ${field('Top note', `<select id="piece-top">${options([NOT_SET, ...PIECE_TOP_NOTES], p.top)}</select>`)}
      ${field('Tempo', `<select id="piece-tempo">${options([NOT_SET, ...TEMPOS], p.tempo)}</select>`)}
      ${field('Mood', `<select id="piece-mood">${options([NOT_SET, ...MOODS], p.mood)}</select>`)}
      ${field('Status', `<select id="piece-status">${options(['Ready', 'Learning'], p.status)}</select>`)}
    </div>
    ${field('Notes (coaching, breath marks, diction)', `<textarea id="piece-notes" rows="3">${esc(p.notes)}</textarea>`)}
    <h3 class="gap-top">Sections</h3>
    <div class="m">Break the piece up and keep the key notes for each part.</div>
    <div id="section-rows">${p.sections.map(sectionFields).join('')}</div>
    <p><button type="button" data-add-section="1">Add a section</button></p>
    <div class="row left gap-top"><button class="go">Save piece</button><button type="button" data-edit="">Cancel</button></div>
  </form>`;
}

function progressTakes(sessions) {
  const takes = sessions.filter(s => s.audio).sort((a, b) => a.date.localeCompare(b.date));
  if (!takes.length) return '';
  const shown =
    takes.length > 1
      ? [
          ['First', takes[0]],
          ['Latest', takes.at(-1)],
        ]
      : [['Only take so far', takes[0]]];
  return `<details>
    <summary>Hear your progress (${takes.length} take${takes.length > 1 ? 's' : ''})</summary>
    ${shown.map(([label, s]) => `<div class="m">${label}, ${esc(s.date)}</div><audio controls data-take="${esc(s.id)}"></audio>`).join('')}
  </details>`;
}

function pieceCard(p) {
  const sessions = data.log.filter(s => s.piece === p.id);
  const id = esc(p.id);
  const details = [genreName(p.kind), p.lang, p.era, `${+p.mins} min`];
  if (p.top) details.push('top ' + p.top);
  return `<div class="card">
    <div class="row"><h3>${esc(p.title)}</h3><span class="pill ${p.status === 'Ready' ? 'ready' : 'prog'}">${esc(p.status)}</span></div>
    <div class="m">${esc([p.composer, p.work].filter(Boolean).join(', '))} · ${esc(details.join(' · '))}</div>
    ${p.notes ? `<div>${esc(p.notes)}</div>` : ''}
    ${p.sections.length ? `<details${openNotes === p.id ? ' open' : ''}><summary>Section notes (${solidCount(p)})</summary>${sectionList(p)}</details>` : ''}
    <div class="row">
      <span class="m">${sessions.length} session${sessions.length === 1 ? '' : 's'} logged</span>
      <span><button data-study="${id}">Study</button> <button data-score="${id}">Score</button> <button data-edit="${id}">Edit</button></span>
    </div>
    ${progressTakes(sessions)}
  </div>`;
}

export const view = () => `<h2>Your music</h2>
  ${ui.editing ? pieceForm() : '<p><button class="go" data-edit="new">Add a piece</button></p>'}
  ${data.pieces.map(pieceCard).join('')}`;

const readSections = () =>
  [...document.querySelectorAll('.section-fields')]
    .map(row => ({
      name: row.querySelector('.section-name').value.trim(),
      note: row.querySelector('.section-note').value.trim(),
      pg: +row.querySelector('.section-page').value || 0,
      st: +row.querySelector('.section-progress').value,
    }))
    .filter(section => section.name || section.note);

function savePiece() {
  const details = {
    title: $('piece-title').value.trim(),
    composer: $('piece-composer').value.trim(),
    work: $('piece-work').value.trim(),
    lang: $('piece-lang').value,
    era: $('piece-era').value,
    kind: $('piece-kind').value,
    mins: +$('piece-mins').value || 4,
    top: $('piece-top').value,
    tempo: $('piece-tempo').value,
    mood: $('piece-mood').value,
    status: $('piece-status').value,
    notes: $('piece-notes').value.trim(),
    sections: readSections(),
  };
  if (ui.editing === 'new') addPiece(details);
  else Object.assign(findPiece(ui.editing), details);
  ui.editing = null;
  save();
}

export function onClick(button) {
  const { addSection, removeSection, progress, piece } = button.dataset;
  if (addSection) $('section-rows').insertAdjacentHTML('beforeend', sectionFields({ st: 0 }));
  else if (removeSection) {
    if (confirmPress(button, 'Press again to remove')) button.closest('.section-fields').remove();
  } else if (progress !== undefined) {
    // main.js has already changed the level; keep the summary line in step
    openNotes = piece;
    button.closest('details').querySelector('summary').textContent = `Section notes (${solidCount(findPiece(piece))})`;
  }
}

export function onSubmit(form) {
  if (form.id !== 'piece-form') return;
  savePiece();
  render();
}

// Changing tabs keeps what was typed, as long as the form is complete.
export function onLeave() {
  if ($('piece-form')?.checkValidity()) savePiece();
}
