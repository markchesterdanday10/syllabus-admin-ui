import { NgOptimizedImage } from '@angular/common';
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { ThemeMenuComponent } from '../../../shared/theme-menu/theme-menu.component';

@Component({
  host: { class: 'flex min-h-dvh flex-col' },
  imports: [HlmCardImports, NgOptimizedImage, RouterOutlet, ThemeMenuComponent],
  selector: 'app-auth-layout',
  templateUrl: './auth-layout.component.html',
})
export class AuthLayoutComponent {}
