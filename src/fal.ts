import { fal } from "@fal-ai/client";

fal.config({ credentials: process.env.FAL_KEY });

/**
 * Text-to-image. When `refImageUrl` is passed, the call is conditioned on a
 * previous frame (chain-referencing) so the subject stays consistent across
 * the whole set instead of drifting shot to shot.
 */
export async function textToImage(
  model: string,
  prompt: string,
  refImageUrl?: string,
): Promise<string> {
  const input: Record<string, unknown> = {
    prompt,
    image_size: "square_hd",
    num_images: 1,
  };
  if (refImageUrl) {
    input.image_url = refImageUrl; // condition on the reference frame
    input.strength = 0.65; // keep composition freedom, hold identity
  }

  const result = await fal.subscribe(model, { input });
  const url = (result.data as any)?.images?.[0]?.url;
  if (!url) throw new Error(`No image returned from ${model}`);
  return url;
}

/** Image-to-video: animate a still with a short motion prompt. */
export async function imageToVideo(
  model: string,
  imageUrl: string,
  motion: string,
): Promise<string> {
  const result = await fal.subscribe(model, {
    input: { image_url: imageUrl, prompt: motion, duration: "5" },
  });
  const url = (result.data as any)?.video?.url;
  if (!url) throw new Error(`No video returned from ${model}`);
  return url;
}
