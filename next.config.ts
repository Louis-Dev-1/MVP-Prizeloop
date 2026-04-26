import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Reduce timeout warnings in development
  experimental: {
    // Increase timeout for Supabase requests
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },
  // Add timeout configurations
  staticPageGenerationTimeout: 60,
  // Empty turbopack config to silence warning
  turbopack: {},
};

export default nextConfig;