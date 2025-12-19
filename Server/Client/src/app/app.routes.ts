import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { About } from './pages/about/about';
import { Projects } from './pages/projects/projects';
import { Contact } from './pages/contact/contact';
import { Resume } from './pages/resume/resume';

export const routes: Routes = [
    { path: '', component: Home, title: 'CodenzaHub - A Professional Portfolio' },
    { path: 'home', redirectTo: '', pathMatch: 'full' },
    { path: 'about', component: About, title: 'About' },
    { path: 'projects', component: Projects, title: 'Projects' },
    { path: 'resume', component: Resume, title: 'Resume' }, 
    { path: 'contact', component: Contact, title: 'Contact' },
    { 
        path: 'blog', 
        loadChildren: () => import('./features/blog/blog.routes'),
        title: 'Blog'
    },
    {
        path: 'guestbook',
        loadComponent: () => import('./features/guestbook/guestbook.component').then(c => c.GuestbookComponent),
        title: 'Guestbook - Leave a Message'
    },
    { path: '**', redirectTo: '', pathMatch: 'full' }
];
