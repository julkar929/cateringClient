const api = process.env.API_URL || 'http://localhost:5000';
export default {
  typescript: { ignoreBuildErrors: true }, // remove once `tsc` passes
  async rewrites() {
    return [
      { source: '/api/:path*', destination: `${api}/api/:path*` }, // same origin, so no CORS
      { source: '/src/assets/images/:file', destination: '/images/:file' }, // paths already saved in MongoDB
    ];
  },
};
