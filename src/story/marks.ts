/** Heart on a flirt. Smiley on a friendly scene choice. Texts keep the heart only. */
export function withTone(label: string, tone: { flirt?: boolean; delta?: number }, where: "scene" | "text" = "scene"): string {
  if (tone.flirt) return `♥ ${label}`;
  if (where === "scene" && (tone.delta ?? 0) > 0) return `☺ ${label}`;
  return label;
}
