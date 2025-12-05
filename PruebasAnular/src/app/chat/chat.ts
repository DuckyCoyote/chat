import { Component, ElementRef, EventEmitter, Input, Output, ViewChild, OnInit, OnDestroy } from '@angular/core';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faMinus, faTimes, faPaperPlane } from '@fortawesome/free-solid-svg-icons';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { EmojiComponent } from '../emoji/emoji.component';
import { SocketService, ChatMessage, ConnectedUser } from '../services/socket.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-chat',
  standalone: true,
  templateUrl: './chat.html',
  styleUrls: ['./chat.css'],
  imports: [FontAwesomeModule, FormsModule, CommonModule, EmojiComponent]
})
export class Chat implements OnInit, OnDestroy {
  @Output() chatActivo = new EventEmitter<boolean>();

  // ========================================
  // PROPIEDADES DEL CHAT
  // ========================================
  messages: ChatMessage[] = []; // Lista de mensajes
  connectedUsers: ConnectedUser[] = []; // Usuarios conectados
  messageText: string = ''; // Texto del mensaje actual
  username: string = ''; // Nombre del usuario
  isConnected: boolean = false; // Estado de conexión
  typingUsers: Set<string> = new Set(); // Usuarios escribiendo
  showJoinDialog: boolean = true; // Mostrar diálogo de unirse

  // Suscripciones (para limpiar al destruir)
  private subscriptions: Subscription[] = [];

  constructor(private socketService: SocketService) { }

  @ViewChild('chatTextarea') chatTextarea!: ElementRef<HTMLTextAreaElement>;
  
  faMinus = faMinus;
  faTimes = faTimes;
  iconEnviar = faPaperPlane;

  minimizarChat() {
    this.chatActivo.emit(false);
  }

  autoResize(event: Event): void {
    const textarea = event.target as HTMLTextAreaElement;
    const minHeight = 40;
    const maxHeight = 120;

    if (!textarea.value || textarea.value.trim() === '') {
      textarea.style.height = `${minHeight}px`;
      const chatMensajeElement = document.getElementById('chat-mensaje');
      if (chatMensajeElement) {
        chatMensajeElement.style.setProperty('--input-extra-height', '0px');
      }
      return;
    }

    textarea.style.height = `${minHeight}px`;

    const scrollHeight = textarea.scrollHeight;
    const newHeight = Math.max(minHeight, Math.min(scrollHeight, maxHeight));
    textarea.style.height = `${newHeight}px`;

    const extraHeight = newHeight - minHeight;

    const chatMensajeElement = document.getElementById('chat-mensaje');

    if (chatMensajeElement) {
      chatMensajeElement.style.setProperty('--input-extra-height', `${extraHeight}px`);
    }
  }

  // ========================================
  // CICLO DE VIDA DEL COMPONENTE
  // ========================================

  ngOnInit(): void {
    // Suscribirse a los eventos del socket
    this.setupSocketListeners();
  }

  ngOnDestroy(): void {
    // Limpiar suscripciones para evitar fugas de memoria
    this.subscriptions.forEach(sub => sub.unsubscribe());
    
    // Desconectar del socket
    if (this.isConnected) {
      this.socketService.disconnect();
    }
  }

  // ========================================
  // MÉTODOS DE CONEXIÓN
  // ========================================

  /**
   * Unirse al chat con un nombre de usuario
   */
  joinChat(): void {
    if (!this.username || this.username.trim() === '') {
      alert('Por favor ingresa un nombre de usuario');
      return;
    }

    // Conectar al servidor
    this.socketService.connect(this.username);
    this.showJoinDialog = false;
    this.isConnected = true;
  }

  /**
   * Desconectarse del chat
   */
  leaveChat(): void {
    this.socketService.disconnect();
    this.isConnected = false;
    this.showJoinDialog = true;
    this.messages = [];
    this.connectedUsers = [];
  }

  // ========================================
  // MÉTODOS DE MENSAJERÍA
  // ========================================

