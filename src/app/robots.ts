import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/crazy-admin/'],
    },
    sitemap: 'https://crazy-turtle.com/sitemap.xml',
  }
}
