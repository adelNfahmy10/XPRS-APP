import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';

import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';

import {
  IonContent,
  IonRefresher,
  IonRefresherContent,
} from '@ionic/angular/standalone';

import { Router, RouterLink } from '@angular/router';
import { AuthService } from 'src/core/services/auth/auth-service';
import { ToastrService } from 'ngx-toastr';
import { ThemeService } from 'src/core/services/theme/theme-service';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: true,
  imports: [
    IonRefresherContent,
    IonRefresher,
    IonContent,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterLink,
  ],
})
export class RegisterPage {
  private readonly _FormBuilder = inject(FormBuilder);
  private readonly _AuthService = inject(AuthService);
  private readonly _ToastrService = inject(ToastrService);

  readonly _ThemeService = inject(ThemeService);
  private readonly _Router = inject(Router);

  showPassword = false;
  showConfirmPassword = false;
  isLoading = false;

  registerForm: FormGroup = this._FormBuilder.group(
    {
      firstname: ['', Validators.required],
      lastname: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', Validators.required],
      password: ['', [Validators.required, Validators.minLength(8)]],
      repassword: ['', Validators.required],
    },
    {
      validators: this.passwordMatchValidator,
    }
  );

  // Confirm Password Validator
  passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password')?.value;
    const repassword = control.get('repassword')?.value;

    if (!password || !repassword) {
      return null;
    }

    return password === repassword ? null : { passwordMismatch: true };
  }

  // Refresh
  handleRefresh(event: any): void {
    this.registerForm.reset();

    this.showPassword = false;
    this.showConfirmPassword = false;

    event.target.complete();
  }

  // Register
  submitRegister(): void {
    if (this.registerForm.invalid || this.isLoading) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;

    const data = this.registerForm.value;

    this._AuthService.register(data).subscribe({
      next: (res) => {
        this.isLoading = false;

        this._ToastrService.success(
          res?.details || 'Your account has been created successfully!'
        );

        this.registerForm.reset();

        this._Router.navigate(['/home']);
      },

      error: (err) => {
        this.isLoading = false;

        this._ToastrService.error(this.getRegisterErrorMessage(err));
      },
    });
  }

  // Register API Error Messages
  getRegisterErrorMessage(err: any): string {
    const status = err?.status;
    const details = err?.error?.details;

    if (status === 0) {
      return 'Unable to connect to the server. Please check your internet connection.';
    }

    if (status === 400) {
      if (typeof details === 'string') {
        return details;
      }

      if (Array.isArray(details)) {
        return details.join(', ');
      }

      return 'Please check your information and try again.';
    }

    if (status === 409) {
      return 'This email or mobile number is already registered.';
    }

    if (status === 429) {
      return 'Too many attempts. Please try again later.';
    }

    if (status >= 500) {
      return 'Something went wrong on our server. Please try again later.';
    }

    return typeof details === 'string'
      ? details
      : 'Registration failed. Please try again.';
  }

  // Change Themes (Dark | Light) Mode
  changeTheme(): void {
    this._ThemeService.enableDarkMode(!this._ThemeService.isDark());
  }
}
