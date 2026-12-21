/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ['pg', 'drizzle-orm'],
  outputFileTracingIncludes: { '/**': ['./.v0-cms/**/*.md'] },
  async redirects() {
    return [
      // Open the page being worked on in a fresh development preview without changing the live homepage or internal links.
      ...(process.env.NODE_ENV === 'development' ? [{
        source: '/',
        destination: '/blog/matka-canyon',
        permanent: false,
        missing: [{ type: 'header', key: 'sec-fetch-site', value: 'same-origin' }],
      }] : []),
      { source: '/tours/autumn-mavrovo', destination: '/tours', permanent: true },
      { source: '/tours/autumn-kratovo-kuklica', destination: '/tours', permanent: true },
      { source: '/winter-transfers', destination: '/ski-transfers', permanent: true },
      { source: '/guides/skopje-taxi-scams', destination: '/guides/skopje-taxi-fares', permanent: true },
    ]
  },
  async headers() {
    return [{ source: '/:path*', headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Strict-Transport-Security', value: 'max-age=63072000' },
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
    ] }]
  },
}

export default nextConfig
