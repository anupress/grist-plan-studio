// Quick edit: the mapped fields of one task in a small panel. One Save = one UpdateRecord, so it is
// one undo step in Grist. Formula columns are shown but locked; everything else of the row is in
// Grist's own record card (the button at the bottom, when the widget can open it).

import { el, clear } from '../core/util.js';
import { encodeInput } from '../model/edits.js';
import { dayOf, isoFromDay, dayFromISO, listOf, refId, plain } from '../model/values.js';
import { t } from '../i18n/index.js';
import { parseChecklist, setItem, addItem, renameItem, removeItem } from '../model/checklist.js';
import { SEARCH_FROM, filterOptions } from '../model/pick.js';
import { trapFocus } from './dialog.js';

// role -> label (the labels are the Columns panel's, so both say the same)
const FIELD_LABELS = {
  title: 'Name', start: 'Start date', end: 'End date', due: 'Due date', duration: 'Duration in days',
  status: 'Status', progress: 'Progress', done: 'Done', milestone: 'Milestone', blocked: 'Blocked', checklist: 'Checklist', assignee: 'Assigned to', project: 'Project',
  parent: 'Parent task', dependsOn: 'Depends on', lag: 'Lag (days)', linkType: 'Link type', baselineStart: 'Planned start', baselineEnd: 'Planned end', doneOn: 'Done on',
};

const sortedLabels = (map) => [...(map || new Map()).entries()].sort((a, b) => String(a[1]).localeCompare(String(b[1])));

/** The search box above a long list. Enter must not save the form, and Escape clears the words before it closes the window (ui/dialog.js). */
function searchBox(onChange) {
  const box = el('input', { type: 'search', class: 'ps-input ps-pick__search', placeholder: t('Search this list'), 'aria-label': t('Search this list'), autocomplete: 'off', spellcheck: false, dataset: { esc: 'clear' } });
  box.addEventListener('input', () => onChange(box.value));
  box.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); }
    else if (e.key === 'Escape' && box.value) { e.preventDefault(); e.stopPropagation(); box.value = ''; onChange(''); }
  });
  return box;
}

/** One input for one column, reading the cell's current value; returns {node, read()} */
export function inputFor(col, cell, labels, id, disabled) {
  const k = col.kind;
  if (k === 'Date' || k === 'DateTime') {
    const d = dayOf(cell, col.type);
    const node = el('input', { type: 'date', id, class: 'ps-input', value: d == null ? '' : isoFromDay(d), disabled });
    return { node, read: () => (node.value ? dayFromISO(node.value) : null), initial: d };
  }
  if (k === 'Bool') {
    const node = el('input', { type: 'checkbox', id, checked: plain(cell) === true, disabled });
    return { node, read: () => node.checked, initial: plain(cell) === true };
  }
  if (k === 'Numeric' || k === 'Int') {
    const v = plain(cell);
    const node = el('input', { type: 'number', id, class: 'ps-input ps-input--num', step: k === 'Int' ? '1' : 'any', value: v == null ? '' : String(v), disabled });
    return { node, read: () => node.value, initial: v == null ? '' : String(v) };
  }
  if (k === 'Choice' || k === 'Ref') {
    const current = k === 'Ref' ? refId(cell) || '' : plain(cell) ?? '';
    const items = k === 'Ref' ? sortedLabels(labels) : col.choices.map((c) => [c, c]);
    if (current !== '' && !items.some(([v]) => String(v) === String(current))) items.push([current, k === 'Ref' ? `${col.refTable}[${current}]` : String(current)]);
    const node = el('select', { id, class: 'ps-input', disabled });
    let chosen = String(current);
    // what the search leaves, and always what is chosen: the list is made again on each word typed
    const fill = (query = '') => {
      clear(node);
      node.appendChild(el('option', { value: '', text: t('— none —') }));
      const shown = filterOptions(items, query, new Set([chosen]));
      for (const [v, label] of shown) node.appendChild(el('option', { value: String(v), text: String(label) }));
      if (query.trim() && !filterOptions(items, query).length) node.appendChild(el('option', { value: '', text: t('Nothing matches'), disabled: true }));
      node.value = chosen;
    };
    node.addEventListener('change', () => { chosen = node.value; });
    fill();
    const out = { node, read: () => chosen, initial: String(current) };
    return disabled || items.length < SEARCH_FROM ? out : { ...out, node: el('div', { class: 'ps-pick' }, [searchBox(fill), node]) };
  }
  if (k === 'RefList' || k === 'ChoiceList') {
    const chosen = new Set(listOf(cell).map(String));
    const items = k === 'RefList' ? sortedLabels(labels) : col.choices.map((c) => [c, c]);
    const boxes = items.map(([v, label]) => {
      const box = el('input', { type: 'checkbox', value: String(v), checked: chosen.has(String(v)), disabled });
      return { box, row: el('label', { class: 'ps-check' }, [box, el('span', { text: String(label) })]) };
    });
    const node = el('div', { id, class: 'ps-checks', role: 'group' }, boxes.map((b) => b.row));
    const read = () => boxes.filter((b) => b.box.checked).map((b) => b.box.value);
    const out = { node, read, initial: [...chosen].sort().join('\u0001'), compare: () => read().sort().join('\u0001') };
    if (disabled || items.length < SEARCH_FROM) return out;
    // a search above the list hides what does not match, never what is ticked
    const none = el('p', { class: 'ps-hint', text: t('Nothing matches'), hidden: true });
    const search = searchBox((query) => {
      const ticked = new Set(read());
      const shown = new Set(filterOptions(items, query, ticked).map(([v]) => String(v)));
      for (const b of boxes) b.row.hidden = !shown.has(b.box.value);
      none.hidden = !query.trim() || filterOptions(items, query).length > 0;
    });
    return { ...out, node: el('div', { class: 'ps-pick' }, [search, node, none]) };
  }
  const node = el('input', { type: 'text', id, class: 'ps-input', value: plain(cell) == null ? '' : String(plain(cell)), disabled });
  return { node, read: () => node.value, initial: plain(cell) == null ? '' : String(plain(cell)) };
}

