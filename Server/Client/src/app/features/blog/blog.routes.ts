import { Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./components/blog-list/blog-list.component').then(c => c.BlogListComponent),
    title: 'Blog - Latest Articles'
  },
  {
    path: 'tag/:slug',
    loadComponent: () => import('./components/blog-list/blog-list.component').then(c => c.BlogListComponent),
    title: 'Blog - Tagged Articles'
  },
  {
    path: ':slug',
    loadComponent: () => import('./components/blog-post/blog-post.component').then(c => c.BlogPostComponent),
    title: 'Blog Post'
  }
];

export default routes;