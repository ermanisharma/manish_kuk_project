// API Response wrapper
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  errors?: string[];
}

// Pagination
export interface PaginatedResponse<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

// User models
export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  provider: 'GitHub' | 'Google' | 'Local';
  role: 'User' | 'Admin';
  createdAt: Date;
  updatedAt: Date;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken: string;
  expiresIn: number;
}

// Blog models
export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  published: boolean;
  featured: boolean;
  image?: string;
  metaTitle?: string;
  metaDescription?: string;
  authorId: string;
  author: User;
  tags: BlogTag[];
  publishedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface BlogTag {
  id: string;
  name: string;
  slug: string;
  color: string;
  createdAt: Date;
}

export interface CreateBlogPostRequest {
  title: string;
  content: string;
  excerpt?: string;
  published?: boolean;
  featured?: boolean;
  image?: string;
  metaTitle?: string;
  metaDescription?: string;
  tagIds: string[];
}

export interface UpdateBlogPostRequest extends Partial<CreateBlogPostRequest> {
  id: string;
}

// Guestbook models
export interface GuestbookEntry {
  id: string;
  name: string;
  message: string;
  email?: string;
  website?: string;
  approved: boolean;
  userId?: string;
  user?: User;
  createdAt: Date;
}

export interface CreateGuestbookEntryRequest {
  name: string;
  message: string;
  email?: string;
  website?: string;
}

export interface GuestbookStats {
  total: number;
  approved: number;
  pending: number;
  todayCount: number;
}

// Contact models
export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  subject?: string;
  message: string;
  status: 'Pending' | 'Replied' | 'Archived';
  repliedAt?: Date;
  createdAt: Date;
}

export interface CreateContactRequest {
  name: string;
  email: string;
  subject?: string;
  message: string;
}

// Newsletter models
export interface NewsletterSubscription {
  id: string;
  email: string;
  name?: string;
  active: boolean;
  createdAt: Date;
}

export interface NewsletterSubscribeRequest {
  email: string;
  name?: string;
}

// Email models
export interface EmailRequest {
  to: string;
  subject: string;
  template: string;
  data: Record<string, string | number | boolean | null>;
}

// Search models
export interface SearchRequest {
  query: string;
  type?: 'posts' | 'all';
  page?: number;
  pageSize?: number;
}

export interface SearchResult {
  type: 'post' | 'page';
  id: string;
  title: string;
  excerpt: string;
  slug: string;
  relevanceScore: number;
}

// File upload models
export interface FileUploadResponse {
  fileName: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
}

// Analytics models
export interface AnalyticsData {
  pageViews: number;
  uniqueVisitors: number;
  topPages: { path: string; views: number }[];
  topReferrers: { source: string; visits: number }[];
  deviceTypes: { type: string; count: number }[];
  countries: { country: string; visits: number }[];
}

// Settings models
export interface SiteSettings {
  siteName: string;
  siteDescription: string;
  siteUrl: string;
  logoUrl?: string;
  socialLinks: {
    github?: string;
    linkedin?: string;
    twitter?: string;
    email?: string;
  };
  seoSettings: {
    metaTitle: string;
    metaDescription: string;
    keywords: string[];
    ogImage?: string;
  };
}

export type UpdateSiteSettingsRequest = Partial<SiteSettings>;