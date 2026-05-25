import fs from "node:fs";
import path from "node:path";
import { Brief, Manifest, Asset } from "./types";
import { textToImage, imageToVideo } from "./fal";

const OUT_DIR = "output";

const slug = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const manifestPath = (project: string) =>
  path.join(OUT_DIR, `${slug(project)}-manifest.json`);

function loadManifest(project: string): Manifest {
  const p = manifestPath(project);
  if (fs.existsSync(p)) return JSON.parse(fs.readFileSync(p, "utf8"));
  return { project, createdAt: new Date().toISOString(), assets: [] };
}

function saveManifest(m: Manifest): void {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(manifestPath(m.project), JSON.stringify(m, null, 2));
}

/**
 * Runs the full set. Two ideas do the heavy lifting:
 *  - chain-ref: the first generated image becomes the reference for the rest,
 *    so the subject is consistent across shots.
 *  - resume-cache: progress is written after every step, so a re-run (or a
 *    crash mid-generation) skips everything already produced and only spends
 *    fal credits on what's missing.
 */
export async function run(brief: Brief): Promise<Manifest> {
  const manifest = loadManifest(brief.project);
  const done = new Map(manifest.assets.map((a) => [a.shotId, a]));
  let refImage: string | undefined;

  for (const shot of brief.shots) {
    const existing = done.get(shot.id);

    // fully produced already → skip (and adopt its image as the chain-ref)
    if (existing?.image && (!shot.animate || existing.video)) {
      console.log(`✓ ${shot.id} cached`);
      refImage ??= existing.image;
      continue;
    }

    const asset: Asset = existing ?? { shotId: shot.id };

    if (!asset.image) {
      const prompt = `${shot.prompt}. ${brief.style}`;
      console.log(`→ ${shot.id} text-to-image${refImage ? " (chain-ref)" : ""}`);
      asset.image = await textToImage(brief.imageModel, prompt, refImage);
    }
    refImage ??= asset.image; // lock the look from the first frame on

    if (shot.animate && !asset.video) {
      console.log(`→ ${shot.id} image-to-video`);
      asset.video = await imageToVideo(
        brief.videoModel,
        asset.image,
        shot.motion ?? "subtle, cinematic motion",
      );
    }

    done.set(shot.id, asset);
    manifest.assets = [...done.values()];
    saveManifest(manifest); // persist after every step → resumable
  }

  return manifest;
}
