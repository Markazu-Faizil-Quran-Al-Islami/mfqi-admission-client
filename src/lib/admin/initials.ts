// The initial shown in place of a photo (docs/02 → "One application": "the photo, or the
// initials when there is none"): the first letter of the name, by grapheme, so a Bengali letter
// with its vowel sign stays whole. One letter: two Bengali letters side by side read as a word.
export function initials(name: string): string {
  const seg = new Intl.Segmenter("bn", { granularity: "grapheme" });
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 1)
    .map((w) => seg.segment(w)[Symbol.iterator]().next().value?.segment ?? "")
    .join("");
}
