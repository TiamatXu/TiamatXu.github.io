import { createMDX } from 'fumadocs-mdx/next';

const withMDX = createMDX();

/** @type {import('next').NextConfig} */
export default withMDX({
  reactStrictMode: true,
  experimental: { cpus: 1 },
  async headers() {
    return [{
      source: '/giscus.css',
      headers: [{ key: 'Access-Control-Allow-Origin', value: 'https://giscus.app' }],
    }];
  },
  async rewrites() {
    return { beforeFiles: [
      { source: '/', destination: '/zh' },
      { source: '/:section(notes|about|project|bash-builder)/:path*', destination: '/zh/:section/:path*' },
    ] };
  },
  async redirects() {
    return [{ source: '/zh/:path*', destination: '/:path*', permanent: false }];
  },
});
