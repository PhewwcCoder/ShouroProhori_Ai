import { bundle } from "@remotion/bundler";
import {
  openBrowser,
  renderMedia,
  renderStill,
  selectComposition,
} from "@remotion/renderer";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
process.chdir(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const args = process.argv.slice(2);
const option = (key) =>
  args.includes(key) ? args[args.indexOf(key) + 1] : undefined;
const stills = args.includes("--stills");
const pictureOnly = args.includes("--picture");
const propFile = option("--props");
const inputProps = {
  ...(propFile ? JSON.parse(readFileSync(propFile, "utf8")) : {}),
  ...(pictureOnly ? { pictureOnly: true } : {}),
};
const out = resolve(
  option("--out") ?? "output/ShouroProhori-" + Date.now() + ".mp4",
);
if (!stills && existsSync(out))
  throw new Error("Choose a new output filename: " + out);
mkdirSync(dirname(out), { recursive: true });
const localChrome =
  process.platform === "win32"
    ? "C:/Program Files/Google/Chrome/Application/chrome.exe"
    : "";
const browserExecutable =
  process.env.REMOTION_BROWSER ||
  (existsSync(localChrome) ? localChrome : undefined);
const serveUrl = await bundle({ entryPoint: resolve("src/index.ts") });
const browser = await openBrowser("chrome", { browserExecutable });
try {
  const common = {
    serveUrl,
    puppeteerInstance: browser,
    inputProps,
    browserExecutable,
    timeoutInMilliseconds: 120000,
  };
  const composition = await selectComposition({
    ...common,
    id: "ShouroProhori",
  });
  if (stills) {
    const dir = resolve(option("--dir") ?? "output/preview");
    mkdirSync(dir, { recursive: true });
    for (const second of (
      option("--seconds") ??
      "0,8,20,28,45,51,54,57,62,70,92,99,105,111,118,124,130,135,142,162,174,178.9"
    )
      .split(",")
      .map(Number)) {
      await renderStill({
        ...common,
        composition,
        frame: Math.round(second * 30),
        scale: 0.5,
        output: resolve(dir, "s" + second + ".png"),
      });
    }
  } else {
    let reported = -1;
    await renderMedia({
      ...common,
      composition,
      codec: "h264",
      imageFormat: "jpeg",
      jpegQuality: 93,
      pixelFormat: "yuv420p",
      crf: 18,
      x264Preset: "veryfast",
      audioCodec: "aac",
      audioBitrate: "256k",
      sampleRate: 48000,
      muted: pictureOnly,
      outputLocation: out,
      concurrency: Number(process.env.FILM_WORKERS || 3),
      onProgress: ({ progress }) => {
        let p = Math.floor(progress * 20);
        if (p > reported) {
          reported = p;
          console.log(5 * p + "%");
        }
      },
    });
    console.log(out);
  }
} finally {
  await browser.close({ silent: true });
}
