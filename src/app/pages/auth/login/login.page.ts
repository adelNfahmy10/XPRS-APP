import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';

import {
  FormBuilder,
  FormGroup,
  FormsModule,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';

import {
  IonContent,
  IonRefresher,
  IonRefresherContent,
} from '@ionic/angular/standalone';

import { AuthService } from 'src/core/services/auth/auth-service';
import { CartService } from 'src/core/services/cart/cart-service';
import { CheckoutService } from 'src/core/services/checkout/checkout-service';
import { ToastrService } from 'ngx-toastr';
import { Router, RouterLink } from '@angular/router';
import { ThemeService } from 'src/core/services/theme/theme-service';
import { TvsPointsService } from 'src/core/services/tvs-points/tvs-points-service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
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
export class LoginPage {
  private readonly _FormBuilder = inject(FormBuilder);
  private readonly _AuthService = inject(AuthService);
  private readonly _CartService = inject(CartService);
  private readonly _CheckoutService = inject(CheckoutService);
  private readonly _ToastrService = inject(ToastrService);
  private readonly _TvsPointsService = inject(TvsPointsService);

  readonly _ThemeService = inject(ThemeService);
  private readonly _Router = inject(Router);

  token = this._CartService.token;
  cartId = this._CartService.cartId;

  data: any = {};
  points: any;

  showPassword = false;
  isLoading = false;

  // Login Form
  loginForm: FormGroup = this._FormBuilder.group({
    username: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  // Refresh
  handleRefresh(event: any): void {
    this.loginForm.reset();
    this.showPassword = false;
    event.target.complete();
  }

  // Login
  submitLogin(): void {
    if (this.loginForm.invalid || this.isLoading) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;

    const data = this.loginForm.getRawValue();

    this._AuthService.login(data).subscribe({
      next: (res) => {
        localStorage.setItem('xprsToken', res.token);
        this.token.set(localStorage.getItem('xprsToken'));

        localStorage.setItem('userCartId', '0');
        this.cartId.set(localStorage.getItem('userCartId'));

        this.getUserCart(this.cartId);
        this.getUserInfo();

        this._ToastrService.success('Welcome back! Login successful.');

        this._Router.navigateByUrl('/home').then(() => {
          window.location.reload();
        });
      },

      error: (err) => {
        this.isLoading = false;

        this._ToastrService.error(this.getLoginErrorMessage(err));
      },
    });
  }

  // Login API Error Messages
  getLoginErrorMessage(err: any): string {
    const status = err?.status;

    const apiMessage =
      err?.error?.non_field_errors?.[0] ||
      err?.error?.detail ||
      err?.error?.message;

    if (status === 0) {
      return 'Unable to connect to the server. Please check your internet connection.';
    }

    if (status === 400 || status === 401) {
      return 'Incorrect email or password. Please try again.';
    }

    if (status === 403) {
      return 'Your account does not have permission to log in.';
    }

    if (status === 404) {
      return 'Login service is currently unavailable.';
    }

    if (status === 429) {
      return 'Too many login attempts. Please try again later.';
    }

    if (status >= 500) {
      return 'Something went wrong on our server. Please try again later.';
    }

    return apiMessage || 'Login failed. Please try again.';
  }

  // Get User Cart
  getUserCart(cartId: any): void {
    this._CartService.getCartCount(cartId).subscribe({
      next: (res) => {
        this._CartService.cartCount.set(res.cartproduct.length);
        this._CartService.cartProducts.set(res.cartproduct);
        this._CartService.subTotal.set(res.total);
      },
    });
  }

  // Get User Info
  getUserInfo(): void {
    if (this.token()) {
      this._CheckoutService.getInfo().subscribe({
        next: (res) => {
          this.data = res;

          localStorage.setItem('userId', res.id);
          localStorage.setItem('fullName', res.firstname + ' ' + res.lastname);
          localStorage.setItem('userEmail', res.email);
          localStorage.setItem('userPhone', res.phone);

          this.getPointsToken();
        },
      });
    }
  }

  // Get TVC Points Token
  getPointsToken(): void {
    this._TvsPointsService.getPointsToken().subscribe({
      next: (res) => {
        // Interceptor saves access_token in LocalStorage
        this.getPoints();
      },
      error: (err) => console.error(err),
    });
  }

  // Get TVC Points
  getPoints(): void {
    this._TvsPointsService.getPoints(this.data?.phone).subscribe({
      next: (res) => {
        this.points = typeof res === 'string' ? JSON.parse(res) : res;
      },
      error: (err) => console.error(err),
    });
  }

  // Change Themes (Dark | Light) Mode
  changeTheme(): void {
    this._ThemeService.enableDarkMode(!this._ThemeService.isDark());
  }
}
