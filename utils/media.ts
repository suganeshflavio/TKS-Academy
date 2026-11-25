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
 * Resolves a relative image URL to an absolute URL pointing to the backend origin.
 */
export function resolveMediaUrl(rawUrl: string): string {
  if (!rawUrl || typeof rawUrl !== "string") return "";

  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed === "undefined" || trimmed === "null") return "";

  // Already an absolute URL or data / blob URI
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
