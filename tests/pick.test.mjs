// The search above a long list in the edit window: what it keeps.

import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, resolve } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));
const imp = (p) => import(pathToFileURL(resolve(HERE, '..', p)).href);
const { fold, filterOptions, SEARCH_FROM } = await imp('src/model/pick.js');

let pass = 0, fail = 0;
const eq = (n, got, want) => { if (JSON.stringify(got) === JSON.stringify(want)) pass++; else { fail++; console.log(`  FAIL ${n}\n    got  ${JSON.stringify(got)}\n    want ${JSON.stringify(want)}`); } };

const tasks = [[1, 'Home page'], [2, 'Product page'], [3, 'Checkout'], [4, 'Mobile layouts'], [5, 'Écran de connexion'], [6, 'Kick-off meeting'], [7, null], [8, '']];
const names = (q, keep) => filterOptions(tasks, q, keep).map((x) => x[0]);

eq('an empty search leaves everything', [names(''), names('   '), names(undefined)], [[1, 2, 3, 4, 5, 6, 7, 8], [1, 2, 3, 4, 5, 6, 7, 8], [1, 2, 3, 4, 5, 6, 7, 8]]);
eq('part of a word is enough, capitals do not matter', [names('page'), names('CHECK'), names('off')], [[1, 2], [3], [6]]);
eq('every word must be there, in any order', [names('page prod'), names('prod page'), names('page zzz')], [[2], [2], []]);
eq('accents do not matter, either way', [names('ecran'), names('écran'), fold('Café'), fold(' ÉCOLE ')], [[5], [5], 'cafe', 'ecole']);
eq('what is chosen stays in view', [names('checkout', new Set(['2'])), names('zzz', new Set(['4', '6']))], [[2, 3], [4, 6]]);
eq('a name that is not text does not break it', [names('a'), fold(null), fold(undefined), fold(12)], [[1, 2, 4, 5], '', '', '12']);
eq('lists shorter than this need no search', SEARCH_FROM, 8);

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
