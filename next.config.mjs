import { createMDX } from 'fumadocs-mdx/next';

const withMDX = createMDX();

/** @type {import('next').NextConfig} */
const serverRoutes = {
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
};

export default withMDX({
  reactStrictMode: true,
  experimental: { cpus: 1 },
  ...(process.env.PAGES_BUILD === '1'
    ? { output: 'export', images: { unoptimized: true } }
    : serverRoutes),
});
