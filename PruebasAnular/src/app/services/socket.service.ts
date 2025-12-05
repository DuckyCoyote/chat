import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { Observable } from 'rxjs';

// ========================================
// INTERFACES PARA TIPAR LOS DATOS
// ========================================
export interface ChatMessage {
  id: string;
  username: string;
  message: string;
  timestamp: Date;
  room?: string;
}

export interface ConnectedUser {
  id: string;
  username: string;
  rooms: string[];
}

export interface UserEvent {
  id: string;
  username: string;
  message: string;
}

export interface TypingEvent {
  username: string;
  isTyping: boolean;
}

// ========================================
// SERVICIO DE SOCKET.IO
// ========================================
// Este servicio gestiona toda la comunicación en tiempo real
// con el servidor de sockets

@Injectable({
  providedIn: 'root'
})
export class SocketService {
  // Instancia del socket - se conecta al servidor
  private socket: Socket;
  
  // URL del servidor (ajústala según tu configuración)
  private readonly SERVER_URL = 'http://localhost:3000';
  
  // Estado de conexión
  public isConnected = false;
  
  // Usuario actual
  public currentUsername: string = '';

  constructor() {
    // Inicializamos el socket pero NO conectamos automáticamente
    this.socket = io(this.SERVER_URL, {
      autoConnect: false, // Conectaremos manualmente cuando el usuario se una
      transports: ['websocket', 'polling'], // Métodos de transporte
      reconnection: true, // Reconectar automáticamente si se pierde la conexión
      reconnectionAttempts: 5, // Intentos de reconexión
      reconnectionDelay: 1000 // Delay entre intentos (ms)
    });

    // Escuchamos eventos de conexión/desconexión
    this.setupConnectionListeners();
  }

  // ========================================
  // MÉTODOS DE CONEXIÓN
  // ========================================

  /**
   * Conecta al servidor y se une al chat con un nombre de usuario
   */
  public connect(username: string): void {
    this.currentUsername = username;
    this.socket.connect();
    
    // Esperamos a que se establezca la conexión
    this.socket.on('connect', () => {
      console.log('✅ Conectado al servidor de sockets');
      this.isConnected = true;
      // Enviamos el evento de unirse al chat
      this.socket.emit('join-chat', username);
    });
  }

  /**
   * Desconecta del servidor
   */
  public disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.isConnected = false;
      console.log('❌ Desconectado del servidor');
    }
  }

  // ========================================
  // MÉTODOS PARA ENVIAR EVENTOS
  // ========================================

  /**
   * Envía un mensaje al chat
   */
  public sendMessage(message: string, room: string = 'general'): void {
    if (!this.isConnected) {
      console.warn('No estás conectado al servidor');
      return;
    }
    this.socket.emit('send-message', { message, room });
  }

  /**
   * Notifica que el usuario está escribiendo
   */
  public sendTypingEvent(isTyping: boolean, room: string = 'general'): void {
    this.socket.emit('typing', { isTyping, room });
  }

  /**
   * Unirse a una sala específica
   */
  public joinRoom(roomName: string): void {
    this.socket.emit('join-room', roomName);
  }

  /**
   * Salir de una sala
   */
  public leaveRoom(roomName: string): void {
    this.socket.emit('leave-room', roomName);
  }

  // ========================================
  // MÉTODOS PARA ESCUCHAR EVENTOS (Observables)
  // ========================================

  /**
   * Escucha nuevos mensajes del servidor
   * Retorna un Observable para suscribirse desde los componentes
   */
  public onNewMessage(): Observable<ChatMessage> {
    return new Observable((observer) => {
      this.socket.on('new-message', (message: ChatMessage) => {
        observer.next(message);
      });

      // Cleanup cuando se desuscribe
      return () => {
        this.socket.off('new-message');
      };
    });
  }

  /**
   * Escucha el historial de mensajes al conectarse
   */
  public onMessageHistory(): Observable<ChatMessage[]> {
    return new Observable((observer) => {
      this.socket.on('message-history', (history: ChatMessage[]) => {
        observer.next(history);
      });

      return () => {
        this.socket.off('message-history');
      };
    });
  }

  /**
   * Escucha cuando un usuario se conecta
   */
  public onUserConnected(): Observable<UserEvent> {
    return new Observable((observer) => {
      this.socket.on('user-connected', (data: UserEvent) => {
        observer.next(data);
      });

      return () => {
        this.socket.off('user-connected');
      };
    });
  }

  /**
   * Escucha cuando un usuario se desconecta
   */
  public onUserDisconnected(): Observable<UserEvent> {
    return new Observable((observer) => {
      this.socket.on('user-disconnected', (data: UserEvent) => {
        observer.next(data);
      });

      return () => {
        this.socket.off('user-disconnected');
      };
    });
  }

  /**
   * Escucha la lista de usuarios conectados
   */
  public onUsersList(): Observable<ConnectedUser[]> {
    return new Observable((observer) => {
      this.socket.on('users-list', (users: ConnectedUser[]) => {
        observer.next(users);
      });

      return () => {
        this.socket.off('users-list');
      };
    });
  }

  /**
   * Escucha cuando alguien está escribiendo
   */
  public onUserTyping(): Observable<TypingEvent> {
    return new Observable((observer) => {
      this.socket.on('user-typing', (data: TypingEvent) => {
        observer.next(data);
      });

      return () => {
        this.socket.off('user-typing');
      };
    });
  }

  /**
   * Escucha eventos de conexión exitosa
   */
  public onConnect(): Observable<void> {
    return new Observable((observer) => {
      this.socket.on('connect', () => {
        observer.next();
      });

      return () => {
        this.socket.off('connect');
      };
    });
  }

  /**
   * Escucha eventos de desconexión
   */
  public onDisconnect(): Observable<string> {
    return new Observable((observer) => {
      this.socket.on('disconnect', (reason: string) => {
        observer.next(reason);
      });

      return () => {
        this.socket.off('disconnect');
      };
    });
  }

  /**
   * Escucha errores
   */
  public onError(): Observable<any> {
    return new Observable((observer) => {
      this.socket.on('error', (error: any) => {
        observer.next(error);
      });

      return () => {
        this.socket.off('error');
      };
    });
  }

  // ========================================
  // MÉTODOS PRIVADOS
  // ========================================

  /**
   * Configura los listeners básicos de conexión
   */
  private setupConnectionListeners(): void {
    this.socket.on('connect', () => {
      this.isConnected = true;
      console.log('🔌 Socket conectado');
    });

    this.socket.on('disconnect', (reason) => {
      this.isConnected = false;
      console.log('🔌 Socket desconectado:', reason);
    });

    this.socket.on('connect_error', (error) => {
      console.error('❌ Error de conexión:', error);
    });
  }

  // ========================================
  // GETTERS
  // ========================================

  /**
   * Retorna el ID del socket actual
   */
  public getSocketId(): string {
    return this.socket.id || '';
  }

  /**
   * Verifica si está conectado
   */
  public connected(): boolean {
    return this.socket.connected;
  }
}
