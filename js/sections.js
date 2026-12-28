// The list of a piece's sections, shown in both My music and Score.
import { esc } from './helpers.js';
import { PROGRESS } from './choices.js';

export const solidCount = piece => `${piece.sections.filter(s => s.st === 2).length} of ${piece.sections.length} solid`;

// pageLinks: true makes page numbers buttons that jump to that page of the score.
export const sectionList = (piece, { pageLinks = false } = {}) =>
  piece.sections
    .map((section, i) => {
      const page = +section.pg;
      const pageLabel = !page
        ? ''
        : pageLinks
          ? `<button data-go="${page}">Page ${page}</button>`
          : `<span class="m">page ${page}</span>`;
      return `<div class="sec">
        <div class="row">
          <strong>${esc(section.name) || 'Section ' + (i + 1)}</strong>${pageLabel}
          <button class="st${+section.st}" data-progress="${i}" data-piece="${esc(piece.id)}" title="Change progress">${PROGRESS[section.st]}</button>
        </div>
        <div class="pre">${esc(section.note)}</div>
      </div>`;
    })
    .join('');
