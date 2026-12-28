// Score tab: shows a PDF (or blank staff paper) with pen, highlighter and eraser on top.
// Markups are saved per page. The PDF itself is not saved.
import { $, esc, options, field, confirmPress } from '../helpers.js';
import { ui, findPiece, selectedPiece, save, render } from '../state.js';
import { sectionList, solidCount } from '../sections.js';
import { readPdf, getPdf, keepPdfOpen, closePdf } from '../pdf-files.js';
import { piecePicker } from './study.js';

const PAGE_WIDTH = 1200; // pixels each page is drawn at; the browser scales it to fit
const HIGHLIGHT = '#f5b800';
const INKS = [
  ['#c0262d', 'Red'],
  ['#1d4ed8', 'Blue'],
  ['#111111', 'Black'],
  ['#15803d', 'Green'],
];

let page = 1;
let tool = 'pen'; // 'pen', 'hi' (highlighter), 'erase' or '' (put down)
let color = INKS[0][0];
let fullScreen = false;
let showNotes = true;
let pageReady = false; // true once a page is on screen and can be marked
let stroke = null; // the line being drawn, or the eraser while it is down
let inkBefore; // the page's markups before the current stroke, for undo
let history = {}; // undo and redo steps for each piece and page
let replacement = null; // a different PDF waiting for the user to confirm it

// ---- What the tab looks like

const toolButton = (name, label) => `<button data-tool="${name}" aria-pressed="${tool === name}">${label}</button>`;

const hasMarkups = piece => Object.values(piece.ink).some(strokes => strokes.length);

function fileStatus(piece) {
  if (replacement?.pieceId === piece.id) {
    return `<div class="card">
      <p>“${esc(replacement.name)}” has a different name from “${esc(piece.score)}”. Using it will erase your markups for this piece.</p>
      <div class="row left"><button data-replace="yes">Use it and erase markups</button><button data-replace="no">Cancel</button></div>
    </div>`;
  }
  if (!piece.score) return '';
  return `<div class="row file-status">
    <span class="m">${getPdf(piece.id) ? 'Open' : 'Last opened'}: ${esc(piece.score)}</span>
    <button data-remove-pdf="1">Remove sheet music</button>
  </div>`;
}

const notesPanel = piece => `<aside class="card">
  ${piece.notes ? `<p>${esc(piece.notes)}</p>` : ''}
  ${
    piece.sections.length
      ? `<h3>What to work on</h3>
        <div class="m"><span id="solid-count">${solidCount(piece)}</span>. Tap a level to change it.</div>
        ${sectionList(piece, { pageLinks: true })}`
      : `<div class="m">No sections yet. Add them in My music and they will show here.</div>
        <button data-edit="${esc(piece.id)}">Add sections</button>`
  }
</aside>`;

export function view() {
  const piece = selectedPiece();
  if (!piece) return '<p>Add a piece in My music first.</p>';
  return `<h2>Score</h2>
  ${piecePicker(piece)}
  <p>${field('Open your sheet music (PDF)', '<input type="file" id="pdf-file" accept="application/pdf,.pdf">')}</p>
  <div class="m">Your PDF is not saved, so open it again each time. Your markups come back when you open a file with the same name.</div>
  <div id="pdf-message" class="prog" role="status"></div>
  ${fileStatus(piece)}
  <div id="work" class="${fullScreen ? 'full' : ''}${showNotes ? '' : ' nonotes'}">
    <div class="bar">
      ${toolButton('pen', 'Pen')}${toolButton('hi', 'Highlighter')}${toolButton('erase', 'Eraser')}
      <select id="ink-color" aria-label="Ink colour">${options(INKS, color)}</select>
      <button data-undo="1" title="Cmd or Ctrl + Z">Undo</button>
      <button data-redo="1" title="Cmd or Ctrl + Shift + Z">Redo</button>
      <button data-full-screen="1" class="go">${fullScreen ? 'Exit full screen' : 'Full screen'}</button>
      <button data-notes="1" aria-pressed="${showNotes}">Sections</button>
    </div>
    <div class="row pager">
      <button data-turn="-1" title="Left arrow key">Previous page</button>
      <span class="m" id="page-label" aria-live="polite"></span>
      <button data-turn="1" title="Right arrow key">Next page</button>
    </div>
    <div class="split">
      ${notesPanel(piece)}
      <div id="stage">
        <div id="sheet" hidden>
          <canvas id="page"></canvas>
          <canvas id="ink" tabindex="0" aria-label="Score markup" style="touch-action:${tool ? 'none' : 'auto'}"></canvas>
        </div>
      </div>
    </div>
    <div class="m">Tap the selected tool again to put it down, so you can scroll by dragging over the page.</div>
  </div>`;
}

