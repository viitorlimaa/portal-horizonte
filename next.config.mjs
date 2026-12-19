import allowedImageHosts from "./lib/api/allowed-image-hosts.json" with { type: "json" };

/** @type {import('next').NextConfig} */
const imageBase = process.env.NEWS_IMAGE_BASE_URL;
let imageBasePattern;
if (imageBase) {
  try {
    const imageUrl = new URL(imageBase);
    if (imageUrl.protocol === "https:")
      imageBasePattern = {
        protocol: "https",
        hostname: imageUrl.hostname,
        ...(imageUrl.port ? { port: imageUrl.port } : {}),
        pathname: `${imageUrl.pathname.replace(/\/+$/, "")}/**`,
      };
  } catch {}
}

const nextConfig = {
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Strict-Transport-Security", value: "max-age=63072000" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
  images: {
    remotePatterns: [
      ...allowedImageHosts.map((hostname) => ({ protocol: "https", hostname })),
      ...(imageBasePattern ? [imageBasePattern] : []),
    ],
  },
};

export default nextConfig;
