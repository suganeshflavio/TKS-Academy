import type { NextConfig } from "next";

const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL || "https://tks-backend-mauve.vercel.app/api";
let backendOrigin = "https://tks-backend-mauve.vercel.app";
try {
  if (apiBase) {
    backendOrigin = new URL(apiBase).origin;
  }
} catch {
  backendOrigin = apiBase.replace(/\/api\/?$/, "");
}

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/uploads/:path*",
        destination: `${backendOrigin}/uploads/:path*`,
      },
      {
        source: "/api/uploads/:path*",
        destination: `${backendOrigin}/api/uploads/:path*`,
      },
    ];
  },
};

export default nextConfig;
