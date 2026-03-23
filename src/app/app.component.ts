import { Component, signal } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { NavbarComponent } from './core/components/navbar/navbar.component';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet,  NavbarComponent, CommonModule],   // <- aquí importas tu navbar
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  protected readonly title = signal('Abarrotes');
   mostrarNavbar = false;

  constructor(private router: Router) {
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        const url = event.urlAfterRedirects ?? event.url;
        this.mostrarNavbar = !url.includes('/login') && url !== '/';

        if (url === '/') {
          window.scrollTo(0, 0);
        }
      }
    });
  }

}