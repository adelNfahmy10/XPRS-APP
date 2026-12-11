import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  effect,
  inject,
  OnInit,
} from '@angular/core';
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
import { MainHomeSliderComponent } from 'src/app/components/main-home-slider/main-home-slider.component';
import { CategoriesSliderComponent } from 'src/app/components/categories-slider/categories-slider.component';
import { BrandsSlidersComponent } from 'src/app/components/brands-sliders/brands-sliders.component';
import { SpeicalsOffersSlidersComponent } from 'src/app/components/speicals-offers-sliders/speicals-offers-sliders.component';
import { EssentialsSlidersComponent } from 'src/app/components/essentials-sliders/essentials-sliders.component';
import { TopSellingSlidersComponent } from 'src/app/components/top-selling-sliders/top-selling-sliders.component';
import { RouterLink } from '@angular/router';
import { TabsComponent } from 'src/app/components/tabs/tabs.component';
import { CartBarComponent } from 'src/app/components/cart-bar/cart-bar.component';
import { ThemeService } from 'src/core/services/theme/theme-service';
import { HomeService } from 'src/core/services/home/home-service';
import { TvsPointsService } from 'src/core/services/tvs-points/tvs-points-service';
import { CartService } from 'src/core/services/cart/cart-service';
import { SpecialSellingSlidersComponent } from 'src/app/components/special-selling-sliders/special-selling-sliders.component';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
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
    MainHomeSliderComponent,
    CategoriesSliderComponent,
    BrandsSlidersComponent,
    SpeicalsOffersSlidersComponent,
    EssentialsSlidersComponent,
    TopSellingSlidersComponent,
    RouterLink,
    TabsComponent,
    CartBarComponent,
    SpecialSellingSlidersComponent,
  ],
})
export class HomePage implements OnInit {
  readonly _ThemeService = inject(ThemeService);
  private readonly _TvsPointsService = inject(TvsPointsService);
  private readonly _CartService = inject(CartService);
  private readonly _HomeService = inject(HomeService);

  data: any = {};
  points: any;
  token = this._CartService.token;

  ngOnInit(): void {
    this.getInfo();
  }

  handleRefresh(event: any) {
    this._HomeService.getHomeData().subscribe({
      next: (res) => {
        event.target.complete();
        window.location.reload();
      },
      error: () => {
        event.target.complete();
        window.location.reload();
      },
    });
  }

  getInfo(): void {
    if (!this.token()) return;

    this._TvsPointsService.getInfo().subscribe({
      next: (res) => {
        this.data = res;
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
  // Change Themes (Dark | Light) Mode
  changeTheme() {
    this._ThemeService.enableDarkMode(!this._ThemeService.isDark());
  }
}
