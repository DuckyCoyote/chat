# 🚀 Sistema de Chat en Tiempo Real con Socket.IO

Este proyecto implementa un sistema de chat en tiempo real usando **Socket.IO** en el backend (Node.js + Express) y **Angular** en el frontend.

---

## 📋 Tabla de Contenidos

1. [Arquitectura del Sistema](#-arquitectura-del-sistema)
2. [Componentes Principales](#-componentes-principales)
3. [Instalación y Configuración](#-instalación-y-configuración)
4. [Cómo Funciona](#-cómo-funciona)
5. [Eventos de Socket](#-eventos-de-socket)
6. [Uso](#-uso)

---

## 🏗️ Arquitectura del Sistema

```
┌─────────────────────────────────────────────────────────────┐
│                    CLIENTE (Angular)                        │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Chat Component                                      │   │
│  │  - Interfaz de usuario                               │   │
│  │  - Input de mensajes                                 │   │
│  │  - Lista de mensajes                                 │   │
│  └──────────────────┬──────────────────────────────────┘   │
│                     │                                        │
│  ┌──────────────────▼──────────────────────────────────┐   │
│  │  Socket Service                                      │   │
│  │  - Gestiona conexión WebSocket                       │   │
│  │  - Emite eventos al servidor                         │   │
│  │  - Escucha eventos del servidor                      │   │
│  └──────────────────┬──────────────────────────────────┘   │
└────────────────────┼────────────────────────────────────────┘
                     │
                     │ WebSocket Connection
                     │ (Bidireccional)
                     │
┌────────────────────▼────────────────────────────────────────┐
│              SERVIDOR (Node.js + Socket.IO)                 │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Express HTTP Server                                 │   │
│  │  - Rutas API REST (opcional)                         │   │
│  │  - Verificación de estado                            │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                              │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Socket.IO Server                                    │   │
│  │  - Gestiona conexiones de clientes                   │   │
│  │  - Maneja eventos (mensajes, typing, etc.)          │   │
│  │  - Broadcasting a múltiples clientes                 │   │
│  │  - Gestión de salas (rooms)                          │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                              │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Data Storage (En Memoria)                           │   │
│  │  - Map de usuarios conectados                        │   │
│  │  - Array de historial de mensajes                    │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

---

## 🧩 Componentes Principales

### **Backend (sockets/src/server.ts)**

#### 1. **Express App** 🌐
```typescript
const app = express();
```
- Maneja peticiones HTTP tradicionales
- Sirve rutas API REST
- Middleware CORS para permitir conexiones cross-origin

#### 2. **HTTP Server** 🖥️
```typescript
const httpServer = createServer(app);
```
- Servidor HTTP nativo de Node.js
- Necesario para que Socket.IO funcione
- Envuelve la aplicación Express

#### 3. **Socket.IO Server** 🔌
```typescript
const io = new Server(httpServer, { cors: {...} });
```
- Motor de comunicación en tiempo real
- Gestiona conexiones WebSocket
- Permite comunicación bidireccional instantánea

#### 4. **Estructuras de Datos** 💾
```typescript
const connectedUsers = new Map<string, ConnectedUser>();
const messageHistory: ChatMessage[] = [];
```
- **connectedUsers**: Mapa de usuarios activos (ID → Usuario)
- **messageHistory**: Array con últimos 100 mensajes

---

### **Frontend (Angular)**

#### 1. **Socket Service** (socket.service.ts) 🔧
- **Propósito**: Capa de abstracción para Socket.IO
- **Responsabilidades**:
  - Gestionar conexión/desconexión
  - Emitir eventos al servidor
  - Exponer Observables para escuchar eventos
  - Mantener estado de conexión

#### 2. **Chat Component** (chat.ts) 💬
- **Propósito**: Interfaz de usuario del chat
- **Responsabilidades**:
  - Mostrar mensajes
  - Permitir enviar mensajes
  - Mostrar usuarios conectados
  - Indicador "está escribiendo..."

---

## 🛠️ Instalación y Configuración

### **Backend (Servidor de Sockets)**

1. **Instalar dependencias**:
```powershell
cd sockets
pnpm install
# o npm install
```

2. **Iniciar el servidor en modo desarrollo**:
```powershell
pnpm run dev
# o npm run dev
```

El servidor estará disponible en `http://localhost:3000`

### **Frontend (Angular)**

1. **Instalar dependencias** (incluye socket.io-client):
```powershell
cd PruebasAnular
npm install socket.io-client
```

2. **Iniciar el servidor de desarrollo**:
```powershell
ng serve
```

El frontend estará en `http://localhost:4200`

---

## 🔄 Cómo Funciona

### **Flujo de Conexión**

```
1. Usuario abre la aplicación Angular
   ↓
2. Ingresa su nombre de usuario
   ↓
3. SocketService.connect(username)
   ↓
4. Se establece conexión WebSocket con servidor
   ↓
5. Servidor recibe evento 'connection'
   ↓
6. Cliente emite 'join-chat' con username
   ↓
7. Servidor:
   - Registra usuario en connectedUsers
   - Agrega socket a sala 'general'
   - Emite 'user-connected' a TODOS
   - Envía 'message-history' al nuevo usuario
   - Actualiza 'users-list' para todos
   ↓
8. Usuario está conectado y puede chatear
```

### **Flujo de Mensaje**

```
1. Usuario escribe mensaje y presiona Enter
   ↓
2. Component.sendMessage() se ejecuta
   ↓
3. SocketService.sendMessage(text) emite 'send-message'
   ↓
4. Servidor recibe 'send-message'
   ↓
5. Servidor:
   - Valida que usuario existe
   - Crea objeto ChatMessage
   - Guarda en messageHistory
   - Emite 'new-message' a la sala correspondiente
   ↓
6. TODOS los clientes en la sala reciben 'new-message'
   ↓
7. Componentes actualizan su lista de mensajes
   ↓
8. Mensaje aparece en la UI de todos los usuarios
```

---

## 📡 Eventos de Socket

### **Eventos del Cliente → Servidor**

| Evento | Parámetros | Descripción |
|--------|-----------|-------------|
| `join-chat` | `username: string` | Usuario se une al chat |
| `send-message` | `{message: string, room?: string}` | Enviar mensaje |
| `typing` | `{isTyping: boolean, room?: string}` | Notificar que está escribiendo |
| `join-room` | `roomName: string` | Unirse a una sala específica |
| `leave-room` | `roomName: string` | Salir de una sala |
| `disconnect` | - | Desconexión (automático) |

### **Eventos del Servidor → Cliente**

| Evento | Datos | Descripción |
|--------|-------|-------------|
| `user-connected` | `{id, username, message}` | Nuevo usuario conectado |
| `user-disconnected` | `{id, username, message}` | Usuario desconectado |
| `new-message` | `ChatMessage` | Nuevo mensaje en el chat |
| `message-history` | `ChatMessage[]` | Historial de mensajes |
| `users-list` | `ConnectedUser[]` | Lista actualizada de usuarios |
| `user-typing` | `{username, isTyping}` | Usuario escribiendo |
| `joined-room` | `{room}` | Confirmación de unirse a sala |
| `user-joined-room` | `{username, room}` | Usuario se unió a sala |
| `user-left-room` | `{username, room}` | Usuario salió de sala |
| `error` | `{message}` | Error del servidor |

---

## 📝 Uso

### **Conexión Básica**

```typescript
// En el componente Angular
constructor(private socketService: SocketService) {}

ngOnInit() {
  // Conectar al chat
  this.socketService.connect('MiNombreDeUsuario');
  
  // Escuchar mensajes
  this.socketService.onNewMessage().subscribe(message => {
    console.log('Nuevo mensaje:', message);
  });
}
```

### **Enviar Mensaje**

```typescript
sendMessage() {
  this.socketService.sendMessage('Hola a todos!');
}
```

### **Indicador de Escritura**

```typescript
onTyping() {
  // Notificar que está escribiendo
  this.socketService.sendTypingEvent(true);
  
  // Después de 2 segundos, indicar que dejó de escribir
  setTimeout(() => {
    this.socketService.sendTypingEvent(false);
  }, 2000);
}
```

### **Salas/Rooms (Chat Privado)**

```typescript
// Unirse a sala privada
this.socketService.joinRoom('sala-privada');

// Enviar mensaje a sala específica
this.socketService.sendMessage('Mensaje privado', 'sala-privada');

// Salir de sala
this.socketService.leaveRoom('sala-privada');
```

---

## 🔑 Conceptos Clave

### **WebSocket vs HTTP**

| Característica | HTTP | WebSocket |
|---------------|------|-----------|
| Comunicación | Unidireccional | **Bidireccional** |
| Conexión | Request/Response | **Persistente** |
| Latencia | Alta | **Baja** |
| Uso ideal | APIs REST | **Chat, juegos, notificaciones** |

### **¿Qué es Socket.IO?**

Socket.IO es una librería que:
- ✅ Facilita WebSockets
- ✅ Fallback automático (polling si WebSocket falla)
- ✅ Reconexión automática
- ✅ Salas y broadcasting
- ✅ Compatible con todos los navegadores

### **Broadcasting**

```typescript
// Enviar a TODOS (incluido emisor)
io.emit('evento', datos);

// Enviar a TODOS excepto emisor
socket.broadcast.emit('evento', datos);

// Enviar solo a una sala
io.to('sala-1').emit('evento', datos);

// Enviar a sala excepto emisor
socket.to('sala-1').emit('evento', datos);
```

---

## 🚀 Próximos Pasos

Para mejorar este chat, considera:

1. **Persistencia**: Guardar mensajes en MongoDB/PostgreSQL
2. **Autenticación**: JWT para usuarios autenticados
3. **Multimedia**: Compartir imágenes, archivos
4. **Notificaciones**: Push notifications
5. **Typing indicators**: Mejorar UX del "escribiendo..."
6. **Reacciones**: Emojis en mensajes
7. **Mensajes privados**: DMs entre usuarios
8. **Moderación**: Baneos, roles de admin

---

## 📚 Recursos

- [Socket.IO Documentación](https://socket.io/docs/)
- [Angular HttpClient](https://angular.io/guide/http)
- [WebSockets MDN](https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API)

---

¡Feliz desarrollo! 🎉
