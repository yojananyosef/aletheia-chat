/** @type {import('next').NextConfig} */
const isStatic = process.env.STATIC_EXPORT === '1';
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || undefined;

const nextConfig = {
    // Vercel + output:'standalone' + Next 16.3 = ENOENT next-server.js.nft.json
    // en onBuildComplete (upstream vercel/next.js#96646). En Vercel se usa su
    // output normal (VERCEL=1 lo pone la plataforma); standalone solo local/Docker.
    ...(isStatic
        ? {
              output: 'export',
              basePath,
              trailingSlash: true,
              images: { unoptimized: true },
          }
        : {
              output: process.env.VERCEL ? undefined : 'standalone',
              async redirects() {
                  return [
                      // Slug histórico en inglés → convención es-ES del catálogo.
                      {
                          source: '/revelation/:chapter',
                          destination: '/apocalipsis/:chapter',
                          permanent: true,
                      },
                      {
                          source: '/revelation',
                          destination: '/',
                          permanent: true,
                      },
                  ];
              },
              async headers() {
                  return [
                      {
                          // Corpus de capítulos (JSON) servido por fetch de cliente.
                          source: '/data/:path*',
                          headers: [
                              {
                                  key: 'Cache-Control',
                                  value: 'public, max-age=3600, stale-while-revalidate=86400',
                              },
                          ],
                      },
                      {
                          source: '/:path*',
                          headers: [
                              { key: 'X-Content-Type-Options', value: 'nosniff' },
                              { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
                              { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
                          ],
                      },
                  ];
              },
          }),
};

export default nextConfig;
