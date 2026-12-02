import type { NextConfig } from 'next';
const nextConfig: NextConfig = {
  poweredByHeader: false,
  compress: true,
  async headers() { return [
    { source: '/:path*', headers: [{ key: 'X-Content-Type-Options', value: 'nosniff' }, { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' }, { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' }] },
    { source: '/sw.js', headers: [{ key: 'Cache-Control', value: 'no-store' }, { key: 'Service-Worker-Allowed', value: '/' }] },
    { source: '/', headers: [{ key: 'Cache-Control', value: 'no-store, must-revalidate' }] },
    { source: '/icons/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] }
  ]; }
};
export default nextConfig;
