// Diary tab: log a session, record a take, see the chart and past sessions.
import { $, esc, options, field, dateString, isMobile } from '../helpers.js';
import { FEELINGS } from '../choices.js';
import { data, findPiece, save, render } from '../state.js';
import { saveTake } from '../recordings.js';

let recorder = null; // set while recording
let take = null; // audio waiting to be saved with the session

const newestFirst = (a, b) => b.date.localeCompare(a.date);

function chart() {
  const sessions = [...data.log].sort(newestFirst).slice(0, 10).reverse();
  if (!sessions.length) return '';
  const bars = sessions
    .map((session, i) => {
      const x = i * 40;
      const height = session.feel * 16;
      return `<rect x="${x + 8}" y="${90 - height}" width="24" height="${height}" rx="3" style="fill:var(--accent)" opacity="${0.35 + session.feel * 0.13}"/>
        <text x="${x + 20}" y="${85 - height}" text-anchor="middle">${session.feel}</text>
        <text x="${x + 20}" y="104" text-anchor="middle">${esc(session.date.slice(5))}</text>`;
    })
    .join('');
  return `<div class="card">
    <h3>How your voice has felt</h3>
    <div class="m">Last ${sessions.length} session${sessions.length === 1 ? '' : 's'}, from 1 (strained) to 5 (easy and resonant).${sessions.some(s => s.sample) ? ' Includes sample sessions.' : ''}</div>
    <svg viewBox="0 -8 400 118" width="100%" role="img" aria-label="Voice rating per session">${bars}</svg>
  </div>`;
}

const pastSession = session => `<div class="card">
  <div class="row"><h3>${esc(findPiece(session.piece)?.title || 'Removed piece')}</h3><span>${session.sample ? '<span class="pill">Sample</span> ' : ''}<span class="pill">${FEELINGS[session.feel]}</span></span></div>
  <div class="m">${esc(session.date)} · ${+session.mins} min</div>
  ${session.note ? `<div>${esc(session.note)}</div>` : ''}
  ${session.audio ? `<audio controls data-take="${esc(session.id)}"></audio>` : ''}
</div>`;

const history = () => `${chart()}
  <h2>Past sessions</h2>
  ${data.log.some(s => s.sample) ? sampleNotice : ''}
  ${[...data.log].sort(newestFirst).map(pastSession).join('')}`;

// Recording in the browser is unreliable on phones, so they add a voice memo instead.
const audioInput = '<input type="file" id="audio-file" accept="audio/*">';
const audioControls = isMobile
  ? `<label>Add a voice memo${audioInput}Record it in your voice memo app first. On an iPhone, share the memo and choose Save to Files, then pick it here.</label>`
  : `<button type="button" id="record">● Record a take</button><label>or add an audio file${audioInput}</label>`;

export function view() {
  take = null;
  const ratings = [5, 4, 3, 2, 1].map(n => [n, `${n} · ${FEELINGS[n]}`]);
  return `<h2>Today's session</h2>
  <form class="card" id="session-form">
    <div class="grid">
      ${field('Piece', `<select id="session-piece">${options(data.pieces.map(p => [p.id, p.title]))}</select>`)}
      ${field('How does your voice feel?', `<select id="session-feel">${options(ratings, 4)}</select>`)}
      ${field('Minutes sung', '<input id="session-mins" type="number" min="1" value="30">')}
      ${field('Date', `<input id="session-date" type="date" value="${dateString()}">`)}
    </div>
    ${field('Notes', '<textarea id="session-note" rows="2" placeholder="What worked, what to try next"></textarea>')}
    <div class="row left gap-top">${audioControls}</div>
    <div class="m" id="record-status" aria-live="polite"></div>
    <audio id="take-preview" controls hidden></audio>
    <p class="gap-top"><button class="go">Save to diary</button></p>
  </form>
  <div id="history">${history()}</div>`;
}

