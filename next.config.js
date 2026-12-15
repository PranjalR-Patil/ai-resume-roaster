/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // pdf-parse and its canvas worker load native binaries at runtime, so keep them out of the bundle.
  serverExternalPackages: ["pdf-parse", "@napi-rs/canvas"],
};

module.exports = nextConfig;
