import { Component } from '@angular/core';
import { Chat } from './chat/chat';
import { CommonModule } from '@angular/common';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faTimes } from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'app-root',
  standalone: true,
  templateUrl: './app.html',
  styleUrls: ['./app.css'],
  imports: [FontAwesomeModule, CommonModule, Chat]
})
export class App {
  faTimes = faTimes;
  chatActivo: boolean = false;

  abrirChat() {
    this.chatActivo = !this.chatActivo;
    console.log(this.chatActivo);
  }

  minimizarChat(chatActivo: boolean) {
    this.chatActivo = chatActivo;
  }

}
