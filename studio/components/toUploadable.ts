const HEIC = /\.(heic|heif)$/i;
const QUALITY = 0.95;

async function decodeInBrowser(file: File) {
  const picture = await createImageBitmap(file);
  const canvas = new OffscreenCanvas(picture.width, picture.height);
  canvas.getContext("2d")?.drawImage(picture, 0, 0);
  picture.close();
  return canvas.convertToBlob({ type: "image/jpeg", quality: QUALITY });
}

async function decodeWithLibrary(file: File) {
  const { heicTo } = await import("heic-to");
  return heicTo({ blob: file, type: "image/jpeg", quality: QUALITY });
}

export async function toUploadable(file: File) {
  if (!HEIC.test(file.name) && !/^image\/hei[cf]/.test(file.type)) return file;
  const picture = await decodeInBrowser(file).catch(() => decodeWithLibrary(file));
  return new File([picture], file.name.replace(HEIC, ".jpg"), { type: "image/jpeg" });
}
