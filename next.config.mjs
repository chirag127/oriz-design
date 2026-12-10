/** @type {import('next').NextConfig} */
const nextConfig = {
  basePath: '/design',
  output: 'export',
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  experimental: {
    optimizePackageImports: ['@base-ui/react', 'radix-ui', 'lucide-react', 'culori'],
  },
};

export default nextConfig;
