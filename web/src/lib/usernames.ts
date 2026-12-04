// The other ways the same username is often written: « jeanne42 », « jeanne.42 », « jeanne_42 ».

const SEPARATORS = ['', '.', '_', '-'];

/** A username's parts: cut at its separators, else where letters meet digits. */
function parts(username: string): string[] {
  const cut = username.split(/[._-]+/).filter(Boolean);
  if (cut.length > 1) return cut;
  return username.match(/\p{L}+|\p{N}+|[^\p{L}\p{N}]+/gu) ?? [];
}

/** The username's variants (its parts glued, or joined by a dot, an underscore or a hyphen),
 * without itself nor those already `known`. Sites don't tell cases apart: neither do we. */
export function usernameVariants(username: string, known: string[] = []): string[] {
  const value = username.trim();
  const pieces = parts(value);
  if (pieces.length < 2 || pieces.length > 4) return [];
  const taken = new Set([value, ...known].map((name) => name.trim().toLowerCase()));
  return SEPARATORS.map((separator) => pieces.join(separator)).filter(
    (variant) => !taken.has(variant.toLowerCase()),
  );
}