  /**
   * Enviar un mensaje
   */
  sendMessage(): void {
    if (!this.messageText || this.messageText.trim() === '') {
      return;
    }

    // Enviar el mensaje al servidor
    this.socketService.sendMessage(this.messageText);

    // Limpiar el input
    this.messageText = '';

    // Notificar que dejó de escribir
    this.socketService.sendTypingEvent(false);

    // Resetear el textarea
    if (this.chatTextarea) {
      const textarea = this.chatTextarea.nativeElement;
      textarea.style.height = '40px';
      const chatMensajeElement = document.getElementById('chat-mensaje');
      if (chatMensajeElement) {
        chatMensajeElement.style.setProperty('--input-extra-height', '0px');
      }
    }
  }

  /**
   * Manejar evento de teclas en el textarea
   */
  onKeyPress(event: KeyboardEvent): void {
    // Enviar con Enter (sin Shift)
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  /**
   * Manejar evento de escritura (para "está escribiendo...")
   */
  onTyping(): void {
    this.socketService.sendTypingEvent(true);

    // Después de 2 segundos sin escribir, indicar que dejó de escribir
    setTimeout(() => {
      this.socketService.sendTypingEvent(false);
    }, 2000);
  }

  // ========================================
  // CONFIGURACIÓN DE LISTENERS
  // ========================================

  /**
   * Configurar todos los listeners del socket
   */
  private setupSocketListeners(): void {
    // Escuchar nuevos mensajes
    const msgSub = this.socketService.onNewMessage().subscribe((message) => {
      this.messages.push(message);
      this.scrollToBottom();
    });
    this.subscriptions.push(msgSub);

    // Escuchar historial de mensajes
    const historySub = this.socketService.onMessageHistory().subscribe((history) => {
      this.messages = history;
      this.scrollToBottom();
    });
    this.subscriptions.push(historySub);

    // Escuchar usuarios conectados
    const userConnectedSub = this.socketService.onUserConnected().subscribe((data) => {
      console.log(`✅ ${data.username} se conectó`);
      // Puedes mostrar una notificación aquí
    });
    this.subscriptions.push(userConnectedSub);

    // Escuchar usuarios desconectados
    const userDisconnectedSub = this.socketService.onUserDisconnected().subscribe((data) => {
      console.log(`❌ ${data.username} se desconectó`);
    });
    this.subscriptions.push(userDisconnectedSub);

    // Escuchar lista de usuarios
    const usersListSub = this.socketService.onUsersList().subscribe((users) => {
      this.connectedUsers = users;
    });
    this.subscriptions.push(usersListSub);

    // Escuchar cuando alguien está escribiendo
    const typingSub = this.socketService.onUserTyping().subscribe((data) => {
      if (data.isTyping) {
        this.typingUsers.add(data.username);
      } else {
        this.typingUsers.delete(data.username);
      }
    });
    this.subscriptions.push(typingSub);

    // Escuchar desconexiones
    const disconnectSub = this.socketService.onDisconnect().subscribe((reason) => {
      console.log('Desconectado:', reason);
      this.isConnected = false;
    });
    this.subscriptions.push(disconnectSub);
  }

  // ========================================
  // MÉTODOS AUXILIARES
  // ========================================

  /**
   * Hacer scroll automático al final del chat
   */
  private scrollToBottom(): void {
    setTimeout(() => {
      const chatContainer = document.querySelector('.chat-messages');
      if (chatContainer) {
        chatContainer.scrollTop = chatContainer.scrollHeight;
      }
    }, 100);
  }

  /**
   * Obtener texto de usuarios escribiendo
   */
  getTypingText(): string {
    if (this.typingUsers.size === 0) return '';
    
    const users = Array.from(this.typingUsers);
    if (users.length === 1) {
      return `${users[0]} está escribiendo...`;
    } else if (users.length === 2) {
      return `${users[0]} y ${users[1]} están escribiendo...`;
    } else {
      return `${users.length} personas están escribiendo...`;
    }
  }

  /**
   * Formatear timestamp
   */
  formatTime(timestamp: Date): string {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('es-ES', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  }
}
