import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButtons,
  IonBackButton,
  IonItem,
  IonList,
  IonItemSliding,
  IonLabel,
  IonItemOptions,
  IonItemOption,
  IonRefresher,
  IonRefresherContent,
} from '@ionic/angular/standalone';

import { RouterLink } from '@angular/router';

import { CartService } from 'src/core/services/cart/cart-service';
import { CheckoutService } from 'src/core/services/checkout/checkout-service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-cart',
  templateUrl: './cart.page.html',
  styleUrls: ['./cart.page.scss'],
  standalone: true,
  imports: [
    IonRefresherContent,
    IonRefresher,
    IonItemOption,
    IonItemOptions,
    IonLabel,
    IonItemSliding,
    IonList,
    IonItem,
    IonBackButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    CommonModule,
    FormsModule,
    RouterLink,
  ],
})
export class CartPage implements OnInit {
  private readonly _CartService = inject(CartService);
  private readonly _CheckoutService = inject(CheckoutService);
  private readonly _ToastrService = inject(ToastrService);

  cartCount = this._CartService.cartCount;
  cartProducts = this._CartService.cartProducts;
  subTotal = this._CartService.subTotal;
  shippingValue = this._CheckoutService.shippingValue;
  cartId = this._CartService.cartId;

  // Every product is limited to one item.
  readonly MAX_PRODUCT_QUANTITY = 1;

  quantities: Record<number, number> = {};

  isLoading = false;

  ngOnInit(): void {
    this.getAllCart();
  }

  // ==========================================
  // CART ID
  // ==========================================

  private resolveCartId(): string | null {
    const currentId = this.cartId();

    if (currentId && currentId !== 'null' && currentId !== 'undefined') {
      return String(currentId);
    }

    const userCartId = localStorage.getItem('userCartId');
    const guestCartId = localStorage.getItem('xprsCartId');

    const id = userCartId || guestCartId;

    if (!id || id === 'null' || id === 'undefined') {
      return null;
    }

    this.cartId.set(id);

    return id;
  }

  // ==========================================
  // CART TOTAL
  // ==========================================

  private getProductPrice(item: any): number {
    return Number(item?.product?.price ?? item?.price ?? 0);
  }

  private calculateCartTotal(products: any[]): number {
    return products.reduce((total, item) => {
      const price = this.getProductPrice(item);
      const quantity = this.getQuantity(item);

      return total + price * quantity;
    }, 0);
  }

  private updateCartState(res: any): void {
    const products = res?.cartproduct ?? [];

    console.log(products);

    this.cartProducts.set(products);
    this.cartCount.set(products.length);

    // Initialize each cart item with quantity = 1.
    this.quantities = {};

    products.forEach((item: any) => {
      this.quantities[item.id] = this.MAX_PRODUCT_QUANTITY;
    });

    // Prefer backend total when available.
    const apiTotal = Number(res?.product?.price);

    const total =
      res?.total !== null &&
      res?.total !== undefined &&
      Number.isFinite(apiTotal)
        ? apiTotal
        : this.calculateCartTotal(products);

    this.subTotal.set(total);
  }

  // ==========================================
  // GET CART
  // ==========================================

  getAllCart(): void {
    const id = this.resolveCartId();

    if (!id) {
      this.cartProducts.set([]);
      this.cartCount.set(0);
      this.subTotal.set(0);
      return;
    }

    this.isLoading = true;

    this._CartService.getCart(id).subscribe({
      next: (res) => {
        this.isLoading = false;
        this.updateCartState(res);
      },

      error: (err) => {
        this.isLoading = false;
        console.error('Get Cart Error:', err);

        this._ToastrService.error(
          'Unable to load your cart. Please try again.'
        );
      },
    });
  }

  // ==========================================
  // REFRESH
  // ==========================================

  handleRefresh(event: any): void {
    const id = this.resolveCartId();

    if (!id) {
      event.target.complete();
      return;
    }

    this._CartService.getCart(id).subscribe({
      next: (res) => {
        event.target.complete();
        this.updateCartState(res);
      },

      error: (err) => {
        console.error('Refresh Cart Error:', err);

        this._ToastrService.error('Unable to refresh your cart.');
      },
    });
  }

  // ==========================================
  // QUANTITY
  // ==========================================

  getQuantity(item: any): number {
    return this.MAX_PRODUCT_QUANTITY;
  }

  increaseQuantity(item: any): void {
    // Quantity is fixed to 1.
    return;
  }

  decreaseQuantity(item: any): void {
    // Quantity is fixed to 1.
    return;
  }

  updateProductCount(item: any): void {
    const id = this.resolveCartId();

    if (!id) {
      this._ToastrService.error('Cart not found.');
      return;
    }

    const data = {
      cart: id === '0' ? 0 : id,
      product: item.product?.id ?? item.product,
      product_property: item.product_property,
      quantity: this.MAX_PRODUCT_QUANTITY,
    };

    this._CartService.updateCartProduct(data).subscribe({
      next: () => {
        this.getAllCart();
      },

      error: (err) => {
        console.error('Update Product Quantity Error:', err);

        this._ToastrService.warning(
          'This product is limited to 1 item per order.'
        );

        this.quantities[item.id] = this.MAX_PRODUCT_QUANTITY;
      },
    });
  }

  // ==========================================
  // DELETE PRODUCT
  // ==========================================

  deleteProductInCart(productId: any): void {
    this._CartService.deleteCart(productId).subscribe({
      next: () => {
        this._ToastrService.success('Product removed from cart successfully.');

        this.getAllCart();
      },

      error: (err) => {
        console.error('Delete Cart Product Error:', err);

        this._ToastrService.error(
          'Unable to remove this product. Please try again.'
        );
      },
    });
  }
}
