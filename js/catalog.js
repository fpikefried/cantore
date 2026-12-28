// Built-in repertoire used for audition suggestions.
// Columns: title|composer|work|language|era|kind|minutes|top note|voice (S, M, T or B)
const ROWS = `Quando m'en vo|Puccini|La bohème|Italian|Romantic|Aria|2.5|B5|S
Porgi, amor|Mozart|Le nozze di Figaro|Italian|Classical|Aria|4|Ab5|S
V'adoro, pupille|Handel|Giulio Cesare|Italian|Baroque|Aria|5||S
Je dis que rien ne m'épouvante|Bizet|Carmen|French|Romantic|Aria|5.5|B5|S
Adieu, notre petite table|Massenet|Manon|French|Romantic|Aria|4||S
Mandoline|Debussy|Song|French|Romantic|Art song|2||S
Mein Herr Marquis|J. Strauss II|Die Fledermaus|German|Romantic|Aria|3.5||S
Widmung|Schumann|Myrthen|German|Romantic|Art song|2.5||S
Steal me, sweet thief|Menotti|The Old Maid and the Thief|English|20th century|Aria|5||S
No word from Tom|Stravinsky|The Rake's Progress|English|20th century|Aria|8|C6|S
Voi che sapete|Mozart|Le nozze di Figaro|Italian|Classical|Aria|3|F5|M
Una voce poco fa|Rossini|Il barbiere di Siviglia|Italian|Romantic|Aria|6||M
Habanera|Bizet|Carmen|French|Romantic|Aria|4.5||M
Faites-lui mes aveux|Gounod|Faust|French|Romantic|Aria|3||M
Von ewiger Liebe|Brahms|Song|German|Romantic|Art song|4.5||M
Chacun à son goût|J. Strauss II|Die Fledermaus|German|Romantic|Aria|3||M
Dido's Lament|Purcell|Dido and Aeneas|English|Baroque|Aria|4||M
Must the winter come so soon?|Barber|Vanessa|English|20th century|Aria|2.5||M
Un'aura amorosa|Mozart|Così fan tutte|Italian|Classical|Aria|4.5|A5|T
Una furtiva lagrima|Donizetti|L'elisir d'amore|Italian|Romantic|Aria|4.5||T
Dies Bildnis|Mozart|Die Zauberflöte|German|Classical|Aria|4||T
La fleur que tu m'avais jetée|Bizet|Carmen|French|Romantic|Aria|4|Bb5|T
Lydia|Fauré|Song|French|Romantic|Art song|2.5||T
Where'er you walk|Handel|Semele|English|Baroque|Aria|4||T
Lonely house|Weill|Street Scene|English|20th century|Aria|4||T
Deh, vieni alla finestra|Mozart|Don Giovanni|Italian|Classical|Aria|2||B
Largo al factotum|Rossini|Il barbiere di Siviglia|Italian|Romantic|Aria|5||B
Avant de quitter ces lieux|Gounod|Faust|French|Romantic|Aria|4||B
O du mein holder Abendstern|Wagner|Tannhäuser|German|Romantic|Aria|4.5||B
Mein Sehnen, mein Wähnen|Korngold|Die tote Stadt|German|20th century|Aria|4.5||B
Bright is the ring of words|Vaughan Williams|Songs of Travel|English|20th century|Art song|2||B
I Could Have Danced All Night|Loewe|My Fair Lady|English|20th century|Musical theatre|3||S
Till There Was You|Willson|The Music Man|English|20th century|Musical theatre|2.5||S
Green Finch and Linnet Bird|Sondheim|Sweeney Todd|English|20th century|Musical theatre|3.5||S
Vanilla Ice Cream|Bock|She Loves Me|English|20th century|Musical theatre|3.5||S
Somewhere That's Green|Menken|Little Shop of Horrors|English|20th century|Musical theatre|4||M
I Cain't Say No|Rodgers|Oklahoma!|English|20th century|Musical theatre|3||M
Send in the Clowns|Sondheim|A Little Night Music|English|20th century|Musical theatre|3.5||M
On the Street Where You Live|Loewe|My Fair Lady|English|20th century|Musical theatre|3||T
Maria|Bernstein|West Side Story|English|20th century|Musical theatre|2.5||T
If Ever I Would Leave You|Loewe|Camelot|English|20th century|Musical theatre|3.5||B
Some Enchanted Evening|Rodgers|South Pacific|English|20th century|Musical theatre|3||B`;

export const CATALOG = ROWS.split('\n').map(row => {
  const [title, composer, work, lang, era, kind, mins, top, voice] = row.split('|');
  return { title, composer, work, lang, era, kind, mins: +mins, top, voice };
});
