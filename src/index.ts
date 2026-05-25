import fs from "node:fs";
import { BriefSchema } from "./types";
import { run } from "./pipeline";

async function main() {
  const file = process.argv[2] ?? "data/sample-brief.json";
  const brief = BriefSchema.parse(JSON.parse(fs.readFileSync(file, "utf8")));

  if (!process.env.FAL_KEY) {
    console.error("FAL_KEY not set (see .env.example) — printing the plan only:\n");
    for (const s of brief.shots) {
      console.log(`- ${s.id}: ${s.prompt}${s.animate ? "  [+video]" : ""}`);
    }
    return;
  }

  const manifest = await run(brief);
  console.log(`\nDone — ${manifest.assets.length} shots written to output/`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
