import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { finalize } from 'rxjs';

import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButtons,
  IonBackButton,
  IonRefresher,
  IonRefresherContent,
  IonSpinner,
} from '@ionic/angular/standalone';

import { RouterLink } from '@angular/router';

import { BrandService } from 'src/core/services/brands/brand-service';
import { CartBarComponent } from 'src/app/components/cart-bar/cart-bar.component';

@Component({
  selector: 'app-brands',
  templateUrl: './brands.page.html',
  styleUrls: ['./brands.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonRefresher,
    IonRefresherContent,
    IonSpinner,
    RouterLink,
    CartBarComponent,
  ],
})
export class BrandsPage implements OnInit {
  private readonly _BrandService = inject(BrandService);

  allBrands: any[] = [];
  isLoading = false;

  ngOnInit(): void {
    this.getAllBrands();
  }

  // Sort brands: available images first
  private sortBrands(brands: any[]): any[] {
    return [...brands].sort((a, b) => Number(b.hasImage) - Number(a.hasImage));
  }

  // Get All Brands
  getAllBrands(event?: any): void {
    this.isLoading = !event && !this.allBrands.length;

    this._BrandService
      .getBrands()
      .pipe(
        finalize(() => {
          this.isLoading = false;
          event?.target?.complete();
        })
      )
      .subscribe({
        next: (res) => {
          const brands = Array.isArray(res) ? res : [];

          this.allBrands = this.sortBrands(
            brands.map((brand: any) => ({
              ...brand,
              hasImage:
                typeof brand.picture === 'string' &&
                brand.picture.trim().length > 0,
            }))
          );
        },
        error: (err) => {
          console.error('Get brands error:', err);
        },
      });
  }

  // Refresh
  handleRefresh(event: any): void {
    this.getAllBrands(event);
  }

  // Handle Broken Images
  onImageError(brand: any): void {
    if (!brand.hasImage) return;

    brand.hasImage = false;
    this.allBrands = this.sortBrands(this.allBrands);
  }
}
