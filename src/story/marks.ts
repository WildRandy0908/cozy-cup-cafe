/** Heart on a flirt, smiley on a friendly choice. Everywhere a choice is shown. */
export function withTone(label: string, tone: { flirt?: boolean; delta?: number }): string {
  if (tone.flirt) return `♥ ${label}`;
  if ((tone.delta ?? 0) > 0) return `☺ ${label}`;
  return label;
}