const sampleNotice = `<div class="card row">
  <span class="m">Sessions marked Sample show how the diary looks over time.</span>
  <button data-clear-samples="1">Remove samples</button>
</div>`;

function preview(blob) {
  take = blob;
  $('take-preview').src = URL.createObjectURL(blob);
  $('take-preview').hidden = false;
  $('record-status').textContent = 'Take ready. Save to keep it.';
}

const FILE_TIP = 'You can also record in your voice memo app and add the file here.';

// Explains, in plain words, why recording could not start.
function recordingProblem(error) {
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
    return `This browser cannot record. Try the latest Chrome, Safari, Edge or Firefox. ${FILE_TIP}`;
  }
  const reasons = {
    NotAllowedError:
      'The microphone is blocked. Allow it for this site in your browser settings, and for the browser in your computer settings.',
    NotFoundError: 'No microphone was found.',
    NotReadableError: 'The microphone is being used by another app or a call. Close it and try again.',
  };
  return `${reasons[error.name] || `Recording could not start (${error.name}).`} ${FILE_TIP}`;
}

async function startRecording(button) {
  button.disabled = true; // stops a second press while the browser asks for permission
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    if (!button.isConnected) return stream.getTracks().forEach(track => track.stop()); // left the tab meanwhile
    // No format or quality is requested: each browser uses the one it supports best.
    const active = new MediaRecorder(stream);
    const chunks = [];
    active.ondataavailable = e => e.data.size && chunks.push(e.data);
    active.finished = new Promise(resolve => {
      active.onstop = () => {
        if (recorder !== active) return; // already finished
        stream.getTracks().forEach(track => track.stop());
        recorder = null;
        if (button.isConnected) {
          button.textContent = '● Record a take';
          // Safari needs the audio type stated, or it may refuse to play it.
          if (chunks.length) preview(new Blob(chunks, { type: chunks[0].type || active.mimeType || 'audio/mp4' }));
          else $('record-status').textContent = `No sound was captured. Please try again. ${FILE_TIP}`;
        }
        resolve();
      };
    });
    active.start();
    recorder = active;
    button.textContent = '■ Stop recording';
    $('record-status').textContent = 'Recording…';
  } catch (error) {
    stream?.getTracks().forEach(track => track.stop());
    if (button.isConnected) $('record-status').textContent = recordingProblem(error);
  }
  button.disabled = false;
}

// Stops recording, if one is running, and waits until the take is ready.
export async function stopRecording() {
  if (!recorder) return;
  const active = recorder;
  if (active.state !== 'inactive') active.stop();
  // Safari does not always report that recording has stopped, so finish anyway after a moment.
  setTimeout(() => active.onstop(), 3000);
  await active.finished;
}

async function saveSession() {
  await stopRecording(); // so a take still being recorded is included
  const session = {
    id: 'l' + Date.now(),
    piece: $('session-piece').value,
    feel: +$('session-feel').value,
    mins: +$('session-mins').value || 0,
    date: $('session-date').value || dateString(),
    note: $('session-note').value.trim(),
  };
  let stored = true;
  if (take) {
    session.audio = 1;
    stored = await saveTake(session.id, take);
  }
  data.log.push(session);
  save();
  render();
  if (!stored)
    $('save-warning').textContent = 'That recording could not be saved on this device. It will be lost when you close the page.';
}

// Removes the sample cards in place, so anything typed in the form is kept.
function removeSamples() {
  data.log = data.log.filter(s => !s.sample);
  save();
  $('history').innerHTML = history();
  document.dispatchEvent(new Event('takes-shown'));
}

export function onClick(button) {
  if (button.id === 'record') recorder ? stopRecording() : startRecording(button);
  else if (button.dataset.clearSamples) removeSamples();
}

export function onChange(input) {
  if (input.id === 'audio-file' && input.files[0]) preview(input.files[0]);
}

export function onSubmit(form) {
  if (form.id === 'session-form') saveSession();
}

export const onLeave = stopRecording;
