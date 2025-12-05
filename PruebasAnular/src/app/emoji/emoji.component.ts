import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { EmojiModule } from '@ctrl/ngx-emoji-mart/ngx-emoji';
import { PickerModule } from '@ctrl/ngx-emoji-mart';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-emoji',
  templateUrl: './emoji.component.html',
  styleUrls: ['./emoji.component.css'],
  imports: [CommonModule, EmojiModule, PickerModule]
})
export class EmojiComponent implements OnInit {

  @Output() mandarEmoji = new EventEmitter<any>();
  verEmojis: boolean = false;

  i18n = {
    search: 'Buscar',
    clear: 'Borrar',
    notfound: 'No se encontraron emoji',
    skintext: 'Elige tu tono predeterminado',
    categories: {
      search: 'Resultados de la búsqueda',
      recent: 'Usado frecuentemente',
      people: 'Emoticonos y Gente',
      nature: 'Animales y naturaleza',
      foods: 'Comida y bebida',
      activity: 'Actividad',
      places: 'Viajes y lugares',
      objects: 'Objetos',
      symbols: 'Símbolos',
      flags: 'Banderas',
      custom: 'Personalizado',
      }
  }

  constructor() { }

  ngOnInit() {
  }

  handleClick($event: any) {
    const { native: emoji } = $event.emoji;
    this.mandarEmoji.emit(emoji);
  }
}