export function afterRender() {
  stroke = null;
  if ($('sheet')) drawPage();
}

// ---- Drawing the page

function drawStaffPaper(canvas) {
  canvas.height = 1550;
  const g = canvas.getContext('2d');
  g.fillStyle = '#fff';
  g.fillRect(0, 0, canvas.width, canvas.height);
  g.strokeStyle = '#777';
  g.lineWidth = 1.5;
  for (let staff = 0; staff < 8; staff++) {
    for (let line = 0; line < 5; line++) {
      const y = 140 + staff * 175 + line * 16;
      g.beginPath();
      g.moveTo(70, y);
      g.lineTo(1130, y);
      g.stroke();
    }
  }
  g.fillStyle = '#555';
  g.font = '30px serif';
  g.fillText('Blank staff paper for trying the tools', 70, 80);
}

async function drawPdfPage(canvas, pdf, number) {
  const pdfPage = await pdf.getPage(number);
  const viewport = pdfPage.getViewport({ scale: PAGE_WIDTH / pdfPage.getViewport({ scale: 1 }).width });
  canvas.height = viewport.height;
  await pdfPage.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
}

let latestJob = 0; // lets a newer page turn cancel a slower, older one
async function drawPage() {
  const job = ++latestJob;
  const piece = selectedPiece();
  const pdf = getPdf(piece.id);
  const label = $('page-label');
  const canvas = $('page');
  pageReady = false;

  if (piece.score && !pdf) {
    $('sheet').hidden = true;
    label.textContent = `Open “${piece.score}” again to see it with your markups.`;
    return;
  }

  page = pdf ? Math.min(Math.max(1, page), pdf.numPages) : 1;
  const draft = document.createElement('canvas');
  draft.width = PAGE_WIDTH;
  try {
    if (pdf) await drawPdfPage(draft, pdf, page);
    else drawStaffPaper(draft);
  } catch {
    if (job === latestJob && label.isConnected) label.textContent = 'This page could not be shown.';
    return;
  }
  if (job !== latestJob || !canvas.isConnected) return;

  canvas.width = $('ink').width = draft.width;
  canvas.height = $('ink').height = draft.height;
  canvas.getContext('2d').drawImage(draft, 0, 0);
  $('sheet').hidden = false;
  label.textContent = pdf ? `Page ${page} of ${pdf.numPages}` : 'Practice page';
  pageReady = true;
  fitPage();
  drawInk();
}

// Sizes the sheet so a whole page is visible.
function fitPage() {
  const canvas = $('page');
  if (!pageReady || !canvas) return;
  const stage = $('stage');
  const height = Math.max(240, fullScreen ? stage.clientHeight : innerHeight - 130);
  $('sheet').style.width = Math.min(stage.clientWidth, (height * canvas.width) / canvas.height) + 'px';
}
addEventListener('resize', fitPage);

// ---- Markups. Each stroke is { t: tool, c: colour, pts: [[x, y], ...] },
// with x and y as fractions of the page width so they fit any screen size.

