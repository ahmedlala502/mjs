import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/control', '/report/*/presentation'],
      },
    ],
    sitemap: 'https://reports.trygc.com/sitemap.xml',
  };
}
