import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import {
  FormGroup,
  FormBuilder,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { SnackbarToaster } from '../../core/services/snackbar.service';

@Component({
  selector: 'app-login',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  loginForm!: FormGroup;
  showPassword = false;
  errorMessage: string | null = null;
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private apiServices: ApiService,
    private snackbar: SnackbarToaster,
  ) {}

  ngOnInit(): void {
    this.reset();
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      rememberMe: [false],
    });
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  onSubmit(): void {
    if (this.loginForm.valid) {
      this.isLoading = true;
      this.errorMessage = null;
      const payload = this.loginForm.value;
      this.apiServices.post('login', payload).subscribe({
        next: (res: any) => {
          this.isLoading = false;
          if (res.success) {
            this.snackbar.success('Welcome back!');
            const userData =
              res.data && res.data.length ? res.data[0] : res.data;
            sessionStorage.setItem('userdata', JSON.stringify(userData));
            this.router.navigate(['']); // Standard path hook fallback
          } else {
            this.snackbar.error(res.message || 'Authentication rejected.');
          }
        },
        error: (err: any) => {
          this.isLoading = false;
          this.snackbar.error(
            err.error?.message || 'Network communication failure.',
          );
        },
      });
    } else {
      this.loginForm.markAllAsTouched();
    }
  }
  goToForgotPassword(): void {
    console.log('Redirect user to recovery screen workspace pipeline...');
    // this.router.navigate(['/forgot-password']);
  }

  reset() {
    sessionStorage.clear();
    localStorage.clear();
  }
}
