import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  OnInit,
  inject,
  signal,
} from '@angular/core';

import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import {
  IonApp,
  IonSplitPane,
  IonMenu,
  IonContent,
  IonList,
  IonMenuToggle,
  IonItem,
  IonLabel,
  IonRouterOutlet,
} from '@ionic/angular/standalone';

import { NgxSpinnerComponent } from 'ngx-spinner';
import { Capacitor } from '@capacitor/core';
import { PushNotifications } from '@capacitor/push-notifications';

import { CartService } from 'src/core/services/cart/cart-service';
import { FavoriteService } from 'src/core/services/favorites/favorite-service';
import { ThemeService } from 'src/core/services/theme/theme-service';
import { TvsPointsService } from 'src/core/services/tvs-points/tvs-points-service';
import { DecimalPipe } from '@angular/common';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive,
    NgxSpinnerComponent,
    IonApp,
    IonSplitPane,
    IonMenu,
    IonContent,
    IonList,
    IonMenuToggle,
    IonItem,
    IonLabel,
    IonRouterOutlet,
    DecimalPipe,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class AppComponent implements OnInit {
  private readonly _CartService = inject(CartService);
  private readonly _FavoriteService = inject(FavoriteService);
  private readonly _TvsPointsService = inject(TvsPointsService);

  readonly _ThemeService = inject(ThemeService);
  private readonly _Router = inject(Router);

  readonly token = this._CartService.token;
  readonly cartId = this._CartService.cartId;
  readonly favCount = this._FavoriteService.favoriteItemCount;

  userName: string = '';
  isClosing = signal(false);
  showWelcome = false;

  private isWelcomeClosing = false;

  readonly appPages = [
    {
      title: 'Home',
      url: '/home',
      icon: 'fa-solid fa-house',
    },
    {
      title: 'Shop',
      url: '/categories',
      icon: 'fa-solid fa-store',
    },
    {
      title: 'Store Locator',
      url: '/store-locator',
      icon: 'fa-solid fa-location-dot',
    },
    {
      title: 'Brands',
      url: '/brands',
      icon: 'fa-solid fa-tags',
    },
    {
      title: 'My Favorites',
      url: '/favorites',
      icon: 'fa-solid fa-heart',
    },
    {
      title: 'About',
      url: '/about',
      icon: 'fa-solid fa-circle-info',
    },
    {
      title: 'Contact Us',
      url: '/contact-us',
      icon: 'fa-solid fa-headset',
    },
    {
      title: 'Privacy',
      url: '/privacy',
      icon: 'fa-solid fa-shield-halved',
    },
  ];

  constructor() {
    this.checkFirstVisit();
  }

  ngOnInit(): void {
    // Load Saved Theme
    this._ThemeService.loadTheme();

    this.getInfo();

    // Initialize Push Notifications
    if (Capacitor.isNativePlatform()) {
      this.initPush();
    }

    // Initialize Cart
    this.initializeCart();
  }

  // FIRST VISIT
  private checkFirstVisit(): void {
    const isFirstVisit = localStorage.getItem('isFirstVisit');

    if (!isFirstVisit) {
      this.showWelcome = true;
    }
  }

  // CLOSE WELCOME
  closeWelcome(type: 'login' | 'register' | 'home'): void {
    if (this.isWelcomeClosing) return;

    this.isWelcomeClosing = true;
    this.isClosing.set(true);

    localStorage.setItem('isFirstVisit', 'false');

    setTimeout(() => {
      this.showWelcome = false;
      this.isClosing.set(false);
      this.isWelcomeClosing = false;

      this._Router.navigate([`/${type}`]);
    }, 250);
  }

  // INITIALIZE CART
  private initializeCart(): void {
    const id = this.cartId();

    if (!id && !this.token()) {
      this.addCart();
      return;
    }

    this.getCart();
  }

  // ADD CART
  addCart(): void {
    this._CartService.addCart().subscribe({
      next: (res) => {
        if (!res?.id) return;

        const cartId = String(res.id);

        localStorage.setItem('xprsCartId', cartId);
        localStorage.setItem('userCartId', cartId);

        this.cartId.set(cartId);

        console.log('Cart Created Successfully:', cartId);
      },

      error: (err) => {
        console.error('Add Cart Error:', err);
      },
    });
  }

  // GET CART
  getCart(): void {
    const id = this.cartId();

    if (!id) return;

    this._CartService.getCart(id).subscribe({
      next: (res) => {
        const products = res?.cartproduct || [];

        if (products.length === 0) {
          localStorage.removeItem('xprsCartId');
          this.cartId.set(null);

          this.addCart();
        }
      },

      error: (err) => {
        console.error('Get Cart Error:', err);

        localStorage.removeItem('xprsCartId');
        this.cartId.set(null);

        this.addCart();
      },
    });
  }

  // PUSH NOTIFICATIONS
  async initPush(): Promise<void> {
    try {
      // Request Permission
      const permission = await PushNotifications.requestPermissions();

      if (permission.receive !== 'granted') {
        console.log('Push notification permission denied.');
        return;
      }

      // Registration Success
      await PushNotifications.addListener('registration', (token) => {
        console.log('FCM Token:', token.value);
      });

      // Registration Error
      await PushNotifications.addListener('registrationError', (error) => {
        console.error('Push Registration Error:', error);
      });

      // Notification Received
      await PushNotifications.addListener(
        'pushNotificationReceived',
        (notification) => {
          console.log('Notification Received:', notification);
        }
      );

      // Notification Clicked
      await PushNotifications.addListener(
        'pushNotificationActionPerformed',
        (action) => {
          console.log('Notification Action:', action);
        }
      );

      // Register Device
      await PushNotifications.register();
    } catch (error) {
      console.error('Push Initialization Error:', error);
    }
  }

  data: any = {};
  points: any;

  getInfo(): void {
    if (!this.token()) return;

    this._TvsPointsService.getInfo().subscribe({
      next: (res) => {
        this.data = res;

        this.userName = [res?.firstname, res?.lastname]
          .filter((name: string) => !!name?.trim())
          .join(' ');

        this.getPointsToken();
      },
      error: (err) => console.error('Get Info Error:', err),
    });
  }

  getPointsToken(): void {
    const phone = this.data?.phone?.trim();

    // No phone number, no need to request points
    if (!phone) {
      this.points = null;
      return;
    }

    this._TvsPointsService.getPointsToken().subscribe({
      next: () => {
        this.getPoints();
      },
      error: (err) => {
        console.error('Points Token Error:', err);
        this.points = null;
      },
    });
  }

  getPoints(): void {
    const phone = this.data?.phone?.trim();

    if (!phone) {
      this.points = null;
      return;
    }

    this._TvsPointsService.getPoints(phone).subscribe({
      next: (res) => {
        try {
          this.points = typeof res === 'string' ? JSON.parse(res) : res;
        } catch {
          this.points = null;
        }
      },
      error: (err) => {
        this.points = null;

        if (err.status === 0) {
          console.warn('Points API connection failed.');
          return;
        }

        if (err.status === 500 || err.status === 404) {
          console.warn('No points account found for this phone.');
          return;
        }

        console.error('Get Points Error:', err);
      },
    });
  }
  // CHANGE THEME
  changeTheme(): void {
    this._ThemeService.enableDarkMode(!this._ThemeService.isDark());
  }
}