function pageInk() {
  const { ink } = selectedPiece();
  return (ink[page] ??= []);
}

function drawInk() {
  const canvas = $('ink');
  if (!canvas) return;
  const g = canvas.getContext('2d');
  const width = canvas.width;
  g.clearRect(0, 0, width, canvas.height);
  const strokes = stroke && stroke.t !== 'erase' ? [...pageInk(), stroke] : pageInk();
  for (const { t, c, pts } of strokes) {
    g.strokeStyle = c;
    g.globalAlpha = t === 'hi' ? 0.3 : 1;
    g.lineWidth = (t === 'hi' ? 0.028 : 0.004) * width;
    g.lineCap = g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(pts[0][0] * width, pts[0][1] * width);
    for (const [x, y] of pts.slice(1)) g.lineTo(x * width, y * width);
    if (pts.length < 2) g.lineTo(pts[0][0] * width + 0.1, pts[0][1] * width); // a single tap makes a dot
    g.stroke();
  }
  g.globalAlpha = 1;
}

function distanceToLine([px, py], [ax, ay], [bx, by]) {
  const dx = bx - ax;
  const dy = by - ay;
  const along = ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1);
  const t = Math.max(0, Math.min(1, along));
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}

// Removes every stroke the eraser touches.
function eraseAt(point) {
  const touches = ({ pts }) => pts.some((a, i) => distanceToLine(point, a, pts[i + 1] || a) < 0.02);
  selectedPiece().ink[page] = pageInk().filter(s => !touches(s));
  drawInk();
}

function pointFrom(event) {
  const box = $('ink').getBoundingClientRect();
  return [(event.clientX - box.left) / box.width, (event.clientY - box.top) / box.width].map(n => +n.toFixed(3));
}

document.addEventListener('pointerdown', e => {
  if (e.target.id !== 'ink' || !tool || !pageReady || !e.isPrimary || e.button !== 0) return;
  e.preventDefault();
  e.target.focus({ preventScroll: true });
  e.target.setPointerCapture(e.pointerId);
  inkBefore = JSON.stringify(pageInk());
  stroke = { t: tool, c: tool === 'hi' ? HIGHLIGHT : color, pts: [pointFrom(e)] };
  tool === 'erase' ? eraseAt(pointFrom(e)) : drawInk();
});

document.addEventListener('pointermove', e => {
  if (!stroke || !e.isPrimary) return;
  const point = pointFrom(e);
  if (stroke.t === 'erase') return eraseAt(point);
  const last = stroke.pts.at(-1);
  if (Math.hypot(point[0] - last[0], point[1] - last[1]) <= 0.003) return;
  stroke.pts.push(point);
  drawInk();
});

function finishStroke() {
  if (!stroke) return;
  if (stroke.t !== 'erase') pageInk().push(stroke);
  stroke = null;
  if (JSON.stringify(pageInk()) !== inkBefore) {
    const steps = pageHistory();
    steps.undo.push(inkBefore);
    if (steps.undo.length > 60) steps.undo.shift();
    steps.redo = [];
    save();
  }
  drawInk();
}
document.addEventListener('pointerup', finishStroke);
document.addEventListener('pointercancel', finishStroke);

const pageHistory = () => (history[`${ui.selected}:${page}`] ??= { undo: [], redo: [] });

// step('undo', 'redo') undoes; step('redo', 'undo') redoes.
function step(from, to) {
  const steps = pageHistory();
  if (!pageReady || stroke || !steps[from].length) return;
  steps[to].push(JSON.stringify(pageInk()));
  selectedPiece().ink[page] = JSON.parse(steps[from].pop());
  save();
  drawInk();
}

