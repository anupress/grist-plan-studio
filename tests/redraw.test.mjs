// The background read must not redraw for nothing, and never under a held pointer: a redraw between press and release loses the click.

import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, resolve } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));
const imp = (p) => import(pathToFileURL(resolve(HERE, '..', p)).href);
const { snapshot, pointerGate } = await imp('src/ui/redraw.js');

let pass = 0, fail = 0;
const eq = (n, got, want) => { if (JSON.stringify(got) === JSON.stringify(want)) pass++; else { fail++; console.log(`  FAIL ${n}\n    got  ${JSON.stringify(got)}\n    want ${JSON.stringify(want)}`); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const names = () => [new Map([[1, 'Ann']]), new Map([['r:2', new Set([5, 6])]]), { rows: [{ id: 1 }] }];
eq('equal contents read equal, whatever the objects', snapshot(names()), snapshot(names()));
eq('a changed name is seen', snapshot(new Map([[1, 'Ann']])) === snapshot(new Map([[1, 'Anna']])), false);
eq('a day off more is seen', snapshot(new Map([['r:2', new Set([5])]])) === snapshot(new Map([['r:2', new Set([5, 6])]])), false);

const target = new EventTarget();
const gate = pointerGate(target, 300);
let done = false;
const wait = () => { done = false; gate().then(() => { done = true; }); };

wait();
await sleep(10);
eq('nothing held: goes on at once', done, true);

target.dispatchEvent(new Event('pointerdown'));
wait();
await sleep(40);
eq('waits while the pointer is held', done, false);
target.dispatchEvent(new Event('pointerup'));
await sleep(40);
eq('goes on after the release', done, true);

target.dispatchEvent(new Event('pointerdown'));
wait();
target.dispatchEvent(new Event('pointercancel'));
await sleep(10);
eq('goes on when the press is cancelled', done, true);

target.dispatchEvent(new Event('pointerdown'));
wait();
await sleep(100);
eq('still waiting before the cap', done, false);
await sleep(350);
eq('gives up after the cap when no release arrives', done, true);
wait();
await sleep(10);
eq('and the next read is not held by the lost press', done, true);

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
