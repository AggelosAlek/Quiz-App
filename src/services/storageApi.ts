import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { storage } from "../firebase";

// Keep these in step with storage.rules, which is what really enforces them
export const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"];
export const MAX_IMAGE_MB = 2;

// Uploads the picture and returns the link to save in the question
export async function uploadImage(file: File): Promise<string> {
  // a neutral name: "messi.png" would give the answer away
  const extension = file.type.replace("image/", "");
  const imageRef = ref(storage, `bios/${Date.now()}.${extension}`);

  await uploadBytes(imageRef, file, {
    contentType: file.type,
    cacheControl: "public, max-age=31536000", // never changes, so cache it a year
  });
  return getDownloadURL(imageRef);
}
