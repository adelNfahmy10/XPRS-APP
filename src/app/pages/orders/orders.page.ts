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
  IonRefresher,
  IonRefresherContent,
} from '@ionic/angular/standalone';

import { RouterLink } from '@angular/router';
import { OrderService } from 'src/core/services/order/order-service';
import { CartBarComponent } from 'src/app/components/cart-bar/cart-bar.component';

@Component({
  selector: 'app-orders',
  templateUrl: './orders.page.html',
  styleUrls: ['./orders.page.scss'],
  standalone: true,
  imports: [
    IonRefresherContent,
    IonRefresher,
    IonBackButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    CommonModule,
    FormsModule,
    RouterLink,
    CartBarComponent,
  ],
})
export class OrdersPage implements OnInit {
  private readonly _OrderService = inject(OrderService);

  allOrders: any[] = [];
  shippingData: any;

  cancelResone: string = '';

  ngOnInit(): void {
    this.getAllOrders();
    this.getAllShipping();
  }

  // =========================
  // GET ORDERS
  // =========================

  getAllOrders(): void {
    this._OrderService.getOrders().subscribe({
      next: (res) => {
        this.allOrders = res || [];
      },
      error: (err) => {
        console.error('Get Orders Error:', err);
      },
    });
  }

  // =========================
  // REFRESH
  // =========================

  handleRefresh(event: any): void {
    this._OrderService.getOrders().subscribe({
      next: (res) => {
        this.allOrders = res || [];
        event.target.complete();
      },
      error: (err) => {
        console.error('Refresh Orders Error:', err);
        event.target.complete();
      },
    });
  }

  // =========================
  // SHIPPING
  // =========================

  getAllShipping(): void {
    this._OrderService.shippingInstruction().subscribe({
      next: (res) => {
        this.shippingData = res;
      },
      error: (err) => {
        console.error('Shipping Instructions Error:', err);
      },
    });
  }

  // =========================
  // CANCEL ORDER
  // =========================

  cancelOrder(order: any): void {
    const confirmed = window.confirm(
      `Are you sure you want to cancel order #${order.id}?`
    );

    if (!confirmed) return;

    const data = {
      status: order.status,
      reason_for_cancelation: this.cancelResone,
    };

    this._OrderService.cancelOrder(order.id, data).subscribe({
      next: () => {
        this.getAllOrders();
      },
      error: (err) => {
        console.error('Cancel Order Error:', err);
      },
    });
  }
}
