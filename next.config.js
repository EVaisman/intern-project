/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        path: false,
        crypto: false,
      };
    }

    config.experiments = {
      ...config.experiments,
      asyncWebAssembly: true,
    };

    config.module.rules.push({
      test: /\.wasm$/,
      type: 'asset/resource',
    });

    // Fix for lucide-react: prevent webpack from incorrectly optimizing barrel exports
    // This prevents the "is not a constructor" error
    if (config.optimization && config.optimization.usedExports) {
      // Disable usedExports optimization which causes constructor errors with lucide-react
      config.optimization.usedExports = false;
    }

    return config;
  },
};

module.exports = nextConfig;
