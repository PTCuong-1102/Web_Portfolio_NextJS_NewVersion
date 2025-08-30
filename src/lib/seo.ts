import { Metadata } from 'next';

export interface SEOConfig {
  title: string;
  description: string;
  keywords?: string[];
  image?: string;
  url?: string;
  type?: 'website' | 'article' | 'profile';
  author?: string;
  publishedTime?: string;
  modifiedTime?: string;
}

export const defaultSEOConfig = {
  siteName: 'Portfolio | Personal Website',
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'https://your-portfolio.com',
  defaultImage: '/data/images/og-default.jpg',
  twitterHandle: '@yourhandle',
  author: 'Your Name',
  locale: 'en_US'
};

export function generateMetadata(config: SEOConfig): Metadata {
  const {
    title,
    description,
    keywords = [],
    image,
    url,
    type = 'website',
    author,
    publishedTime,
    modifiedTime
  } = config;

  const fullTitle = title.includes(defaultSEOConfig.siteName) 
    ? title 
    : `${title} | ${defaultSEOConfig.siteName}`;

  const fullUrl = url ? `${defaultSEOConfig.siteUrl}${url}` : defaultSEOConfig.siteUrl;
  const ogImage = image ? `${defaultSEOConfig.siteUrl}${image}` : `${defaultSEOConfig.siteUrl}${defaultSEOConfig.defaultImage}`;

  return {
    title: fullTitle,
    description,
    keywords: keywords.join(', '),
    authors: author ? [{ name: author }] : [{ name: defaultSEOConfig.author }],
    creator: author || defaultSEOConfig.author,
    publisher: defaultSEOConfig.author,
    
    // Open Graph
    openGraph: {
      title: fullTitle,
      description,
      url: fullUrl,
      siteName: defaultSEOConfig.siteName,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: title,
        }
      ],
      locale: defaultSEOConfig.locale,
      type,
      ...(publishedTime && { publishedTime }),
      ...(modifiedTime && { modifiedTime }),
    },

    // Twitter
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      creator: defaultSEOConfig.twitterHandle,
      images: [ogImage],
    },

    // Additional metadata
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    
    // Canonical URL
    alternates: {
      canonical: fullUrl,
    },

    // Verification
    verification: {
      google: process.env.GOOGLE_SITE_VERIFICATION,
      bing: process.env.BING_SITE_VERIFICATION,
    },
  };
}

export function generateHomeMetadata(homeData: any): Metadata {
  return generateMetadata({
    title: `${homeData?.name || 'Portfolio'} - ${homeData?.title || 'Developer'}`,
    description: homeData?.description || 'Personal portfolio showcasing my work and experience as a developer.',
    keywords: ['portfolio', 'developer', 'web development', 'projects', homeData?.name].filter(Boolean),
    image: homeData?.avatar_image ? `/data/images/${homeData.avatar_image}` : undefined,
    url: '/',
    type: 'profile',
    author: homeData?.name,
  });
}

export function generateCVMetadata(workExperience: any[], skills: any[]): Metadata {
  const skillsList = Object.values(skills).flat();
  const companies = workExperience.map(exp => exp.company).filter(Boolean);
  
  return generateMetadata({
    title: 'CV - Professional Experience & Skills',
    description: `Professional curriculum vitae showcasing work experience at ${companies.slice(0, 3).join(', ')} and expertise in ${skillsList.slice(0, 5).join(', ')}.`,
    keywords: ['cv', 'resume', 'experience', 'skills', ...skillsList.slice(0, 10), ...companies],
    url: '/cv',
    type: 'profile',
  });
}

export function generatePortfolioMetadata(projects: any[]): Metadata {
  const technologies = projects
    .flatMap(project => project.technologies || [])
    .filter((tech, index, arr) => arr.indexOf(tech) === index)
    .slice(0, 10);

  return generateMetadata({
    title: 'Portfolio - Featured Projects & Work',
    description: `Explore my portfolio of ${projects.length} projects built with ${technologies.slice(0, 5).join(', ')} and other modern technologies.`,
    keywords: ['portfolio', 'projects', 'web development', ...technologies],
    url: '/portfolio',
    type: 'website',
  });
}

// Structured data generators
export function generatePersonStructuredData(homeData: any, workExperience: any[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: homeData?.name,
    jobTitle: homeData?.title,
    description: homeData?.description,
    image: homeData?.avatar_image ? `${defaultSEOConfig.siteUrl}/data/images/${homeData.avatar_image}` : undefined,
    url: defaultSEOConfig.siteUrl,
    sameAs: [
      // Add social media URLs here
    ],
    worksFor: workExperience.map(exp => ({
      '@type': 'Organization',
      name: exp.company,
    })),
  };
}

export function generateWebsiteStructuredData() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: defaultSEOConfig.siteName,
    url: defaultSEOConfig.siteUrl,
    description: 'Personal portfolio website showcasing projects and professional experience.',
    author: {
      '@type': 'Person',
      name: defaultSEOConfig.author,
    },
  };
}

// Sitemap generation helper
export function generateSitemapUrls() {
  const baseUrl = defaultSEOConfig.siteUrl;
  const currentDate = new Date().toISOString();

  return [
    {
      url: baseUrl,
      lastModified: currentDate,
      changeFrequency: 'monthly' as const,
      priority: 1.0,
    },
    {
      url: `${baseUrl}/cv`,
      lastModified: currentDate,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/portfolio`,
      lastModified: currentDate,
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    },
  ];
}
