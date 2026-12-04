// Client-side profile photo preparation: centre-crop to a square, resize to
// at most 512px, and encode as JPEG so the upload stays far under the 2MB
// limit even from a large phone photo.
export async function prepareProfilePhoto(file: File): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = url;
    });
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    const sx = (img.naturalWidth - side) / 2;
    const sy = (img.naturalHeight - side) / 2;
    const target = Math.min(512, side);
    const canvas = document.createElement("canvas");
    canvas.width = target;
    canvas.height = target;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas is not available");
    ctx.drawImage(img, sx, sy, side, side, 0, 0, target, target);

    let quality = 0.85;
    let blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", quality),
    );
    while (blob && blob.size > 2 * 1024 * 1024 && quality > 0.4) {
      quality -= 0.15;
      blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", quality),
      );
    }
    if (!blob) throw new Error("Could not process that photo");
    return blob;
  } finally {
    URL.revokeObjectURL(url);
  }
}
