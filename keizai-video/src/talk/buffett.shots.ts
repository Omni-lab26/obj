import script from "./buffett.lines.json";
import { Shot } from "./shots";

// Episode "buffett": how Buffett designed his fortune to end.
// The real scenes are not written yet. Until then each section of the script
// (the letter of its line ids: a, b, c …) gets one plain paper scene, so the
// episode builds and times correctly whatever the ids are.
// For the scene items and a worked example, see scenedemo.shots.ts and Scene.tsx.

const sections = new Map<string, string[]>();
for (const { id } of script.lines) {
  const key = id.replace(/\d+$/, "");
  sections.set(key, [...(sections.get(key) ?? []), id]);
}

export const BUFFETT_SHOTS: Shot[] = Array.from(
  sections,
  ([key, lines], i) => ({
    lines,
    overlay: i === sections.size - 1 ? { kind: "end" as const } : undefined,
    scene: {
      bg: "paper" as const,
      items: [
        {
          kind: "lower" as const,
          label: "仮の場面",
          text: `セクション ${key}（${lines[0]}〜${lines[lines.length - 1]}）`,
          x: 120,
          y: 480,
        },
      ],
    },
  }),
);
