import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.cruxveritatis.org';

  return {
    rules: [
      {
        userAgent: 'Mediapartners-Google',
        allow: '/',
      },
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/api/',
          '/admin/',
          '/auth/',
          '/cai-dat',
          '/ho-so',
          '/soan-bai',
          '/tac-gia/dashboard',
          '/quiz/control',
          '/quiz/studio',
          '/quiz/room',
          '/sach-tranh/studio',
          '/go/',
          '/*?category=',
          '/*?sort=',
          '/*?s=',
          '/*?tab=',
          '/*?redirect=',
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
