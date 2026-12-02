export const MAX_PRODUCT_IMAGES = 8;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export type AllowedImageMimeType = (typeof ALLOWED_IMAGE_MIME_TYPES)[number];

const MIME_TO_EXT: Record<AllowedImageMimeType, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export function isAllowedImageType(mimeType: string): mimeType is AllowedImageMimeType {
  return (ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(mimeType);
}

export function getImageExtension(mimeType: AllowedImageMimeType): string {
  return MIME_TO_EXT[mimeType];
}

export interface CompressedImageResult {
  file: File;
  extension: string;
}

/**
 * Compresses an image file in the browser using an offscreen canvas before upload.
 * Caps dimensions at 1600px while preserving aspect ratio and ensures final size <= 5 MB.
 */
export async function compressProductImage(file: File): Promise<CompressedImageResult> {
  if (!isAllowedImageType(file.type)) {
    throw new Error('Only JPEG, PNG, and WebP images are supported.');
  }

  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error(`"${file.name}" exceeds the 5 MB file size limit.`);
  }

  const bitmap = await createImageBitmap(file);
  try {
    const maxDim = 1600;
    let { width, height } = bitmap;

    if (width > maxDim || height > maxDim) {
      if (width >= height) {
        height = Math.round((height * maxDim) / width);
        width = maxDim;
      } else {
        width = Math.round((width * maxDim) / height);
        height = maxDim;
      }
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Browser canvas is unavailable for image compression.');
    }

    ctx.drawImage(bitmap, 0, 0, width, height);

    const targetMime: AllowedImageMimeType = file.type;
    const quality = targetMime === 'image/png' ? undefined : 0.82;

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, targetMime, quality),
    );

    if (!blob) {
      throw new Error(`Failed to compress "${file.name}".`);
    }

    const chosenBlob = blob.size <= file.size ? blob : file;
    if (chosenBlob.size > MAX_IMAGE_BYTES) {
      throw new Error(`"${file.name}" is still over 5 MB after compression.`);
    }

    const ext = getImageExtension(targetMime);
    const compressedFile =
      chosenBlob === file
        ? file
        : new File([chosenBlob], `${crypto.randomUUID()}.${ext}`, {
            type: targetMime,
          });

    return { file: compressedFile, extension: ext };
  } finally {
    bitmap.close();
  }
}
