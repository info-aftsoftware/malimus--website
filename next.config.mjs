import { PHASE_DEVELOPMENT_SERVER } from "next/constants.js";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  turbopack: {
    root: import.meta.dirname,
  },
};

export default function config(phase) {
  if (phase !== PHASE_DEVELOPMENT_SERVER) return nextConfig;

  // Yalnızca "next dev" sırasında: /admin/ adresi public/admin/index.html'i açsın.
  // Canlı sitede bu işi Apache/LiteSpeed (DirectoryIndex index.html) yapar.
  return {
    ...nextConfig,
    async rewrites() {
      return [{ source: "/admin", destination: "/admin/index.html" }];
    },
  };
}
