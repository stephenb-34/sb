import { execFile } from "node:child_process";
import { copyFile, stat } from "node:fs/promises";
import { promisify } from "node:util";
import ffmpeg from "ffmpeg-static";
import sharp from "sharp";

const run = promisify(execFile);

const LARGEST = 24 * 1024 * 1024;
const TARGET_BITS = 20 * 1024 * 1024 * 8;
const BEST_BITRATE = 8_000_000;
const LONGEST_SIDE = 1920;
const NEARLY_BLACK = 10;
const TO_STANDARD_RANGE =
  "zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv";

const quietly = (...options) => run(ffmpeg, ["-hide_banner", "-v", "error", "-y", ...options], { maxBuffer: 1 << 26 });

async function inspect(file) {
  const report = await run(ffmpeg, ["-hide_banner", "-i", file]).then(
    ({ stderr }) => stderr,
    ({ stderr }) => stderr,
  );
  const [, hours, minutes, seconds] = report.match(/Duration: (\d+):(\d+):([\d.]+)/) ?? [];
  const video = report.match(/Stream #.*Video: .*/)?.[0];
  if (!hours || !video) throw new Error("One of the uploaded videos cannot be read");
  const [, width, height] = video.match(/, (\d{2,5})x(\d{2,5})/).map(Number);
  return {
    duration: Number(hours) * 3600 + Number(minutes) * 60 + Number(seconds),
    bright: /arib-std-b67|smpte2084/.test(video),
    ready: /Video: h264/.test(video) && /yuv420p[(,]/.test(video) && !/rotation of/.test(report),
    longest: Math.max(width, height),
  };
}

export async function transcode(source, movie, poster) {
  const { duration, bright, ready, longest } = await inspect(source);
  const { size } = await stat(source);
  const wrapped = ["-an", "-sn", "-dn", "-map_metadata", "-1", "-movflags", "+faststart", "-f", "mp4", movie];

  if (ready && longest <= LONGEST_SIDE && size < LARGEST) {
    await quietly("-i", source, "-map", "0:v:0", "-c", "copy", ...wrapped);
  } else {
    const ceiling = Math.round(Math.min(BEST_BITRATE, TARGET_BITS / Math.max(duration, 1)));
    const fit = `scale=w='min(${LONGEST_SIDE},iw)':h='min(${LONGEST_SIDE},ih)':force_original_aspect_ratio=decrease:force_divisible_by=2`;
    const filters = [fit, ...(bright ? [TO_STANDARD_RANGE] : []), "format=yuv420p"].join(",");
    const quality = ["-c:v", "libx264", "-preset", "fast", "-crf", "21", "-fpsmax", "30"];
    const limits = ["-maxrate", String(ceiling), "-bufsize", String(ceiling * 2)];
    await quietly("-i", source, "-map", "0:v:0", "-vf", filters, ...quality, ...limits, ...wrapped);
  }

  const made = await stat(movie);
  if (made.size > LARGEST) throw new Error("One of the uploaded videos is too long. Trim it to a few minutes");

  await quietly("-i", movie, "-frames:v", "1", "-f", "image2", "-update", "1", poster);
  const { channels } = await sharp(poster).stats();
  const brightness = channels.reduce((sum, { mean }) => sum + mean, 0) / channels.length;
  if (brightness > NEARLY_BLACK || duration < 2) return;
  const later = `${poster}.later.png`;
  await quietly("-ss", "1", "-i", movie, "-frames:v", "1", "-f", "image2", "-update", "1", later);
  await copyFile(later, poster);
}
