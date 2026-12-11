import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { finalize } from 'rxjs';

import {
  IonContent,
  IonRefresher,
  IonRefresherContent,
  IonHeader,
  IonToolbar,
  IonButtons,
  IonBackButton,
  IonTitle,
} from '@ionic/angular/standalone';

import { RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';

import { CartService } from 'src/core/services/cart/cart-service';
import { FavoriteService } from 'src/core/services/favorites/favorite-service';
import { CartBarComponent } from 'src/app/components/cart-bar/cart-bar.component';

@Component({
  selector: 'app-favorites',
  templateUrl: './favorites.page.html',
  styleUrls: ['./favorites.page.scss'],
  standalone: true,
  imports: [
    IonTitle,
    IonBackButton,
    IonButtons,
    IonToolbar,
    IonHeader,
    CommonModule,
    IonContent,
    IonRefresher,
    IonRefresherContent,
    RouterLink,
    CartBarComponent,
  ],
})
export class FavoritesPage implements OnInit {
  private readonly _ToastrService = inject(ToastrService);
  private readonly _CartService = inject(CartService);
  private readonly _FavoriteService = inject(FavoriteService);

  favoritesItems = this._FavoriteService.favoriteItems;

  cartId = this._CartService.cartId;

  fadeItems = new Set<number>();

  ngOnInit(): void {
    this.getAllCart();
  }

  // Refresh Page
  handleRefresh(event: any): void {
    this.getAllCart(event);
  }

  // Get Cart Products
  getAllCart(event?: any): void {
    const currentCartId = this.cartId();

    if (!currentCartId) {
      event?.target?.complete();
      return;
    }

    this._CartService
      .getCart(currentCartId)
      .pipe(
        finalize(() => {
          event?.target?.complete();
        })
      )
      .subscribe({
        next: (res) => {
          const products = res?.cartproduct || [];

          this._CartService.cartProducts.set(products);
          this._CartService.cartCount.set(products.length);
        },
        error: (err) => {
          console.error('Get cart error:', err);
        },
      });
  }

  // Favorite Status
  isFavorite(item: any): boolean {
    return this._FavoriteService.isFavorite(item);
  }

  // Add / Remove Favorite
  addToFavorite(item: any): void {
    const added = this._FavoriteService.toggle(item);

    if (added) {
      this._ToastrService.success('Product added to favorites successfully');

      this.fadeItems.add(item.id);

      setTimeout(() => {
        this.fadeItems.delete(item.id);
      }, 1000);
    } else {
      this._ToastrService.warning(
        'Product removed from favorites successfully'
      );
    }
  }

  // Favorite Animation
  showFadeAnimation(item: any): boolean {
    return this.fadeItems.has(item.id);
  }

  // Check Cart
  isCart(item: any): boolean {
    return this._CartService
      .cartProducts()
      .some((cartItem: any) => cartItem.product?.id === item.id);
  }

  // Get Cart Item
  getCartItem(item: any): any {
    return this._CartService
      .cartProducts()
      .find((cartItem: any) => cartItem.product?.id === item.id);
  }

  // Add / Remove Cart Product
  addToCart(item: any): void {
    const cartItem = this.getCartItem(item);

    // Remove if already in cart
    if (cartItem) {
      this._CartService.deleteCart(cartItem.id).subscribe({
        next: () => {
          this.getAllCart();

          this._ToastrService.warning('Product removed from cart successfully');
        },
        error: (err) => {
          console.error('Remove cart item error:', err);
        },
      });

      return;
    }

    const currentCartId = this.cartId();

    const data = {
      product: item.id,
      cart: currentCartId === '0' ? 0 : currentCartId,
      quantity: item.quantity || 1,
      product_property: null,
      card: null,
      branded_page_product: null,
      insurance: null,
    };

    this._CartService.addCartProduct(data).subscribe({
      next: () => {
        this.getAllCart();

        this._ToastrService.success('Product added to cart successfully');
      },
      error: (err) => {
        console.error('Add cart item error:', err);
      },
    });
  }

  // Handle Broken Images
  onImageError(event: Event): void {
    const image = event.target as HTMLImageElement;

    if (image.dataset['fallbackApplied']) {
      image.style.visibility = 'hidden';
      return;
    }

    image.dataset['fallbackApplied'] = 'true';
    image.src = 'assets/icon/xprs_spinner.gif';
  }
}
