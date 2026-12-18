// Dialogs over the widget: a yes/no question, a number to type, and the focus handling every dialog
// and side panel shares.

import { el } from '../core/util.js';
import { t } from '../i18n/index.js';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Keep the keyboard inside a dialog while it is open: Tab and Shift+Tab cycle through its controls,
 * Escape closes it, and when it closes the focus goes back to where it was (the button or the bar
 * that opened it), so a keyboard or screen-reader user never lands on the page behind.
 * @returns {Function} release: call it when the dialog closes
 */
export function trapFocus(container, onEscape) {
  const before = document.activeElement;
  const onKey = (e) => {
    if (e.key === 'Escape') {
      // a field with something to undo takes the key first: data-esc="always" (a checklist item being reworded) or "clear" (a search with words in it)
      const own = document.activeElement?.closest?.('[data-esc]');
      if (own && (own.dataset.esc === 'always' || own.value)) return;
      e.preventDefault(); e.stopPropagation(); onEscape?.(); return;
    }
    if (e.key !== 'Tab') return;
    const items = [...container.querySelectorAll(FOCUSABLE)].filter((n) => n.offsetParent !== null || n === document.activeElement);
    if (!items.length) { e.preventDefault(); return; }
    const first = items[0], last = items[items.length - 1];
    if (!container.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  document.addEventListener('keydown', onKey, true);
  return () => {
    document.removeEventListener('keydown', onKey, true);
    if (before && typeof before.focus === 'function' && document.contains(before)) before.focus({ preventScroll: true });
  };
}

/**
 * A yes/no question. `items` ([main, detail] pairs) are listed under the body, such as the moves a
 * levelling proposes; `note` is a last line in muted text.
 */
export function confirmBox(host, { title, body, ok, cancel = t('Cancel'), items = null, note = null }) {
  return new Promise((resolve) => {
    const done = (v) => { release(); scrim.remove(); box.remove(); resolve(v); };
    const scrim = el('div', { class: 'ps-scrim', onclick: () => done(false) });
    const okBtn = el('button', { type: 'button', class: 'ps-btn ps-btn--primary', text: ok, onclick: () => done(true) });
    const box = el('div', { class: 'ps-dialog' + (items ? ' ps-dialog--list' : ''), role: 'alertdialog', 'aria-modal': 'true', 'aria-labelledby': 'ps-dlg-t', 'aria-describedby': 'ps-dlg-b' }, [
      el('h2', { id: 'ps-dlg-t', text: title }),
      el('p', { id: 'ps-dlg-b', text: body }),
      items?.length ? el('ul', { class: 'ps-dialog__list' }, items.map(([main, detail]) => el('li', {}, [
        el('span', { class: 'ps-dialog__item', text: main }), detail ? el('span', { class: 'ps-dialog__detail', text: detail }) : null,
      ]))) : null,
      note ? el('p', { class: 'ps-dialog__note', text: note }) : null,
      el('div', { class: 'ps-dialog__foot' }, [el('button', { type: 'button', class: 'ps-btn', text: cancel, onclick: () => done(false) }), okBtn]),
    ]);
    host.append(scrim, box);
    const release = trapFocus(box, () => done(false));
    okBtn.focus();
  });
}

/** One choice from a list, such as who is timing. Resolves the chosen value, or null when cancelled. */
export function chooseBox(host, { title, body, label, options, value = null, ok = t('OK'), cancel = t('Cancel') }) {
  return new Promise((resolve) => {
    const done = (v) => { release(); scrim.remove(); box.remove(); resolve(v); };
    const select = el('select', { id: 'ps-dlg-c', class: 'ps-input' }, options.map((o) => el('option', { value: o.value, text: o.label, selected: o.value === value })));
    const scrim = el('div', { class: 'ps-scrim', onclick: () => done(null) });
    const box = el('form', { class: 'ps-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'ps-dlg-t', 'aria-describedby': 'ps-dlg-b',
      onsubmit: (e) => { e.preventDefault(); done(select.value); } }, [
      el('h2', { id: 'ps-dlg-t', text: title }),
      el('p', { id: 'ps-dlg-b', text: body }),
      el('div', { class: 'ps-field' }, [el('label', { for: 'ps-dlg-c', text: label }), select]),
      el('div', { class: 'ps-dialog__foot' }, [
        el('button', { type: 'button', class: 'ps-btn', text: cancel, onclick: () => done(null) }),
        el('button', { type: 'submit', class: 'ps-btn ps-btn--primary', text: ok }),
      ]),
    ]);
    host.append(scrim, box);
    const release = trapFocus(box, () => done(null));
    select.focus();
  });
}

/**
 * Time logged by hand: a day, hours (quarter hours, decimals allowed) and a note. Resolves
 * {day, hours, note}, or null when cancelled.
 * @param s {title, body, day (a day number), hours, isoOf(day), dayOf(iso), ok}
 */
export function logBox(host, { title, body, day, hours = null, isoOf, dayOf: parseDay, ok = t('Log time'), cancel = t('Cancel') }) {
  return new Promise((resolve) => {
    const done = (v) => { release(); scrim.remove(); box.remove(); resolve(v); };
    const date = el('input', { type: 'date', id: 'ps-log-d', class: 'ps-input', value: isoOf(day), required: true });
    // Any amount: a step would count from the minimum and turn down 2.25 (the arrows then step by 1).
    const amount = el('input', { type: 'number', id: 'ps-log-h', class: 'ps-input ps-input--num', min: '0.01', max: '24', step: 'any', value: hours == null ? '' : String(hours), required: true });
    const note = el('input', { type: 'text', id: 'ps-log-n', class: 'ps-input', maxlength: '500' });
    const submit = () => {
      const h = Number(String(amount.value).replace(',', '.'));
      const d = parseDay(date.value);
      if (!(h > 0 && h <= 24) || d == null) { (d == null ? date : amount).focus(); return; }
      done({ day: d, hours: h, note: note.value.trim() });
    };
    const scrim = el('div', { class: 'ps-scrim', onclick: () => done(null) });
    const box = el('form', { class: 'ps-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'ps-dlg-t', 'aria-describedby': 'ps-dlg-b',
      onsubmit: (e) => { e.preventDefault(); submit(); } }, [
      el('h2', { id: 'ps-dlg-t', text: title }),
      el('p', { id: 'ps-dlg-b', text: body }),
      el('div', { class: 'ps-log' }, [
        el('div', { class: 'ps-field' }, [el('label', { for: 'ps-log-d', text: t('Day') }), date]),
        el('div', { class: 'ps-field' }, [el('label', { for: 'ps-log-h', text: t('Hours') }), amount]),
      ]),
      el('div', { class: 'ps-field' }, [el('label', { for: 'ps-log-n', text: t('Note (optional)') }), note]),
      el('div', { class: 'ps-dialog__foot' }, [
        el('button', { type: 'button', class: 'ps-btn', text: cancel, onclick: () => done(null) }),
        el('button', { type: 'submit', class: 'ps-btn ps-btn--primary', text: ok }),
      ]),
    ]);
    host.append(scrim, box);
    const release = trapFocus(box, () => done(null));
    amount.focus();
  });
}

/**
 * A whole number to type, or nothing. Resolves the number, '' when the box was emptied (no value),
 * or null when cancelled.
 */
export function numberBox(host, { title, body, label, value = null, ok = t('Save'), cancel = t('Cancel') }) {
  return new Promise((resolve) => {
    const done = (v) => { release(); scrim.remove(); box.remove(); resolve(v); };
    const read = () => { const n = parseInt(input.value, 10); return input.value.trim() === '' ? '' : Number.isInteger(n) && n > 0 ? n : null; };
    const submit = () => { const v = read(); if (v !== null) done(v); else input.focus(); };
    // Enter is handled here too: a key event without a character (some automation, some IMEs) never submits the form.
    const input = el('input', { type: 'number', id: 'ps-dlg-n', class: 'ps-input ps-input--num', min: '1', step: '1', value: value == null ? '' : String(value),
      onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); submit(); } } });
    const scrim = el('div', { class: 'ps-scrim', onclick: () => done(null) });
    const box = el('form', { class: 'ps-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'ps-dlg-t', 'aria-describedby': 'ps-dlg-b',
      onsubmit: (e) => { e.preventDefault(); submit(); } }, [
      el('h2', { id: 'ps-dlg-t', text: title }),
      el('p', { id: 'ps-dlg-b', text: body }),
      el('div', { class: 'ps-field ps-inline' }, [input, el('label', { for: 'ps-dlg-n', text: label })]),
      el('div', { class: 'ps-dialog__foot' }, [
        el('button', { type: 'button', class: 'ps-btn', text: cancel, onclick: () => done(null) }),
        el('button', { type: 'submit', class: 'ps-btn ps-btn--primary', text: ok }),
      ]),
    ]);
    host.append(scrim, box);
    const release = trapFocus(box, () => done(null));
    input.focus();
    input.select();
  });
}
