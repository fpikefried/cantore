// The user's saved data, and what is on screen right now.
import { $ } from './helpers.js';
import { demoSongs, demoSessions } from './demo-songs.js';

const STORAGE_KEY = 'cantore';

const freshData = () => ({
  voice: 'S', // voice type used for suggestions
  top: 'B5', // comfortable top note
  pieces: demoSongs(),
  log: demoSessions(), // diary sessions
});

function load() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || freshData();
  } catch {
    return freshData();
  }
}

// Saved in this browser.
export const data = load();

// Not saved: resets when the page is reloaded.
export const ui = {
  tab: 'Diary',
  editing: null, // id of the piece being edited, or 'new'
  selected: null, // piece shown in Study and Score
};

export function save() {
  let warning = '';
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    warning = 'Your latest changes could not be saved. This browser may be out of space or in private mode.';
  }
  $('save-warning').textContent = warning;
}

export function startOver() {
  Object.assign(data, freshData());
  Object.assign(ui, { editing: null, selected: null });
  save();
}

export const findPiece = id => data.pieces.find(p => p.id === id);

// The piece shown in Study and Score, falling back to the first one.
export function selectedPiece() {
  if (!findPiece(ui.selected)) ui.selected = data.pieces[0]?.id;
  return findPiece(ui.selected);
}

export function addPiece(details) {
  data.pieces.push({
    id: 'p' + Date.now(),
    notes: '',
    tempo: '',
    mood: '',
    sections: [],
    study: { text: '', ipa: '', tr: '', note: '' },
    ink: {},
    ...details,
  });
  save();
}

// main.js supplies the function that redraws the page; the tabs call render().
let draw = () => {};
export const setRenderer = fn => (draw = fn);
export const render = () => draw();
