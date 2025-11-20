import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env: {
    WHATSAPP_VERIFY_TOKEN: process.env.WHATSAPP_VERIFY_TOKEN,
  },
  allowedDevOrigins: ['addison-unwatching-konner.ngrok-free.dev'],
  async headers() {
    return [
      {
        // Allow CORS for all routes
        source: '/:path*',
        headers: [
          { key: 'Access-Control-Allow-Origin', value: '*' },
          { key: 'Access-Control-Allow-Methods', value: 'GET,POST,OPTIONS' },
          { key: 'Access-Control-Allow-Headers', value: 'Content-Type' },
        ],
      },
    ];
  },
};

export default nextConfig;