const SVGNS = 'http://www.w3.org/2000/svg';
/** A line icon drawn from one path on a 16 x 16 grid, so no font has to carry a symbol for it. */
function lineIcon(d) {
  const svg = document.createElementNS(SVGNS, 'svg');
  for (const [k, v] of Object.entries({ viewBox: '0 0 16 16', width: '14', height: '14', 'aria-hidden': 'true', focusable: 'false' })) svg.setAttribute(k, v);
  const p = document.createElementNS(SVGNS, 'path');
  for (const [k, v] of Object.entries({ d, fill: 'none', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })) p.setAttribute(k, v);
  svg.appendChild(p);
  return svg;
}
const PENCIL = 'M2.5 13.5l.7-3.2L11 2.5a1.5 1.5 0 0 1 2.1 0l.4.4a1.5 1.5 0 0 1 0 2.1L5.7 12.8l-3.2.7zM9.6 3.9l2.5 2.5';
const CROSS = 'M4 4l8 8M12 4l-8 8';

/**
 * A checklist kept in a text cell: a box for each item, a pencil to reword it, a cross to remove it, and a line to add one. The text it
 * hands back changes only what was ticked, reworded, removed or added; nothing is written before Save.
 */
function checklistInput(cell, id, disabled) {
  const start = plain(cell) == null ? '' : String(plain(cell));
  let text = start;
  const node = el('div', { id, class: 'ps-checklist', role: 'group', 'aria-label': t('Checklist') });
  const small = (path, label, onclick) => el('button', { type: 'button', class: 'ps-icon-btn ps-icon-btn--small' + (path === CROSS ? ' is-remove' : ''), title: label, 'aria-label': label, onclick }, [lineIcon(path)]);
  /** One item: its box and words, a pencil to reword it, a cross to remove it. `it.line` is its line in the text. */
  const makeRow = (it, n) => {
    const box = el('input', { type: 'checkbox', checked: it.done, disabled });
    const label = el('label', { class: 'ps-check' + (it.done ? ' is-done' : '') }, [box, el('span', { text: it.text })]);
    box.addEventListener('change', () => { text = setItem(text, it.line, box.checked); label.classList.toggle('is-done', box.checked); });
    const row = el('div', { class: 'ps-checkrow' }, [label]);
    if (!disabled) {
      row.append(
        small(PENCIL, t('Edit item'), () => reword(row, it, n)),
        small(CROSS, t('Remove item'), () => { text = removeItem(text, it.line); draw({ at: n, on: 'remove' }); }),
      );
    }
    return row;
  };
  /** `focus`: where the keyboard goes after the list is drawn again: {at: item number, on: 'remove'}, or {add: true} for the line that adds one. */
  const draw = (focus = null) => {
    clear(node);
    const rows = parseChecklist(text).items.map((it, n) => makeRow(it, n));
    node.append(...rows);
    if (disabled) return;
    const add = el('input', { type: 'text', class: 'ps-input', maxlength: '200', placeholder: t('Add an item'), 'aria-label': t('Add an item') });
    add.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      e.stopPropagation();
      if (add.value.trim()) { text = addItem(text, add.value); draw({ add: true }); }
    });
    node.appendChild(add);
    if (focus?.add) add.focus();
    else if (focus && rows.length) rows[Math.min(focus.at, rows.length - 1)].querySelector('.ps-icon-btn.is-remove')?.focus();
    else if (focus) add.focus();
  };
  /**
   * The wording of one item, in a line of its own: Enter or leaving it keeps the new words, Escape the old. Only this row is swapped when
   * it ends, never the whole list: a click on another item's button is under way when the field loses focus, and a list drawn again under
   * the mouse would swallow it.
   */
  const reword = (row, it, n) => {
    const input = el('input', { type: 'text', class: 'ps-input', maxlength: '200', value: it.text, 'aria-label': t('Edit item'), dataset: { esc: 'always' } });
    let done = false;
    const finish = (keep, back) => {
      if (done) return;
      done = true;
      if (keep && input.value.trim()) text = renameItem(text, it.line, input.value);
      const now = parseChecklist(text).items.find((x) => x.line === it.line) || it;
      const fresh = makeRow(now, n);
      row.replaceWith(fresh);
      if (back) fresh.querySelector('.ps-icon-btn:not(.is-remove)')?.focus();   // the keyboard stays where it was; a click elsewhere keeps its own focus
    };
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); finish(true, true); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); finish(false, true); }
    });
    input.addEventListener('blur', () => finish(true, false));
    clear(row).appendChild(input);
    input.focus();
    input.select();
  };
  draw();
  return { node, read: () => text, initial: start };
}

