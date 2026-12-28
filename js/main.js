// Starts the app, draws the current tab and passes clicks and typing to it.
import { $ } from './helpers.js';
import { PROGRESS } from './choices.js';
import { ui, findPiece, save, startOver, setRenderer, render } from './state.js';
import { getTake, deleteAllTakes } from './recordings.js';
import { closeAllPdfs } from './pdf-files.js';
import * as diary from './tabs/diary.js';
import * as library from './tabs/library.js';
import * as study from './tabs/study.js';
import * as score from './tabs/score.js';
import * as audition from './tabs/audition.js';

// Each tab has a view(), and may have onClick, onChange, onInput, onSubmit, onLeave and afterRender.
const TABS = { Diary: diary, 'My music': library, Study: study, Score: score, Audition: audition };
const currentTab = () => TABS[ui.tab];

setRenderer(() => {
  $('nav').innerHTML = Object.keys(TABS)
    .map(name => `<button role="tab" aria-selected="${name === ui.tab}" data-tab="${name}">${name}</button>`)
    .join('');
  $('view').innerHTML = currentTab().view();
  currentTab().afterRender?.();
  loadTakes();
});

function loadTakes() {
  document.querySelectorAll('audio[data-take]').forEach(async player => {
    const blob = await getTake(player.dataset.take);
    if (blob) player.src = URL.createObjectURL(blob);
  });
}

document.addEventListener('takes-shown', loadTakes);

function goTo(tab, { selected = ui.selected, editing = null } = {}) {
  currentTab().onLeave?.();
  Object.assign(ui, { tab, selected, editing });
  render();
}

function changeProgress(button) {
  const { piece, progress } = button.dataset;
  const section = findPiece(piece).sections[progress];
  section.st = (section.st + 1) % PROGRESS.length;
  save();
  button.textContent = PROGRESS[section.st];
  button.className = 'st' + section.st;
}

let resetArmed = false;
async function reset(button) {
  if (!resetArmed) {
    resetArmed = true;
    button.textContent = 'Press again to erase all your changes';
    return;
  }
  resetArmed = false;
  button.textContent = 'Start over';
  await diary.stopRecording();
  await deleteAllTakes();
  closeAllPdfs();
  score.forgetScores();
  startOver();
  render();
}

document.addEventListener('click', e => {
  const button = e.target.closest('button');
  if (!button) return;
  const { tab, edit, study: studyId, score: scoreId, progress } = button.dataset;
  if (button.id === 'reset') return reset(button);
  if (tab) return goTo(tab);
  if (studyId || scoreId) {
    goTo(studyId ? 'Study' : 'Score', { selected: studyId || scoreId });
    return scrollTo(0, 0);
  }
  if (edit !== undefined) {
    // Moving within My music must not trigger onLeave: Cancel should not save the form.
    if (ui.tab === 'My music') {
      ui.editing = edit || null;
      render();
    } else goTo('My music', { editing: edit });
    return scrollTo(0, 0);
  }
  if (progress !== undefined) changeProgress(button);
  currentTab().onClick?.(button);
});

document.addEventListener('change', e => {
  if (e.target.id === 'piece-picker') {
    ui.selected = e.target.value;
    score.resetPage();
    return render();
  }
  currentTab().onChange?.(e.target);
});

document.addEventListener('input', e => currentTab().onInput?.(e.target));

document.addEventListener('submit', e => {
  e.preventDefault();
  currentTab().onSubmit?.(e.target);
});

render();
