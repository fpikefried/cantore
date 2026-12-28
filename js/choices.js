// The fixed lists that appear in menus.

export const LANGUAGES = ['Italian', 'German', 'French', 'English', 'Russian', 'Czech', 'Spanish'];
export const ERAS = ['Baroque', 'Classical', 'Romantic', '20th century', 'Contemporary'];
export const TEMPOS = ['Slow', 'Moderate', 'Fast'];
export const MOODS = ['Tender', 'Pleading', 'Anxious', 'Ardent', 'Joyful', 'Playful', 'Dramatic'];
export const GENRES = [['Aria', 'Opera aria'], 'Art song', 'Oratorio', 'Musical theatre', 'Traditional song', 'Jazz or pop'];
export const PIECE_TOP_NOTES = ['E5', 'F5', 'F#5', 'G5', 'Ab5', 'A5', 'Bb5', 'B5', 'C6', 'C#6', 'D6', 'Eb6', 'E6', 'F6'];
export const VOICE_TOP_NOTES = ['F5', 'G5', 'A5', 'Bb5', 'B5', 'C6', 'D6'];
export const VOICE_TYPES = [
  ['S', 'Soprano'],
  ['M', 'Mezzo-soprano'],
  ['T', 'Tenor'],
  ['B', 'Baritone'],
];

// Position in the list is the rating (1 to 5).
export const FEELINGS = ['', 'Strained', 'Tired', 'Manageable', 'Comfortable', 'Easy and resonant'];

// Position in the list is the section's progress level (0 to 2).
export const PROGRESS = ['To work on', 'Getting there', 'Solid'];

export const genreName = kind => (kind === 'Aria' ? 'Opera aria' : kind);
