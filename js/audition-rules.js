// The rules behind the Audition tab: choosing a package, finding gaps,
// comparing pieces and suggesting new repertoire.
import { genreName } from './choices.js';
import { CATALOG } from './catalog.js';
import { data } from './state.js';

const MAX_COMBINATIONS = 60000; // keeps large libraries fast

// Average voice rating over the last three sessions for a piece. 3 if there are none.
export function recentRating(pieceId) {
  const last = data.log
    .filter(s => s.piece === pieceId)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3);
  return last.length ? last.reduce((sum, s) => sum + s.feel, 0) / last.length : 3;
}

const countDifferent = (pieces, key) => new Set(pieces.map(p => p[key]).filter(Boolean)).size;

// Higher is better. Requirements weigh most, then variety, then how ready each piece is.
function score(pieces, needs) {
  const includes = (key, wanted) => wanted && pieces.some(p => p[key] === wanted);
  let points = Math.min(countDifferent(pieces, 'lang'), needs.languages) * 20;
  if (includes('lang', needs.language)) points += 50;
  if (includes('kind', needs.genre)) points += 45;
  if (includes('era', needs.era)) points += 40;
  points += countDifferent(pieces, 'era') * 4;
  points += countDifferent(pieces, 'kind') * 4;
  points += countDifferent(pieces, 'tempo') * 3;
  points += countDifferent(pieces, 'mood') * 2;
  points += countDifferent(pieces, 'composer') * 2;
  for (const p of pieces) points += recentRating(p.id) + (p.status === 'Ready' ? 8 : 0);
  return points;
}

// Tries combinations of the pieces that qualify and returns the best-scoring one.
export function bestPackage(needs) {
  const pool = data.pieces.filter(p => (needs.includeLearning || p.status === 'Ready') && p.mins <= needs.maxMins);
  const size = Math.min(needs.count, pool.length);
  let best = [];
  let bestScore = -Infinity;
  let tried = 0;
  const build = (start, chosen) => {
    if (tried >= MAX_COMBINATIONS) return;
    if (chosen.length === size) {
      tried++;
      const points = score(chosen, needs);
      if (points > bestScore) [best, bestScore] = [chosen, points];
      return;
    }
    for (let i = start; i <= pool.length - (size - chosen.length); i++) build(i + 1, [...chosen, pool[i]]);
  };
  build(0, []);
  return best;
}

export function findGaps(chosen, needs) {
  const languages = new Set(chosen.map(p => p.lang));
  const lacks = (key, wanted) => Boolean(wanted) && !chosen.some(p => p[key] === wanted);
  const gaps = {
    languages,
    genre: lacks('kind', needs.genre),
    language: lacks('lang', needs.language),
    era: lacks('era', needs.era),
    messages: [],
  };
  if (chosen.length < needs.count) gaps.messages.push(`You need ${needs.count} pieces and ${chosen.length} qualify.`);
  if (languages.size < needs.languages)
    gaps.messages.push(`This package covers ${languages.size} of ${needs.languages} languages.`);
  if (gaps.genre) gaps.messages.push(`No ${genreName(needs.genre).toLowerCase()} piece is available.`);
  if (gaps.language) gaps.messages.push(`No ${needs.language} piece is available.`);
  if (gaps.era) gaps.messages.push(`No ${needs.era} piece is available.`);
  return gaps;
}

// The ways two pieces differ, in words.
export function differences(a, b) {
  const reasons = [];
  if (a.lang !== b.lang) reasons.push(`language (${a.lang} and ${b.lang})`);
  if (a.era !== b.era) reasons.push(`era (${a.era} and ${b.era})`);
  if (a.tempo && b.tempo && a.tempo !== b.tempo) reasons.push(`tempo (${a.tempo.toLowerCase()} and ${b.tempo.toLowerCase()})`);
  if (a.mood && b.mood && a.mood !== b.mood) reasons.push(`mood (${a.mood.toLowerCase()} and ${b.mood.toLowerCase()})`);
  if (a.kind !== b.kind) reasons.push(`genre (${genreName(a.kind).toLowerCase()} and ${genreName(b.kind).toLowerCase()})`);
  return reasons;
}

// Turns a note such as "Bb5" into a number, so notes can be compared by pitch.
function pitch(note) {
  const [, letter, accidental, octave] = /^([A-G])(#|b)?(\d)$/.exec(note);
  const steps = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  return steps[letter] + (accidental === '#' ? 1 : accidental === 'b' ? -1 : 0) + 12 * (+octave + 1);
}

// The four most useful songs from the built-in list, with the reasons for each.
export function suggestions(needs, gaps, genre) {
  const owned = new Set(data.pieces.map(p => p.title.toLowerCase()));
  const suits = song =>
    song.voice === data.voice &&
    (!genre || song.kind === genre) &&
    !owned.has(song.title.toLowerCase()) &&
    song.mins <= needs.maxMins &&
    (!song.top || pitch(song.top) <= pitch(data.top));

  const weigh = song => {
    const reasons = [];
    let points = 0;
    const add = (value, reason) => {
      points += value;
      reasons.push(reason);
    };
    if (gaps.genre && song.kind === needs.genre) add(12, `fills your ${genreName(needs.genre).toLowerCase()} gap`);
    if (gaps.language && song.lang === needs.language) add(10, `fills your ${song.lang} gap`);
    if (gaps.era && song.era === needs.era) add(8, `fills your ${song.era} gap`);
    if (gaps.languages.size < needs.languages && !gaps.languages.has(song.lang)) add(5, `adds ${song.lang}`);
    const sameComposer = data.pieces.find(p => p.composer === song.composer);
    if (sameComposer) add(3, `you already sing ${song.composer} ("${sameComposer.title}")`);
    if (song.work !== 'Song' && data.pieces.some(p => p.work === song.work)) add(1, `from ${song.work}, which you know`);
    if (song.top) add(0, `top note ${song.top} is within your range`);
    return { song, reasons, points };
  };

  return CATALOG.filter(suits)
    .map(weigh)
    .sort((a, b) => b.points - a.points)
    .slice(0, 4);
}
