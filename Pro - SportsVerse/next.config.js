/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: true,
  },
  images: {
    domains: ['images.unsplash.com', 'via.placeholder.com'],
  },
  async rewrites() {
    return [
      {
        source: '/api/ws',
        destination: process.env.WS_URL || 'ws://localhost:3001',
      },
    ];
  },
}

module.exports = nextConfig