/**
 * ZOD VALIDATION SCHEMAS
 * 
 * Purpose: Type-safe runtime validation schemas for form inputs
 * and API requests using Zod library.
 * 
 * Why Zod?
 * - Type-safe validation with TypeScript inference
 * - Runtime type checking prevents invalid data
 * - Composable schemas for reusability
 * - Better error messages than class-validator
 * - Smaller bundle size and better performance
 * - Integrates well with forms and API validation
 */

import { z } from 'zod';

// ============================================
// CONTACT FORM SCHEMA
// ============================================

/**
 * Contact form validation schema
 * Used in contact page for email submissions
 */
export const contactFormSchema = z.object({
  name: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must not exceed 100 characters')
    .regex(/^[a-zA-Z\s'-]+$/, 'Name can only contain letters, spaces, hyphens, and apostrophes'),
  
  email: z
    .string()
    .email('Please enter a valid email address')
    .min(5, 'Email must be at least 5 characters')
    .max(255, 'Email must not exceed 255 characters')
    .toLowerCase()
    .trim(),
  
  subject: z
    .string()
    .min(3, 'Subject must be at least 3 characters')
    .max(200, 'Subject must not exceed 200 characters')
    .optional(),
  
  message: z
    .string()
    .min(10, 'Message must be at least 10 characters')
    .max(5000, 'Message must not exceed 5000 characters')
    .trim(),
});

export type ContactFormData = z.infer<typeof contactFormSchema>;

// ============================================
// GUESTBOOK ENTRY SCHEMA
// ============================================

/**
 * Guestbook entry validation schema
 * Used for visitor messages and comments
 */
export const guestbookEntrySchema = z.object({
  name: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must not exceed 100 characters')
    .regex(/^[a-zA-Z0-9\s'-]+$/, 'Name contains invalid characters'),
  
  email: z
    .string()
    .email('Please enter a valid email address')
    .max(255, 'Email must not exceed 255 characters')
    .toLowerCase()
    .trim()
    .optional(),
  
  website: z
    .string()
    .url('Please enter a valid URL')
    .max(500, 'URL must not exceed 500 characters')
    .optional()
    .or(z.literal('')),
  
  message: z
    .string()
    .min(5, 'Message must be at least 5 characters')
    .max(2000, 'Message must not exceed 2000 characters')
    .trim(),
});

export type GuestbookEntryData = z.infer<typeof guestbookEntrySchema>;

// ============================================
// NEWSLETTER SUBSCRIPTION SCHEMA
// ============================================

/**
 * Newsletter subscription validation schema
 */
export const newsletterSchema = z.object({
  email: z
    .string()
    .email('Please enter a valid email address')
    .max(255, 'Email must not exceed 255 characters')
    .toLowerCase()
    .trim(),
  
  name: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must not exceed 100 characters')
    .optional(),
});

export type NewsletterData = z.infer<typeof newsletterSchema>;

// ============================================
// USER AUTHENTICATION SCHEMAS
// ============================================

/**
 * User login validation schema
 */
export const loginSchema = z.object({
  email: z
    .string()
    .email('Please enter a valid email address')
    .toLowerCase()
    .trim(),
  
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters'),
});

export type LoginData = z.infer<typeof loginSchema>;

/**
 * User registration validation schema
 */
export const registerSchema = z.object({
  name: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must not exceed 100 characters'),
  
  email: z
    .string()
    .email('Please enter a valid email address')
    .toLowerCase()
    .trim(),
  
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password must not exceed 128 characters')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
      'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'
    ),
  
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export type RegisterData = z.infer<typeof registerSchema>;

// ============================================
// BLOG POST SCHEMA
// ============================================

/**
 * Blog post validation schema
 * Used for creating/editing blog posts
 */
export const blogPostSchema = z.object({
  title: z
    .string()
    .min(3, 'Title must be at least 3 characters')
    .max(200, 'Title must not exceed 200 characters'),
  
  slug: z
    .string()
    .min(3, 'Slug must be at least 3 characters')
    .max(200, 'Slug must not exceed 200 characters')
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug can only contain lowercase letters, numbers, and hyphens'),
  
  content: z
    .string()
    .min(50, 'Content must be at least 50 characters'),
  
  excerpt: z
    .string()
    .max(500, 'Excerpt must not exceed 500 characters')
    .optional(),
  
  published: z.boolean().default(false),
  
  featured: z.boolean().default(false),
  
  image: z
    .string()
    .url('Please enter a valid image URL')
    .optional(),
  
  metaTitle: z
    .string()
    .max(60, 'Meta title must not exceed 60 characters')
    .optional(),
  
  metaDescription: z
    .string()
    .max(160, 'Meta description must not exceed 160 characters')
    .optional(),
  
  tags: z
    .array(z.string())
    .max(10, 'Cannot have more than 10 tags')
    .optional(),
});

export type BlogPostData = z.infer<typeof blogPostSchema>;

// ============================================
// SEARCH QUERY SCHEMA
// ============================================

/**
 * Search query validation schema
 */
export const searchQuerySchema = z.object({
  query: z
    .string()
    .min(1, 'Search query cannot be empty')
    .max(200, 'Search query must not exceed 200 characters')
    .trim(),
  
  filters: z.object({
    type: z.enum(['all', 'blog', 'projects', 'pages']).optional(),
    tags: z.array(z.string()).optional(),
    dateFrom: z.date().optional(),
    dateTo: z.date().optional(),
  }).optional(),
});

export type SearchQueryData = z.infer<typeof searchQuerySchema>;

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Validates data against a schema and returns validation result
 */
export function validateData<T>(schema: z.ZodSchema<T>, data: unknown): {
  success: boolean;
  data?: T;
  errors?: z.ZodError;
} {
  const result = schema.safeParse(data);
  
  if (result.success) {
    return { success: true, data: result.data };
  } else {
    return { success: false, errors: result.error };
  }
}

/**
 * Formats Zod errors for display in forms
 */
export function formatZodErrors(error: z.ZodError): Record<string, string[]> {
  const formattedErrors: Record<string, string[]> = {};
  
  error.errors.forEach((err) => {
    const path = err.path.join('.');
    if (!formattedErrors[path]) {
      formattedErrors[path] = [];
    }
    formattedErrors[path].push(err.message);
  });
  
  return formattedErrors;
}
