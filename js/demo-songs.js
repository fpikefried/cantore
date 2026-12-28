// Demo songs and diary sessions for new visitors. The notes and sections are practice ideas to edit, not coaching or score markings.

import { dateString } from './helpers.js';

const song = (details, notes, sections, study) => ({
  ...details,
  status: 'Learning',
  notes,
  sections: sections.map(([name, note]) => ({ name, note, st: 0 })),
  study: { text: '', ipa: '', tr: '', note: '', ...study },
  ink: {},
});

export const demoSongs = () => [
  song(
    {
      id: 'w3',
      title: 'Widmung',
      composer: 'Schumann',
      work: 'Myrthen',
      lang: 'German',
      era: 'Romantic',
      kind: 'Art song',
      mins: 2.5,
      top: '',
      tempo: 'Fast',
      mood: 'Ardent',
    },
    'A dedication full of momentum. Check the piano part for how it drives the line.',
    [
      ['Opening section', 'Ride the long phrases; keep German consonants crisp but legato.'],
      ['Calmer middle section', 'A real change of colour: stiller, with longer breaths.'],
      ['Return of the opening', 'Build again without pushing the sound.'],
      ['Piano postlude', 'Hold the thought until the piano finishes.'],
    ],
    {
      text: `Du meine Seele, du mein Herz,
Du meine Wonn', o du mein Schmerz,
Du meine Welt, in der ich lebe,
Mein Himmel du, darein ich schwebe,
O du mein Grab, in das hinab
Ich ewig meinen Kummer gab!

Du bist die Ruh, du bist der Frieden,
Du bist vom Himmel mir beschieden.
Dass du mich liebst, macht mich mir wert,
Dein Blick hat mich vor mir verklärt,
Du hebst mich liebend über mich,
Mein guter Geist, mein bess'res Ich!`,
      tr: `You my soul, you my heart,
You my bliss, O you my pain,
You my world, in which I live,
You my heaven, into which I float,
O you my grave, down into which
I have forever laid my sorrow!

You are rest, you are peace,
You were given to me by heaven.
That you love me makes me worthy to myself,
Your gaze has transfigured me in my own eyes,
You lift me, loving, above myself,
My good spirit, my better self!`,
      note: 'Poem by Friedrich Rückert. The translation is a working draft to edit.',
    },
  ),
  song(
    {
      id: 'w1',
      title: 'O mio babbino caro',
      composer: 'Puccini',
      work: 'Gianni Schicchi',
      lang: 'Italian',
      era: 'Romantic',
      kind: 'Aria',
      mins: 2.5,
      top: 'Ab5',
      tempo: 'Slow',
      mood: 'Pleading',
    },
    'Simple and sincere. She is coaxing her father, so keep the line warm and unforced.',
    [
      ['Opening plea', 'Connect the leaps; let the top note float without scooping.'],
      ['The ring and Porta Rossa', 'Keep the words forward and the pulse moving.'],
      ['Ponte Vecchio', 'More urgency in the text. Plan the breath before it.'],
      ['Final plea and ending', 'Save breath for the last phrases and taper gently.'],
    ],
  ),
  song(
    {
      id: 'w2',
      title: "L'ho perduta",
      composer: 'Mozart',
      work: 'Le nozze di Figaro',
      lang: 'Italian',
      era: 'Classical',
      kind: 'Aria',
      mins: 2,
      top: '',
      tempo: 'Slow',
      mood: 'Anxious',
    },
    'Short and in a minor key. Barbarina is young and worried, so keep the tone clear and light.',
    [
      ['Introduction and first entry', 'Breathe in character during the introduction.'],
      ['Wondering where it is', 'Shape the repeated ideas so each one sounds new.'],
      ['What will my cousin and master say?', 'Let the worry grow through the text.'],
      ['Unresolved ending', 'The music stops mid-thought. Stay in character.'],
    ],
  ),
  song(
    {
      id: 'w4',
      title: "'O sole mio",
      composer: 'di Capua',
      work: 'Neapolitan song',
      lang: 'Italian',
      era: 'Romantic',
      kind: 'Traditional song',
      mins: 3,
      top: '',
      tempo: 'Moderate',
      mood: 'Joyful',
    },
    'Neapolitan, not standard Italian. Check the vowels with a coach.',
    [
      ['First verse', 'Conversational and bright; do not give everything yet.'],
      ['First refrain', 'Open, generous vowels. Plan the breath before the high phrase.'],
      ['Second verse', 'New words, new picture.'],
      ['Final refrain', 'The biggest moment. Decide where to take time.'],
    ],
  ),
  song(
    {
      id: 'w5',
      title: "Intorno all'idol mio",
      composer: 'Cesti',
      work: 'Orontea',
      lang: 'Italian',
      era: 'Baroque',
      kind: 'Aria',
      mins: 4,
      top: '',
      tempo: 'Slow',
      mood: 'Tender',
    },
    'Baroque lullaby-like aria. Aim for even legato and quiet control.',
    [
      ['Opening phrase', 'Gentle onset and steady breath.'],
      ['Second half of the verse', 'Keep the line moving through the longer phrases.'],
      ['Second verse', 'Vary colour or add tasteful ornaments.'],
      ['Ending', 'Soften without losing support.'],
    ],
  ),
  song(
    {
      id: 'w6',
      title: 'First Real Love',
      composer: 'Darin, Kirshner and Scheck',
      work: 'Just in Time',
      lang: 'English',
      era: '20th century',
      kind: 'Musical theatre',
      mins: 3,
      top: '',
      tempo: '',
      mood: '',
    },
    'From the musical Just in Time, where it is a duet. Adjust these sections to match your arrangement.',
    [
      ['First verse', 'Tell it simply, like a memory.'],
      ['Duet or second voice', 'Decide whether you sing it solo or as written.'],
      ['Middle section', 'Find where the feeling changes.'],
      ['Ending', 'Choose the style: sustain, straight tone or gentle vibrato.'],
    ],
  ),
];

// Made-up sessions, labeled Sample on screen: [days ago, piece, voice rating, minutes, note]
const SESSIONS = [
  [15, 'w1', 3, 30, 'Top note sat better after a slower breath.'],
  [12, 'w3', 2, 15, 'Tired after a long day. Kept it short.'],
  [9, 'w5', 3, 25, 'Worked on keeping the line even.'],
  [6, 'w1', 4, 30, 'Ponte Vecchio section is starting to flow.'],
  [4, 'w3', 4, 35, 'Longer breaths helped the middle section.'],
  [1, 'w1', 5, 40, 'Easy and connected all the way through.'],
];

export const demoSessions = () =>
  SESSIONS.map(([daysAgo, piece, feel, mins, note], i) => ({
    id: 's' + i,
    piece,
    feel,
    mins,
    note,
    date: dateString(daysAgo),
    sample: true,
  }));
