import { MetadataRoute } from 'next';
import { defaultSEOConfig } from '@/lib/seo';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/api/',
        '/admin/',
        '/_next/',
        '/data/content/', // Protect CSV files from direct access
      ],
    },
    sitemap: `${defaultSEOConfig.siteUrl}/sitemap.xml`,
  };
}
