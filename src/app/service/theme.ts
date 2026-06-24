import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { setTheme } from '@ui5/webcomponents-base/dist/config/Theme.js';

@Injectable({
  providedIn: 'root',
})
export class Theme {
  private darkMode = new BehaviorSubject<boolean>(false);
  public isDarkMode = this.darkMode.asObservable();

  constructor() {
    // Verifica la preferencia del usuario o el estado guardado
    const savedTheme = localStorage.getItem('darkMode');
    if (savedTheme) {
      this.setDarkMode(savedTheme === 'true');
    } else {
      // Usar preferencia del sistema si está disponible
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      this.setDarkMode(prefersDark);
    }
  }

  toggleDarkMode(): void {
    this.setDarkMode(!this.darkMode.value);
  }

  setDarkMode(isDarkMode: boolean): void {
    this.darkMode.next(isDarkMode);
    localStorage.setItem('darkMode', isDarkMode.toString());

    if (isDarkMode) {
      setTimeout(() => {
        setTheme('sap_horizon_dark');
      }, 200);
      document.body.classList.add('dark-theme');
    } else {
      setTimeout(() => {
        setTheme('sap_horizon');
      }, 200);
      document.body.classList.remove('dark-theme');
    }
  }
}
