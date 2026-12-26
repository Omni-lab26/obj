#!/usr/bin/env node
// Render many stills of the Talk film at once: bundle once, then one renderStill per frame.
//
//   node scripts/talk_stills.mjs <episode> <outdir> <scale> <frames…>
//   node scripts/talk_stills.mjs buffett out/stills 0.5 120 480 900
//
// Writes <outdir>/f<frame>.jpg. Use it before a render to check every scene's last frame
// and the frame where each camera move ends (VISUAL_METHOD.md, section 9).
import { bundle } from "@remotion/bundler";
import {
  openBrowser,
  renderStill,
  selectComposition,
} from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const [episode, outdir, scaleArg, ...frameArgs] = process.argv.slice(2);
const scale = Number(scaleArg);
const frames = frameArgs.map(Number);
if (
  !episode ||
  !outdir ||
  !(scale > 0) ||
  frames.length === 0 ||
  frames.some((f) => !Number.isInteger(f) || f < 0)
) {
  console.error(
    "usage: node scripts/talk_stills.mjs <episode> <outdir> <scale> <frames…>",
  );
  process.exit(1);
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const browserExecutable = "/opt/pw-browsers/chromium";
const envVariables = { REMOTION_EPISODE: episode };

console.log("bundling…");
const serveUrl = await bundle({
  entryPoint: path.join(root, "src/index.ts"),
  rootDir: root,
  publicDir: path.join(root, "public"),
  // same bundler as remotion.config.ts; the public folder is linked, not copied
  rspack: true,
  symlinkPublicDir: true,
});

const browser = await openBrowser("chrome", {
  browserExecutable,
  logLevel: "error",
});
try {
  const composition = await selectComposition({
    serveUrl,
    id: process.env.COMP ?? "Talk",
    envVariables,
    browserExecutable,
    puppeteerInstance: browser,
    logLevel: "error",
  });
  fs.mkdirSync(outdir, { recursive: true });
  for (const frame of frames) {
    if (frame >= composition.durationInFrames) {
      console.warn(
        `skip ${frame}: the film has ${composition.durationInFrames} frames`,
      );
      continue;
    }
    const output = path.join(outdir, `f${frame}.jpg`);
    await renderStill({
      serveUrl,
      composition,
      frame,
      output,
      scale,
      imageFormat: "jpeg",
      jpegQuality: 88,
      envVariables,
      browserExecutable,
      puppeteerInstance: browser,
      overwrite: true,
      logLevel: "error",
    });
    console.log(output);
  }
} finally {
  await browser.close({ silent: true });
}
