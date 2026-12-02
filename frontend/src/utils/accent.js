const ACCENTS = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#14b8a6', '#f97316'];

/**
 * Deterministic accent color per note so each card keeps a stable identity.
 */
export function accentFor(note) {
  const seed = Number(note?.id) || 0;
  return ACCENTS[seed % ACCENTS.length];
}
