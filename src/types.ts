import { z } from "zod";

/** One shot in a content set: a still, optionally animated into a clip. */
export const ShotSchema = z.object({
  id: z.string(),
  prompt: z.string(),
  animate: z.boolean().default(false),
  motion: z.string().optional(), // image-to-video motion description
});
export type Shot = z.infer<typeof ShotSchema>;

/** A creative brief — the only input the pipeline needs. */
export const BriefSchema = z.object({
  project: z.string(),
  style: z.string(), // shared look appended to every prompt for consistency
  imageModel: z.string().default("fal-ai/flux/dev"),
  videoModel: z
    .string()
    .default("fal-ai/kling-video/v1.6/standard/image-to-video"),
  shots: z.array(ShotSchema).min(1),
});
export type Brief = z.infer<typeof BriefSchema>;

export const AssetSchema = z.object({
  shotId: z.string(),
  image: z.string().optional(), // generated image URL
  video: z.string().optional(), // generated video URL
});
export type Asset = z.infer<typeof AssetSchema>;

export const ManifestSchema = z.object({
  project: z.string(),
  createdAt: z.string(),
  assets: z.array(AssetSchema),
});
export type Manifest = z.infer<typeof ManifestSchema>;
