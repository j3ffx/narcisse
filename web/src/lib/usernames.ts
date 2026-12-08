// The other ways the same username is often written: « jeanne42 », « jeanne.42 », « jeanne_42 ».

const SEPARATORS = ['', '.', '_', '-'];

// Extensions that make « jeanne.obj » read as a file name: a web search for it finds files.
// The same list as `FILE_EXTENSIONS` in `modules/searxng.py`.
const FILE_EXTENSIONS = new Set(
  (
    '3ds 7z apk avi blend bmp csv dae doc docx exe fbx gif glb gltf gz ico iso jpeg jpg json ' +
    'mkv mov mp3 mp4 mtl obj pdf png ppt pptx rar stl svg tar tif tiff txt wav webp xls xlsx ' +
    'xml zip'
  ).split(' '),
);

/** Whether a username reads as a file name (« jeanne.obj »). */
export function looksLikeFile(username: string): boolean {
  const dot = username.lastIndexOf('.');
  return dot > 0 && FILE_EXTENSIONS.has(username.slice(dot + 1).toLowerCase());
}

/** A username's parts: cut at its separators, else where letters meet digits. */
function parts(username: string): string[] {
  const cut = username.split(/[._-]+/).filter(Boolean);
  if (cut.length > 1) return cut;
  return username.match(/\p{L}+|\p{N}+|[^\p{L}\p{N}]+/gu) ?? [];
}

/** The username's variants (its parts glued, or joined by a dot, an underscore or a hyphen),
 * without itself nor those already `known`, nor one that reads as a file name. Sites don't
 * tell cases apart: neither do we. */
export function usernameVariants(username: string, known: string[] = []): string[] {
  const value = username.trim();
  const pieces = parts(value);
  if (pieces.length < 2 || pieces.length > 4) return [];
  const taken = new Set([value, ...known].map((name) => name.trim().toLowerCase()));
  return SEPARATORS.map((separator) => pieces.join(separator)).filter(
    (variant) => !taken.has(variant.toLowerCase()) && !looksLikeFile(variant),
  );
}