/**
 * The task's time (M10): logged against planned in words, and the timer and Log time buttons. Null when
 * there is nothing to say or do.
 * @param tm {logged, planned (hours | null), running (this person's timer is on this task), canTrack, canSetup, hours(h) -> text}
 */
function timeSection(tm, on, close) {
  if (!tm || (!tm.canTrack && !tm.canSetup && !tm.logged)) return null;
  const H = tm.hours;
  let words;
  if (tm.logged > 0.004 && tm.planned) {
    words = tm.logged > tm.planned + 0.004 ? t('{logged} of {planned} hours logged, {over} over the plan', { logged: H(tm.logged), planned: H(tm.planned), over: H(tm.logged - tm.planned) })
      : t('{logged} of {planned} hours logged, {left} left', { logged: H(tm.logged), planned: H(tm.planned), left: H(tm.planned - tm.logged) });
  } else if (tm.logged > 0.004) words = t('{logged} hours logged', { logged: H(tm.logged) });
  else words = tm.planned ? t('Nothing logged yet of {planned} planned hours', { planned: H(tm.planned) }) : t('Nothing logged yet');
  const over = tm.planned && tm.logged > tm.planned + 0.004;
  return el('section', { class: 'ps-qe-time', 'aria-labelledby': 'ps-qe-time-h' }, [
    el('h3', { id: 'ps-qe-time-h', text: t('Time') }),
    el('p', { class: 'ps-qe-time__words' + (over ? ' is-over' : ''), text: words }),
    tm.canTrack ? el('div', { class: 'ps-qe-time__actions' }, [
      tm.running
        ? el('button', { type: 'button', class: 'ps-btn', text: t('Stop timer'), onclick: () => { close(); on.onStopTimer?.(); } })
        : el('button', { type: 'button', class: 'ps-btn', text: t('Start timer'), onclick: () => { close(); on.onStartTimer?.(); } }),
      el('button', { type: 'button', class: 'ps-btn', text: t('Log time…'), onclick: () => { close(); on.onLogTime?.(); } }),
    ]) : null,
    !tm.canTrack && tm.canSetup ? el('button', { type: 'button', class: 'ps-link', text: t('Track time on tasks…'), onclick: () => { close(); on.onSetupTime?.(); } }) : null,
  ]);
}

