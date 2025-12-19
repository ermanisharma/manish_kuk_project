import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from './core/header/header';
import { Footer } from './core/footer/footer';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, Header, Footer], 
  template: `
    <app-header></app-header>
    <main class="page-content">
      <div class="body-wrapper">
        <router-outlet></router-outlet>
      </div>
    </main>
    <app-footer></app-footer>
  `,
  styleUrls: ['./app.scss']
})
export class App {
  title = 'CodenzaHub'; 
}