document.addEventListener('keydown', e => {
  if (ui.tab !== 'Score') return;
  if (e.key === 'Escape' && fullScreen) return setFullScreen(false);
  const typing = e.target.matches('textarea, input:not([type=file])');
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !typing) {
    e.preventDefault();
    e.shiftKey ? step('redo', 'undo') : step('undo', 'redo');
  }
  // Left and right arrows turn pages, except in menus and text boxes, which use the arrows themselves.
  const direction = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
  const modified = e.metaKey || e.ctrlKey || e.altKey || e.shiftKey;
  if (direction && !modified && !typing && !e.target.matches('select') && !stroke && getPdf(ui.selected)) {
    e.preventDefault();
    turnPage(direction);
  }
});

function turnPage(direction) {
  page += direction;
  drawPage();
}

// ---- Full screen. iPhones do not allow true full screen, so the page also fills the window itself.

function setFullScreen(on) {
  fullScreen = on;
  if (on) document.documentElement.requestFullscreen?.().catch(() => {});
  else if (document.fullscreenElement) document.exitFullscreen();
  render();
}

document.addEventListener('fullscreenchange', () => {
  if (document.fullscreenElement || !fullScreen) return;
  fullScreen = false;
  render();
});

// ---- Opening and removing the PDF

function usePdf(piece, pdf, name) {
  if (piece.score !== name) clearMarkups(piece);
  keepPdfOpen(piece.id, pdf);
  piece.score = name;
  page = 1;
  save();
  render();
}

function clearMarkups(piece) {
  piece.ink = {};
  history = {};
}

async function openFile(file) {
  const piece = selectedPiece();
  $('pdf-message').textContent = 'Opening…';
  let pdf;
  try {
    pdf = await readPdf(file);
  } catch {
    if ($('pdf-message')) $('pdf-message').textContent = 'That PDF could not be opened. Try another file.';
    return;
  }
  // The user may have moved on or started over while it was opening.
  if (ui.tab !== 'Score' || selectedPiece() !== piece) return pdf.destroy();
  if (piece.score && piece.score !== file.name && hasMarkups(piece)) {
    replacement = { pieceId: piece.id, pdf, name: file.name };
    render();
  } else usePdf(piece, pdf, file.name);
}

function answerReplacement(yes) {
  const { pieceId, pdf, name } = replacement;
  replacement = null;
  if (yes) return usePdf(findPiece(pieceId), pdf, name);
  pdf.destroy();
  render();
}

function removePdf() {
  const piece = selectedPiece();
  closePdf(piece.id);
  delete piece.score;
  clearMarkups(piece);
  page = 1;
  save();
  render();
}

// ---- Responding to the user

export function resetPage() {
  page = 1;
  replacement?.pdf.destroy();
  replacement = null;
}

export function forgetScores() {
  resetPage();
  history = {};
}

export function onClick(button) {
  const d = button.dataset;
  if (d.tool) {
    tool = tool === d.tool ? '' : d.tool;
    document.querySelectorAll('[data-tool]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tool === tool));
    $('ink').style.touchAction = tool ? 'none' : 'auto';
  } else if (d.undo) step('undo', 'redo');
  else if (d.redo) step('redo', 'undo');
  else if (d.fullScreen) setFullScreen(!fullScreen);
  else if (d.notes) {
    showNotes = !showNotes;
    $('work').classList.toggle('nonotes', !showNotes);
    button.setAttribute('aria-pressed', showNotes);
    fitPage();
  } else if (d.turn) turnPage(+d.turn);
  else if (d.go) {
    page = +d.go;
    drawPage();
  } else if (d.replace) answerReplacement(d.replace === 'yes');
  else if (d.removePdf) {
    if (confirmPress(button, 'Press again to remove it and its markups')) removePdf();
  } else if (d.progress !== undefined) $('solid-count').textContent = solidCount(selectedPiece());
}

export function onChange(input) {
  if (input.id === 'ink-color') color = input.value;
  if (input.id === 'pdf-file' && input.files[0]) openFile(input.files[0]);
}

export function onLeave() {
  resetPage();
  fullScreen = false;
  if (document.fullscreenElement) document.exitFullscreen();
}
