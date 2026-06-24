import { Component, CUSTOM_ELEMENTS_SCHEMA, inject, signal, ViewChild } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-main',
  imports: [],
  templateUrl: './main.html',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class Main {
  private router = inject(Router);
  openMenu = signal(false);
  openUserMenu() {
    this.openMenu.set(true);
  }

  closeUserMenu() {
    this.openMenu.set(false);
  }

  close() {
    console.log('is close');
    this.router.navigate(['/login']);
  }
}
