import createMDX from '@next/mdx';
export default createMDX()({
  output: 'export',
  images: { unoptimized: true },
  trailingSlash: true,
  pageExtensions: ['ts','tsx','mdx'],
  poweredByHeader: false,
  reactStrictMode: true
});
