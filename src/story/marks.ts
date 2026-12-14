/** A heart marks a flirt. Friendly choices stay plain. */
export function withTone(label: string, tone: { flirt?: boolean }): string {
  if (tone.flirt) return `♥ ${label}`;
  return label;
}
