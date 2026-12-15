/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // pdf-parse loads its own PDF engine at runtime, so keep it out of the bundle.
  serverExternalPackages: ["pdf-parse"],
};

module.exports = nextConfig;
