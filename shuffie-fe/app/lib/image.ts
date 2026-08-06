/**
 * Artwork is stored as a data URL alongside the deck, so it has to be
 * downscaled on the way in and kept within a per-deck budget.
 */
export const ART_MAX_W = 460;
export const ART_MAX_H = 644;
/** Characters of art JSON per deck. */
export const ART_BUDGET = 4_000_000;

const loadImage = (src: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("That file could not be read as an image."));
    img.src = src;
  });

/** Resize a picked file to fit the art box and return it as a data URL. */
export async function shrinkImage(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    const k = Math.min(1, ART_MAX_W / img.width, ART_MAX_H / img.height);
    const w = Math.max(1, Math.round(img.width * k));
    const h = Math.max(1, Math.round(img.height * k));

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("This browser could not resize that image.");
    ctx.drawImage(img, 0, 0, w, h);

    const webp = canvas.toDataURL("image/webp", 0.8);
    return webp.startsWith("data:image/webp")
      ? webp
      : canvas.toDataURL("image/jpeg", 0.82);
  } finally {
    URL.revokeObjectURL(url);
  }
}
