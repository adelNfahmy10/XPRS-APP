import { NgStyle } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CartService } from 'src/core/services/cart/cart-service';
import { ThemeService } from 'src/core/services/theme/theme-service';

@Component({
  selector: 'app-tabs',
  templateUrl: './tabs.component.html',
  styleUrls: ['./tabs.component.scss'],
  imports: [RouterLink, NgStyle, RouterLinkActive],
})
export class TabsComponent {
  readonly _ThemeService = inject(ThemeService);
  private readonly _CartService = inject(CartService);

  token = this._CartService.token;

  // Change Themes (Dark | Light) Mode
  changeTheme() {
    this._ThemeService.enableDarkMode(!this._ThemeService.isDark());
  }
}
