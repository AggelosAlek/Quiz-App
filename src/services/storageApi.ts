import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { storage } from "../firebase";

// Keep these in step with storage.rules, which is what really enforces them
export const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"];
export const MAX_IMAGE_MB = 2;

// Uploads are shrunk first, so questions open faster
const MAX_IMAGE_SIDE = 1600; // px, enough to keep the text in a bio sharp
const WEBP_QUALITY = 0.85; // 0 to 1

// Redraws the picture smaller, as WebP. Keeps the original if that isn't lighter.
export async function shrinkImage(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error("The image couldn't be read. Try another file");
  });
  // Math.min(1, ...): never make a small picture bigger
  const scale = Math.min(
    1,
    MAX_IMAGE_SIDE / Math.max(bitmap.width, bitmap.height),
  );

  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  if (context) {
    context.imageSmoothingQuality = "high";
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  }
  bitmap.close();
  if (!context) return file;

  const shrunk = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/webp", WEBP_QUALITY),
  );
  return shrunk && shrunk.size < file.size ? shrunk : file;
}

// Uploads the picture and returns the link to save in the question
export async function uploadImage(file: File): Promise<string> {
  const image = await shrinkImage(file);

  // a neutral name: "messi.png" would give the answer away
  const extension = image.type.replace("image/", "");
  const imageRef = ref(storage, `bios/${Date.now()}.${extension}`);

  await uploadBytes(imageRef, image, {
    contentType: image.type,
    cacheControl: "public, max-age=31536000", // never changes, so cache it a year
  });
  return getDownloadURL(imageRef);
}
