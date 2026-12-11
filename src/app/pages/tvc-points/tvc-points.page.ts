import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonIcon,
  IonButtons,
  IonBackButton,
  IonRefresher,
  IonRefresherContent,
  IonSpinner,
} from '@ionic/angular/standalone';

import { RouterLink } from '@angular/router';

import { TvsPointsService } from 'src/core/services/tvs-points/tvs-points-service';
import { ThemeService } from 'src/core/services/theme/theme-service';
import { CartService } from 'src/core/services/cart/cart-service';
import { CartBarComponent } from 'src/app/components/cart-bar/cart-bar.component';
import { IonMenuButton } from '@ionic/angular/standalone';

@Component({
  selector: 'app-tvc-points',
  templateUrl: './tvc-points.page.html',
  styleUrls: ['./tvc-points.page.scss'],
  standalone: true,
  imports: [
    IonRefresherContent,
    IonRefresher,
    IonBackButton,
    IonButtons,
    IonIcon,
    IonSpinner,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    CommonModule,
    FormsModule,
    RouterLink,
    CartBarComponent,
    IonMenuButton,
  ],
})
export class TvcPointsPage implements OnInit {
  private readonly _TvsPointsService = inject(TvsPointsService);
  private readonly _CartService = inject(CartService);

  readonly _ThemeService = inject(ThemeService);

  data: any = null;
  points: any = null;
  history: any[] = [];

  token = this._CartService.token;

  isLoading = false;
  loadError = false;

  ngOnInit(): void {
    this.getInfo();
  }

  // Refresh
  handleRefresh(event: any): void {
    this.getInfo(event);
  }

  // Get User Information
  getInfo(event?: any): void {
    // Stop if there is no user token
    if (!this.token()) {
      this.clearPointsData();
      event?.target?.complete();
      return;
    }

    this.isLoading = !this.data;
    this.loadError = false;

    this._TvsPointsService.getInfo().subscribe({
      next: (res) => {
        // Check token again before continuing
        if (!this.token()) {
          this.clearPointsData();
          event?.target?.complete();
          return;
        }

        this.data = res;
        this.getPointsToken(event);
      },
      error: (err) => {
        console.error('Get user info error:', err);

        this.isLoading = false;
        this.loadError = true;

        event?.target?.complete();
      },
    });
  }

  // Get TVC Points Token
  getPointsToken(event?: any): void {
    if (!this.token()) {
      this.clearPointsData();
      event?.target?.complete();
      return;
    }

    this._TvsPointsService.getPointsToken().subscribe({
      next: () => {
        this.getPoints(event);
        this.getPointsHistory();
      },
      error: (err) => {
        console.error('Get points token error:', err);

        this.isLoading = false;
        this.loadError = true;

        event?.target?.complete();
      },
    });
  }

  // Get Points
  getPoints(event?: any): void {
    if (!this.token() || !this.data?.phone) {
      this.clearPointsData();
      event?.target?.complete();
      return;
    }

    this._TvsPointsService.getPoints(this.data?.phone).subscribe({
      next: (res) => {
        if (!this.token()) {
          this.clearPointsData();
          event?.target?.complete();
          return;
        }

        try {
          this.points = typeof res === 'string' ? JSON.parse(res) : res;
          console.log(res);

          this.isLoading = false;
          this.loadError = false;
        } catch (error) {
          console.error('Points parsing error:', error);

          this.points = null;
          this.isLoading = false;
          this.loadError = true;
        }

        event?.target?.complete();
      },
      error: (err) => {
        console.error('Get points error:', err);

        this.points = null;
        this.isLoading = false;
        this.loadError = true;

        event?.target?.complete();
      },
    });
  }

  // Get Points History
  getPointsHistory(): void {
    if (!this.token() || !this.data?.phone) return;

    this._TvsPointsService.getPointsHistory(this.data?.phone).subscribe({
      next: (res) => {
        this.history = Array.isArray(res) ? res : [];
      },
      error: (err) => {
        console.error('Get points history error:', err);
        this.history = [];
      },
    });
  }

  // Clear Points Data
  private clearPointsData(): void {
    this.data = null;
    this.points = null;
    this.history = [];

    this.isLoading = false;
    this.loadError = false;
  }
}
