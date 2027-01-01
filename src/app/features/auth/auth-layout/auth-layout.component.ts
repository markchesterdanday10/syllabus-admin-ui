import { NgOptimizedImage } from '@angular/common';
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { ThemeMenu } from '../../../shared/theme-menu/theme-menu';

@Component({
  host: { class: 'flex min-h-dvh flex-col' },
  imports: [HlmCardImports, NgOptimizedImage, RouterOutlet, ThemeMenu],
  selector: 'app-auth-layout',
  templateUrl: './auth-layout.component.html',
})
export class AuthLayoutComponent {}
