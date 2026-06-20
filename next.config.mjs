/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Bundle server-side deps (incl. @prisma/client + its query engine) into each
  // Pages Router serverless function. Without this, Vercel's serverless runtime
  // can fail to load the Prisma client at request time.
  bundlePagesRouterDependencies: true,
};

export default nextConfig;
