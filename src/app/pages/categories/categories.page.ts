import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButtons,
  IonMenuButton,
  IonRefresher,
  IonRefresherContent,
  IonFooter,
} from '@ionic/angular/standalone';
import { HomeService } from 'src/core/services/home/home-service';
import { RouterLink } from '@angular/router';
import { TabsComponent } from 'src/app/components/tabs/tabs.component';
import { CartBarComponent } from 'src/app/components/cart-bar/cart-bar.component';
import { ThemeService } from 'src/core/services/theme/theme-service';

@Component({
  selector: 'app-categories',
  templateUrl: './categories.page.html',
  styleUrls: ['./categories.page.scss'],
  standalone: true,
  imports: [
    IonFooter,
    IonRefresherContent,
    IonRefresher,
    IonButtons,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    CommonModule,
    FormsModule,
    IonMenuButton,
    RouterLink,
    TabsComponent,
    CartBarComponent,
  ],
})
export class CategoriesPage implements OnInit {
  private readonly _HomeService = inject(HomeService);
  readonly _ThemeService = inject(ThemeService);

  categories: any[] = [];

  ngOnInit() {
    this.getAllCategories();
  }

  handleRefresh(event: any) {
    this._HomeService.getCategories().subscribe({
      next: (res) => {
        this.categories = res;
        event.target.complete();

        console.log(this.categories);
      },
      error: () => {
        event.target.complete();
      },
    });
  }

  getAllCategories(): void {
    this._HomeService.getCategories().subscribe({
      next: (res) => {
        this.categories = res;
      },
    });
  }
}
