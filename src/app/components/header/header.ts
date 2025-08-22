import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { UserContextService } from '../../services/user-context.service';
import { ThemeService } from '../../services/theme.service';
import { UserProfile } from '../../services/user.service';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './header.html',
  styleUrls: ['./header.scss']
})
export class Header implements OnInit, OnDestroy {
  user: UserProfile | null = null;
  currentTheme: 'light' | 'dark';
  private subscriptions: Subscription = new Subscription();

  constructor(
    private authService: AuthService,
    private router: Router,
    private userContext: UserContextService,
    public themeService: ThemeService // 🔹 public pour le template
  ) {
    this.currentTheme = this.themeService.getTheme(); // initialiser le select
  }

  ngOnInit(): void {
    // S'abonner aux changements de l'utilisateur
    this.subscriptions.add(
      this.userContext.user$.subscribe(user => {
        this.user = user;
      })
    );

    // S'abonner aux changements de thème pour mettre à jour le select si nécessaire
    this.subscriptions.add(
      this.themeService.theme$.subscribe(theme => {
        this.currentTheme = theme;
      })
    );
  }

  toggleTheme() {
    const newTheme: 'light' | 'dark' = this.currentTheme === 'light' ? 'dark' : 'light';
    this.themeService.setTheme(newTheme);
  }


  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  get isAuthenticated(): boolean {
    return !!this.user;
  }

  logout() {
    this.authService.logout();
    this.userContext.clearUser();
    this.router.navigate(['/login']);
  }

  onThemeChange(event: Event) {
    const theme = (event.target as HTMLSelectElement).value as 'light' | 'dark';
    this.themeService.setTheme(theme);
  }
}
