// Base URL for the backend API.
const API = process.env.NEXT_PUBLIC_API_URL;

/** Returns the saved JWT token from browser storage. */
export function getToken() {
  return localStorage.getItem("token");
}

/** Builds HTTP headers with JSON content type and an optional JWT authorization header. */
export function authHeaders() {
  const token = getToken();
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

/** Resizes and converts an image to WebP before uploading. */
async function compressImage(file: File, maxWidth = 1200, quality = 0.8): Promise<File> {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;
      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      canvas.getContext("2d")!.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => resolve(blob ? new File([blob], file.name, { type: "image/webp" }) : file),
        "image/webp",
        quality
      );
    };
    img.onerror = () => { URL.revokeObjectURL(url); resolve(file); };
    img.src = url;
  });
}

/** Uploads a compressed image using a presigned URL and returns its public URL. */
export async function uploadImage(file: File): Promise<string> {
  const compressed = await compressImage(file);
  const { presignedUrl, fileUrl } = await fetch(`${API}/upload/presign`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ filename: compressed.name, contentType: compressed.type }),
  }).then((r) => r.json());

  await fetch(presignedUrl, {
    method: "PUT",
    headers: { "Content-Type": compressed.type },
    body: compressed,
  });

  return fileUrl;
}
