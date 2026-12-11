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
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButtons,
  IonBackButton,
} from '@ionic/angular/standalone';

import { AuthService } from 'src/core/services/auth/auth-service';
import { ToastrService } from 'ngx-toastr';
import { ThemeService } from 'src/core/services/theme/theme-service';
import { CartBarComponent } from 'src/app/components/cart-bar/cart-bar.component';
import { Router } from '@angular/router';

@Component({
  selector: 'app-change-password',
  templateUrl: './change-password.page.html',
  styleUrls: ['./change-password.page.scss'],
  standalone: true,
  imports: [
    IonBackButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    CartBarComponent,
  ],
})
export class ChangePasswordPage {
  private readonly _AuthService = inject(AuthService);
  private readonly _FormBuilder = inject(FormBuilder);
  private readonly _ToastrService = inject(ToastrService);
  private readonly _Router = inject(Router);

  readonly _ThemeService = inject(ThemeService);

  showOldPassword = false;
  showNewPassword = false;
  showConfirmPassword = false;
  isLoading = false;

  changePasswordForm: FormGroup = this._FormBuilder.group(
    {
      old_password: ['', Validators.required],
      new_password1: ['', Validators.required],
      new_password2: ['', Validators.required],
    },
    {
      validators: this.passwordMatchValidator,
    }
  );

  // Confirm Password Validator
  passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('new_password1')?.value;
    const confirmPassword = control.get('new_password2')?.value;

    if (!password || !confirmPassword) {
      return null;
    }

    return password === confirmPassword ? null : { passwordMismatch: true };
  }

  // Change Password
  submitChangePassword(): void {
    if (this.changePasswordForm.invalid || this.isLoading) {
      this.changePasswordForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;

    const data = this.changePasswordForm.value;

    this._AuthService.changePassword(data).subscribe({
      next: (res) => {
        this.isLoading = false;

        this._ToastrService.success(
          res?.details || 'Your password has been changed successfully.'
        );

        this.changePasswordForm.reset();

        this.showOldPassword = false;
        this.showNewPassword = false;
        this.showConfirmPassword = false;

        this._Router.navigate(['/profile']);
      },

      error: (err) => {
        this.isLoading = false;

        this._ToastrService.error(this.getChangePasswordErrorMessage(err));
      },
    });
  }

  // API Error Messages
  getChangePasswordErrorMessage(err: any): string {
    const error = err?.error;

    if (err?.status === 0) {
      return 'Unable to connect to the server. Please check your internet connection.';
    }

    if (error?.old_password?.length) {
      return error.old_password[0];
    }

    if (error?.new_password1?.length) {
      return error.new_password1[0];
    }

    if (error?.new_password2?.length) {
      return error.new_password2[0];
    }

    if (error?.detail) {
      return error.detail;
    }

    if (error?.details) {
      return typeof error.details === 'string'
        ? error.details
        : 'Please check your password information and try again.';
    }

    if (typeof error === 'string') {
      return error;
    }

    if (err?.status >= 500) {
      return 'Something went wrong on our server. Please try again later.';
    }

    return 'Failed to change password. Please try again.';
  }
}
