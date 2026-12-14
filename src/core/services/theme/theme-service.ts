import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  isDark = signal(true);

  enableDarkMode(isDark: boolean): void {
    this.isDark.set(isDark);

    document.body.classList.toggle('dark', isDark);

    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  }

  loadTheme(): void {
    const savedTheme = localStorage.getItem('theme');

    // Default theme is Dark
    const isDark = savedTheme === null || savedTheme === 'dark';

    this.isDark.set(isDark);

    document.body.classList.toggle('dark', isDark);

    if (savedTheme === null) {
      localStorage.setItem('theme', 'dark');
    }
  }
}
