// Fetches the newest full and lite releases of the app from GitHub and writes
// the version the landing renders. Runs before `astro build` so a Vercel
// rebuild (triggered by the app release) picks up the new version without a
// manual edit. On any failure the committed JSON stays in place.
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const REPO = "ASSSIE-SAS/qr-libre";
const OUTPUT = join(process.cwd(), "src/content/latest-release.json");
const FULL_TAG = /^v(\d+\.\d+\.\d+)-android$/;
const LITE_TAG = /^v(\d+\.\d+\.\d+)-lite-android$/;

const compare = (left, right) => {
  const a = left.split(".").map(Number);
  const b = right.split(".").map(Number);
  for (let index = 0; index < Math.max(a.length, b.length); index += 1) {
    const difference = (a[index] ?? 0) - (b[index] ?? 0);
    if (difference !== 0) return difference;
  }
  return 0;
};

const pickLatest = (releases, pattern) => {
  const matches = releases
    .map((release) => {
      const match = pattern.exec(release.tag_name ?? "");
      return match ? { release, version: match[1] } : null;
    })
    .filter(Boolean)
    .sort((left, right) => compare(right.version, left.version));
  return matches[0] ?? null;
};

const apkUrl = (release) =>
  release.assets?.find((asset) => asset.name?.endsWith(".apk"))?.browser_download_url ??
  "";

try {
  const response = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=30`, {
    headers: { Accept: "application/vnd.github+json", "User-Agent": "qr-libre-landing" }
  });
  if (!response.ok) throw new Error(`GitHub API ${response.status}`);
  const releases = await response.json();

  const full = pickLatest(releases, FULL_TAG);
  const lite = pickLatest(releases, LITE_TAG);
  if (!full || !lite) throw new Error("missing full or lite release");

  const fullUrl = apkUrl(full.release);
  const liteUrl = apkUrl(lite.release);
  if (!fullUrl || !liteUrl) throw new Error("missing APK asset");

  const payload = {
    version: full.version,
    publishedAt: (full.release.published_at ?? "").slice(0, 10),
    fullUrl,
    liteUrl
  };
  await writeFile(OUTPUT, `${JSON.stringify(payload, null, 2)}\n`);
  console.log(`latest release: ${full.version}`);
} catch (error) {
  const current = await readFile(OUTPUT, "utf8").catch(() => "");
  console.warn(`keeping the committed release (${error.message}); current=${current.trim()}`);
}
