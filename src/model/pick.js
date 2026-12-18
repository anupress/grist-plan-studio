// The search above a long list in the edit window (Parent task, Depends on, any Reference column with plenty of rows). Pure: tests/pick.test.mjs.

/** The options a list must have before it gets a search box. */
export const SEARCH_FROM = 8;

/** Text as a search sees it: no accents, no capitals, no outer spaces ("Café" matches "cafe"). */
export const fold = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

/**
 * The options a search leaves: those whose label holds every word typed, in any order ("page prod" finds "Product page"), and always the
 * ones in `keep` (what is chosen already stays in view). An empty search leaves them all.
 * @param items  [[value, label], ...]
 * @param keep   Set of values (as strings)
 */
export function filterOptions(items, query, keep = new Set()) {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (!words.length) return items;
  return items.filter(([value, label]) => keep.has(String(value)) || words.every((w) => fold(label).includes(w)));
}
