import { Injectable, Inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { DOCUMENT } from '@angular/common';

export interface SEOMetadata {
  title?: string;
  description?: string;
  keywords?: string;
  author?: string;
  image?: string;
  url?: string;
  type?: string;
  siteName?: string;
  twitterCard?: string;
  twitterSite?: string;
  locale?: string;
  publishedTime?: string;
  modifiedTime?: string;
}

@Injectable({
  providedIn: 'root'
})
export class SEOService {
  private readonly defaultMeta: SEOMetadata = {
    title: 'Portfolio - Full Stack Developer',
    description: 'Experienced full-stack developer specializing in Angular, Node.js, and modern web technologies.',
    keywords: 'full-stack developer, angular, nodejs, web development, portfolio',
    author: 'Your Name',
    image: '/assets/profile-lg.jpg',
    type: 'website',
    siteName: 'Developer Portfolio',
    twitterCard: 'summary_large_image',
    locale: 'en_US'
  };

  constructor(
    private meta: Meta,
    private title: Title,
    @Inject(DOCUMENT) private document: Document
  ) {}

  updateSEO(metadata: SEOMetadata): void {
    const seoData = { ...this.defaultMeta, ...metadata };
    
    // Update title
    if (seoData.title) {
      this.title.setTitle(seoData.title);
    }

    // Update basic meta tags
    this.updateMetaTag('description', seoData.description);
    this.updateMetaTag('keywords', seoData.keywords);
    this.updateMetaTag('author', seoData.author);

    // Update Open Graph tags
    this.updateMetaProperty('og:title', seoData.title);
    this.updateMetaProperty('og:description', seoData.description);
    this.updateMetaProperty('og:image', seoData.image);
    this.updateMetaProperty('og:url', seoData.url);
    this.updateMetaProperty('og:type', seoData.type);
    this.updateMetaProperty('og:site_name', seoData.siteName);
    this.updateMetaProperty('og:locale', seoData.locale);

    // Update Twitter Card tags
    this.updateMetaName('twitter:card', seoData.twitterCard);
    this.updateMetaName('twitter:site', seoData.twitterSite);
    this.updateMetaName('twitter:title', seoData.title);
    this.updateMetaName('twitter:description', seoData.description);
    this.updateMetaName('twitter:image', seoData.image);

    // Update article tags if applicable
    if (seoData.publishedTime) {
      this.updateMetaProperty('article:published_time', seoData.publishedTime);
    }
    if (seoData.modifiedTime) {
      this.updateMetaProperty('article:modified_time', seoData.modifiedTime);
    }

    // Update canonical URL
    if (seoData.url) {
      this.updateCanonicalUrl(seoData.url);
    }
  }

  private updateMetaTag(name: string, content?: string): void {
    if (content) {
      this.meta.updateTag({ name, content });
    }
  }

  private updateMetaProperty(property: string, content?: string): void {
    if (content) {
      this.meta.updateTag({ property, content });
    }
  }

  private updateMetaName(name: string, content?: string): void {
    if (content) {
      this.meta.updateTag({ name, content });
    }
  }

  private updateCanonicalUrl(url: string): void {
    let canonicalLink = this.document.querySelector('link[rel="canonical"]');
    
    if (!canonicalLink) {
      canonicalLink = this.document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      this.document.head.appendChild(canonicalLink);
    }
    
    canonicalLink.setAttribute('href', url);
  }

  generateStructuredData(type: 'Person' | 'WebSite' | 'BlogPosting', data: any): void {
    let structuredData: any;

    switch (type) {
      case 'Person':
        structuredData = {
          '@context': 'https://schema.org',
          '@type': 'Person',
          name: data.name,
          jobTitle: data.jobTitle,
          description: data.description,
          url: data.url,
          sameAs: data.socialLinks || [],
          image: data.image,
          worksFor: {
            '@type': 'Organization',
            name: data.company
          }
        };
        break;
      
      case 'WebSite':
        structuredData = {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: data.name,
          description: data.description,
          url: data.url,
          author: {
            '@type': 'Person',
            name: data.author
          }
        };
        break;
      
      case 'BlogPosting':
        structuredData = {
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: data.title,
          description: data.description,
          image: data.image,
          datePublished: data.publishedTime,
          dateModified: data.modifiedTime,
          author: {
            '@type': 'Person',
            name: data.author
          }
        };
        break;
    }

    this.insertStructuredData(structuredData);
  }

  private insertStructuredData(data: any): void {
    const script = this.document.createElement('script');
    script.type = 'application/ld+json';
    script.text = JSON.stringify(data);
    
    // Remove existing structured data of the same type
    const existing = this.document.querySelector('script[type="application/ld+json"]');
    if (existing) {
      existing.remove();
    }
    
    this.document.head.appendChild(script);
  }
}