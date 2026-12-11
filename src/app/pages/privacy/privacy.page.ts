import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

import {
  IonContent,
  IonRefresher,
  IonRefresherContent,
  IonHeader,
  IonButtons,
  IonToolbar,
  IonBackButton,
  IonTitle,
} from '@ionic/angular/standalone';

import { finalize } from 'rxjs';
import { ToastrService } from 'ngx-toastr';

import { DeliveryService } from 'src/core/services/delivery/delivery-service';
import { ThemeService } from 'src/core/services/theme/theme-service';
import { CartBarComponent } from 'src/app/components/cart-bar/cart-bar.component';

@Component({
  selector: 'app-privacy',
  templateUrl: './privacy.page.html',
  styleUrls: ['./privacy.page.scss'],
  standalone: true,
  imports: [
    IonTitle,
    IonBackButton,
    IonToolbar,
    IonButtons,
    IonHeader,
    CommonModule,
    IonContent,
    IonRefresher,
    IonRefresherContent,
    CartBarComponent
],
})
export class PrivacyPage implements OnInit {
  private readonly _DeliveryService = inject(DeliveryService);
  private readonly _ToastrService = inject(ToastrService);

  readonly _ThemeService = inject(ThemeService);

  deliveryContent: any[] = [];
  isLoading = signal(false);

  ngOnInit(): void {
    this.getDeliveryContent();
  }

  // Refresh Content
  handleRefresh(event: any): void {
    this.loadDeliveryContent(event);
  }

  // Get Delivery Content
  getDeliveryContent(): void {
    if (this.isLoading()) return;

    this.loadDeliveryContent();
  }

  private loadDeliveryContent(event?: any): void {
    this.isLoading.set(true);

    this._DeliveryService
      .shippingPgae()
      .pipe(
        finalize(() => {
          this.isLoading.set(false);
          event?.target?.complete();
        })
      )
      .subscribe({
        next: (res) => {
          this.deliveryContent = Array.isArray(res) ? res : [];
        },

        error: (err) => {
          console.error('Get Delivery Content Error:', err);

          this._ToastrService.error(
            'Unable to load shipping information. Please try again.',
            'Something Went Wrong'
          );
        },
      });
  }
}
