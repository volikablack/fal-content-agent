# fal-content-agent

Turns a one-file **creative brief** into a finished set of generated **images
and video** through the [fal.ai](https://fal.ai) API — so a brand can go from
"here's the idea" to usable assets without hand-running a model dozens of times.

```
  brief                generate                    animate
  ─────                ────────                    ───────
  shots + shared   →   fal.ai text-to-image    →   fal.ai image-to-video
  style             │  (chain-referenced so       (selected shots only)
                    │   the subject stays
                    │   consistent)
                    └─ resume-cache: rerun skips finished shots
```

> A self-contained demo built to be read. It ships a sample brief and a sample
> output manifest, so you can see the shape of the result without a fal key.

## Two ideas that make it usable

- **Chain-referencing.** The first generated frame becomes the reference for
  every following shot, so the product/subject stays consistent across the set
  instead of drifting — the usual failure mode of shot-by-shot generation.
- **Resume-cache.** Progress is written to the manifest after *every* step. A
  re-run (or a crash mid-batch) skips everything already produced and only
  spends fal credits on what's missing — essential once a set is dozens of
  shots and clips.

## How it works

| Stage | File | What happens |
| --- | --- | --- |
| **brief** | `src/types.ts` | A Zod schema validates the brief (shots, shared style, model ids) before any API call. |
| **generate** | `src/fal.ts` | `fal.subscribe` text-to-image per shot; passing the previous frame as `image_url` conditions the next one (chain-ref). |
| **animate** | `src/fal.ts` | Shots flagged `animate` are sent through image-to-video with a short motion prompt. |
| **orchestrate** | `src/pipeline.ts` | Walks the brief, holds the chain-reference, and persists the manifest after each step (resume-cache). |

## Quick start

```bash
npm install
cp .env.example .env        # add FAL_KEY
npm start                    # uses data/sample-brief.json
npm start -- path/to/your-brief.json
```

Without a `FAL_KEY` the agent just prints the planned shot list, so the flow is
safe to inspect dry.

## Tech

TypeScript · Node.js · [`@fal-ai/client`](https://github.com/fal-ai/fal-js) · Zod

## License

MIT
