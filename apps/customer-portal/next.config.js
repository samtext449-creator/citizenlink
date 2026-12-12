/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      {
        source: '/api/xeco/:path*',
        destination: 'https://xecoflow-pay.onrender.com/:path*',
      },
    ]
  },
}

module.exports = nextConfig