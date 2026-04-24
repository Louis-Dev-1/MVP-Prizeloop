import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Reduce timeout warnings in development
  experimental: {
    // Increase timeout for Supabase requests
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },
};

export default nextConfig;