/** The task's files (M31): larger tiles, each opening the file. `strip` is built by the caller (ui/files.js). */
function filesSection(strip) {
  if (!strip) return null;
  return el('section', { class: 'ps-qe-time ps-qe-files', 'aria-labelledby': 'ps-qe-files-h' }, [el('h3', { id: 'ps-qe-files-h', text: t('Files') }), strip]);
}

/** Add to calendar (M11): what the file will hold, in words, and the button. Null for a task without a date. */
function calendarSection(c, on, close) {
  if (!c) return null;
  return el('section', { class: 'ps-qe-time ps-qe-cal', 'aria-labelledby': 'ps-qe-cal-h' }, [
    el('h3', { id: 'ps-qe-cal-h', text: t('Calendar') }),
    el('p', { text: c.words }),
    el('button', { type: 'button', class: 'ps-btn', text: t('Add to calendar…'), onclick: () => { close(); on.onCalendar?.(); } }),
  ]);
}

/**
 * @param s  {row, roles, columns, labels, extra: [column] (more fields to show, M22), editable, canOpenCard, canCopy (Duplicate, Copy and Delete are offered), canSub (Add sub-task is), note, booking: true in the booking grid, isNew (made a moment ago: Cancel removes it), time: see timeSection,
 *            calendar: {words} | null, plan: how far the task has drifted from its plan, in words | null}
 * @param on {onSave({fields, patch}), onOpenCard(), onDuplicate(), onCopy(), onAddSub(), onDelete(), onDiscard() (Cancel on a new one), onClose(), onStartTimer(), onStopTimer(), onLogTime(), onSetupTime(), onCalendar()}
 */
