/** @type {import('next').NextConfig} */
const nextConfig = {
  // Server build so middleware can send real HTTP 301s for legacy URLs.
  // A static export cannot run middleware or look up a venue slug at request time.
  // Remote venue photos are used as-is; the image optimizer is not required.
  images: {
    unoptimized: true,
  },
  // Emit clean directory-style URLs (e.g. /about/ -> /about/index.html).
  trailingSlash: true,
  reactStrictMode: true,
};

export default nextConfig;
