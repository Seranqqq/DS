/** @type {import('next').NextConfig} */
module.exports = (phase) => ({
  // Keep dev's incremental webpack output away from production build files.
  distDir: phase === "phase-development-server" ? ".next-dev" : ".next",
});