export function openQuickEdit(host, s, on) {
  const inputs = [];
  const fieldRows = [];
  for (const [role, label] of Object.entries(FIELD_LABELS)) {
    const colId = s.roles[role];
    const col = colId && s.columns.find((c) => c.id === colId);
    if (!col) continue;
    const id = 'ps-qe-' + role;
    const locked = !s.editable || col.isFormula;
    const inp = role === 'checklist' && col.kind === 'Text' ? checklistInput(s.row[col.id], id, locked) : inputFor(col, s.row[col.id], s.labels[col.id], id, locked);
    inputs.push({ col, inp, locked });
    fieldRows.push(el('div', { class: 'ps-field' + (col.kind === 'Bool' ? ' ps-field--check' : '') }, [
      el('label', { for: id, text: t(label) }),
      inp.node,
      col.isFormula ? el('p', { class: 'ps-hint', text: t('A formula fills this column.') }) : null,
    ]));
  }

  // more fields: the columns picked in Settings, after the mapped ones
  const extraRows = [];
  for (const col of s.extra || []) {
    const id = 'ps-qe-x-' + col.id;
    const locked = !s.editable || col.isFormula;
    const inp = inputFor(col, s.row[col.id], s.labels[col.id], id, locked);
    inputs.push({ col, inp, locked });
    extraRows.push(el('div', { class: 'ps-field' + (col.kind === 'Bool' ? ' ps-field--check' : '') }, [
      el('label', { for: id, text: col.label }),
      inp.node,
      col.isFormula ? el('p', { class: 'ps-hint', text: t('A formula fills this column.') }) : null,
    ]));
  }

  const save = () => {
    const out = { fields: {}, patch: {} };
    for (const { col, inp, locked } of inputs) {
      if (locked) continue;
      const now = inp.compare ? inp.compare() : inp.read();
      if (String(now ?? '') === String(inp.initial ?? '')) continue;
      const [value, cell] = encodeInput(col, inp.read(), s.row[col.id]);
      out.fields[col.id] = value;
      out.patch[col.id] = cell;
    }
    close();
    if (Object.keys(out.fields).length) on.onSave(out);
  };

  const panel = el('div', { class: 'ps-drawer ps-drawer--narrow', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'ps-qe-head' }, [
    el('div', { class: 'ps-drawer__head' }, [
      el('h2', { id: 'ps-qe-head', text: s.booking ? (s.editable ? t('Edit booking') : t('Booking')) : s.editable ? t('Edit task') : t('Task') }),
      el('button', { type: 'button', class: 'ps-icon-btn', 'aria-label': t('Close'), text: '×', onclick: () => close() }),
    ]),
    // the fields and the Files, Time and Calendar sections scroll as one: fixed sections left the fields a sliver in a short widget
    el('div', { class: 'ps-drawer__scroll' }, [
      el('form', { class: 'ps-drawer__body', onsubmit: (e) => { e.preventDefault(); if (s.editable) save(); } }, [
        s.note ? el('p', { class: 'ps-note', text: s.note }) : null,
        s.isNew ? el('p', { class: 'ps-hint ps-qe-new', text: s.booking ? t('Save keeps this new booking. Cancel removes it.') : t('Save keeps this new task. Cancel removes it.') }) : null,
        s.plan ? el('p', { class: 'ps-qe-plan', text: s.plan }) : null,
        ...fieldRows,
        extraRows.length ? el('h3', { class: 'ps-qe-more', text: t('More fields') }) : null,
        ...extraRows,
        el('button', { type: 'submit', hidden: true }),
      ]),
      filesSection(s.files),
      timeSection(s.time, on, () => close()),
      calendarSection(s.calendar, on, () => close()),
    ]),
    s.canOpenCard || s.canCopy || s.canSub ? el('div', { class: 'ps-drawer__tools' }, [
      s.canOpenCard ? el('button', { type: 'button', class: 'ps-btn', text: t('Open Grist’s card'), title: t('Every column of this row, in Grist’s record card'), onclick: () => { close(); on.onOpenCard?.(); } }) : null,
      s.canCopy ? el('button', { type: 'button', class: 'ps-btn', text: t('Duplicate'), title: t('A copy of this task, one step in Undo'), onclick: () => { close(); on.onDuplicate?.(); } }) : null,
      s.canCopy ? el('button', { type: 'button', class: 'ps-btn', text: t('Copy…'), title: t('The task on a later date, or every week or month, with its sub-tasks'), onclick: () => { close(); on.onCopy?.(); } }) : null,
      s.canSub ? el('button', { type: 'button', class: 'ps-btn', text: t('Add sub-task'), title: t('A new task under this one'), onclick: () => { close(); on.onAddSub?.(); } }) : null,
      el('span', { class: 'ps-spacer' }),
      s.canCopy ? el('button', { type: 'button', class: 'ps-btn ps-btn--danger', text: t('Delete'), title: t('Delete this task (it asks first)'), onclick: () => { close(); on.onDelete?.(); } }) : null,
    ]) : null,
    el('div', { class: 'ps-drawer__foot' }, [
      el('span', { class: 'ps-spacer' }),
      el('button', { type: 'button', class: 'ps-btn', text: s.editable ? t('Cancel') : t('Close'), onclick: () => { close(); if (s.isNew) on.onDiscard?.(); } }),
      s.editable ? el('button', { type: 'button', class: 'ps-btn ps-btn--primary', text: t('Save'), onclick: save }) : null,
    ]),
  ]);
  const scrim = el('div', { class: 'ps-scrim', onclick: () => close() });
  let closed = false;
  let release = () => {};
  function close() {
    if (closed) return;
    closed = true;
    release();
    scrim.remove();
    panel.remove();
    on.onClose?.();
  }
  host.append(scrim, panel);
  release = trapFocus(panel, close);
  (panel.querySelector('.ps-drawer__body input:not([disabled]), .ps-drawer__body select:not([disabled])') || panel.querySelector('button'))?.focus();
  return { close };
}
