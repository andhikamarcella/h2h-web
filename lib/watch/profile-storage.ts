export interface CustomProfileOverride {
  name?: string;
  avatarDataUrl?: string;
}

/**
 * Resizes and center-crops any selected local device photo into a lightweight square data URL
 * so custom profile avatars persist reliably offline in localStorage/WebView storage on phones & desktops.
 */
export function compressProfilePhotoFile(
  file: File,
  maxSize = 320,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const minSide = Math.min(img.naturalWidth || maxSize, img.naturalHeight || maxSize);
        const sx = Math.max(0, Math.floor(((img.naturalWidth || minSide) - minSide) / 2));
        const sy = Math.max(0, Math.floor(((img.naturalHeight || minSide) - minSide) / 2));

        const canvas = document.createElement("canvas");
        canvas.width = maxSize;
        canvas.height = maxSize;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          reject(new Error("Canvas unavailable"));
          return;
        }
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, maxSize, maxSize);
        URL.revokeObjectURL(objectUrl);

        // Prefer compact WebP with automatic JPEG fallback for older Android WebViews
        let out = canvas.toDataURL("image/webp", 0.86);
        if (!out.startsWith("data:image/webp")) {
          out = canvas.toDataURL("image/jpeg", 0.86);
        }
        resolve(out);
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        reject(err);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Could not load selected image"));
    };
    img.src = objectUrl;
  });
}
