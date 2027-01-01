import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Messages } from './core/notify/messages/messages';

@Component({
  imports: [Messages, RouterOutlet],
  selector: 'app-root',
  templateUrl: './app.component.html',
})
export class AppComponent {}
