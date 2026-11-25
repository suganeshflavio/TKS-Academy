import type { NextConfig } from "next";

const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL || "";
let backendOrigin = "http://192.168.1.48:5000";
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
    ];
  },
};

export default nextConfig;
