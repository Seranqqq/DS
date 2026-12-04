/** @type {import('next').NextConfig} */
module.exports = (phase) => ({
  // Keep dev's incremental webpack output away from production build files.
  distDir: phase === "phase-development-server" ? ".next-dev" : ".next",
  webpack: (config, { isServer, webpack }) => {
    if (!isServer) {
      config.plugins.push(
        new webpack.NormalModuleReplacementPlugin(/^node:/, (resource) => {
          resource.request = resource.request.replace(/^node:/, "");
        })
      );
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        https: false,
        http: false,
      };
    }
    return config;
  },
});
