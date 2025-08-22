import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { UserService, UserProfile } from '../../services/user.service';
import { UserContextService } from '../../services/user-context.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule]
})
export class LoginComponent {
  loginForm: FormGroup;
  submitted = false;
  errorMessage = '';

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private authService: AuthService,
    private userService: UserService,
    private userContext: UserContextService
  ) {
    this.loginForm = this.formBuilder.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]]
    });
  }

  get f() { return this.loginForm.controls; }

  onSubmit() {
    this.submitted = true;
    if (this.loginForm.invalid) {
      return;
    }

    const { email, password } = this.loginForm.value;

    // Étape 1 : login et récupération du token
    this.authService.login({ email, password }).subscribe({
      next: () => {
        // Étape 2 : récupérer le profil utilisateur
        this.userService.getProfile().subscribe({
          next: (user: UserProfile) => {
            // Étape 3 : stocker l'utilisateur dans le UserContext
            this.userContext.setUser(user);

            // Étape 4 : redirection vers home
            this.router.navigate(['/home']);
          },
          error: (err) => {
            this.errorMessage = 'Impossible de récupérer le profil';
            console.error(err);
          }
        });
      },
      error: (error) => {
        this.errorMessage = error.message || 'Login failed';
      }
    });
  }
}