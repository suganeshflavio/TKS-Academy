/**
 * Utility functions to extract and resolve media (image) URLs from API responses and HTML.
 */

export function extractImageUrlFromResponse(response: unknown): string {
  if (!response) return "";

  if (typeof response === "string") {
    const trimmed = response.trim();
    if (trimmed && trimmed !== "undefined" && trimmed !== "null") {
      return trimmed;
    }
    return "";
  }

  if (typeof response !== "object") {
    return "";
  }

  const res = response as Record<string, unknown>;

  const candidateKeys = [
    "url",
    "imageUrl",
    "image_url",
    "fileUrl",
    "file_url",
    "secure_url",
    "location",
    "path",
    "link",
    "image",
    "uri",
  ];

  // 1. Direct candidate keys on response
  for (const key of candidateKeys) {
    const val = res[key];
    if (typeof val === "string" && val.trim() && val !== "undefined" && val !== "null") {
      return val.trim();
    }
  }

  // 2. Check res.data
  if (res.data) {
    if (typeof res.data === "string" && res.data.trim() && res.data !== "undefined" && res.data !== "null") {
      return res.data.trim();
    }

    if (typeof res.data === "object" && res.data !== null && !Array.isArray(res.data)) {
      const dataObj = res.data as Record<string, unknown>;
      for (const key of candidateKeys) {
        const val = dataObj[key];
        if (typeof val === "string" && val.trim() && val !== "undefined" && val !== "null") {
          return val.trim();
        }
      }

      // Check nested objects inside data
      for (const nestedKey of ["file", "image", "upload", "result", "data"]) {
        if (dataObj[nestedKey] && typeof dataObj[nestedKey] === "object" && !Array.isArray(dataObj[nestedKey])) {
          const nested = dataObj[nestedKey] as Record<string, unknown>;
          for (const key of candidateKeys) {
            const val = nested[key];
            if (typeof val === "string" && val.trim() && val !== "undefined" && val !== "null") {
              return val.trim();
            }
          }
        }
      }

      // Check filename or key in data
      if (typeof dataObj.filename === "string" && dataObj.filename.trim()) {
        return `/uploads/${dataObj.filename.trim()}`;
      }
      if (typeof dataObj.key === "string" && dataObj.key.trim()) {
        return `/uploads/${dataObj.key.trim()}`;
      }
    }
  }

  // 3. Check res.file, res.image, res.result
  for (const containerKey of ["file", "image", "upload", "result", "payload"]) {
    if (res[containerKey] && typeof res[containerKey] === "object" && !Array.isArray(res[containerKey])) {
      const container = res[containerKey] as Record<string, unknown>;
      for (const key of candidateKeys) {
        const val = container[key];
        if (typeof val === "string" && val.trim() && val !== "undefined" && val !== "null") {
          return val.trim();
        }
      }
      if (typeof container.filename === "string" && container.filename.trim()) {
        return `/uploads/${container.filename.trim()}`;
      }
    }
  }

  // 4. Check res.filename
  if (typeof res.filename === "string" && res.filename.trim()) {
    return `/uploads/${res.filename.trim()}`;
  }

  return "";
}

/**
 * Resolves an image URL to an accessible URL.
 * Handles:
 * - Backend responses returning dummy "http://localhost:5000" when deployed on Vercel/production
 * - Relative paths like "/uploads/..." or "/api/uploads/..."
 * - Windows-style backslashes
 */
export function resolveMediaUrl(rawUrl: string): string {
  if (!rawUrl || typeof rawUrl !== "string") return "";

  let trimmed = rawUrl.trim();
  if (!trimmed || trimmed === "undefined" || trimmed === "null") return "";

  const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL || "";
  let backendOrigin = "";

  if (apiBase) {
    try {
      const parsed = new URL(apiBase, typeof window !== "undefined" ? window.location.origin : "http://localhost:3000");
      backendOrigin = parsed.origin;
    } catch {
      backendOrigin = apiBase.replace(/\/api\/?$/, "");
    }
  }

  // If backend returned a localhost / 127.0.0.1 dummy host (common when deployed on Vercel without BACKEND_URL set),
  // replace it with the active backend origin from NEXT_PUBLIC_API_BASE_URL.
  if (
    backendOrigin &&
    !backendOrigin.includes("localhost:5000") &&
    !backendOrigin.includes("127.0.0.1:5000")
  ) {
    trimmed = trimmed
      .replace(/^https?:\/\/(localhost|127\.0\.0\.1):5000/i, backendOrigin)
      .replace(/^https?:\/\/(localhost|127\.0\.0\.1):3000/i, backendOrigin);
  }

  // If it's already an absolute URL (e.g. S3, Cloudinary, or correctly pointed backend)
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:") ||
    trimmed.startsWith("//")
  ) {
    return trimmed;
  }

  // Convert Windows backslashes
  const normalizedPath = trimmed.replace(/\\/g, "/");
  const pathWithSlash = normalizedPath.startsWith("/") ? normalizedPath : `/${normalizedPath}`;

  if (backendOrigin) {
    return `${backendOrigin}${pathWithSlash}`;
  }

  return pathWithSlash;
}

/**
 * Rewrites any relative src attributes in HTML <img> tags to their resolved backend URLs.
 */
export function normalizeHtmlMediaUrls(html: string): string {
  if (!html || typeof html !== "string") return "";

  return html.replace(/<img\b([^>]*?)\bsrc=(["'])(.*?)\2([^>]*?)>/gi, (match, before, quote, src, after) => {
    const resolved = resolveMediaUrl(src);
    return `<img${before}src=${quote}${resolved || src}${quote}${after}>`;
  });
}
