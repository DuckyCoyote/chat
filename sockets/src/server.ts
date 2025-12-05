import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';

// ========================================
// 1. CONFIGURACIÓN DEL SERVIDOR EXPRESS
// ========================================
// Express maneja las peticiones HTTP normales
const app = express();

// Middleware CORS: permite conexiones desde cualquier origen
// Esto es necesario para que el frontend en Angular pueda conectarse
app.use(cors({
  origin: '*', // En producción, especifica el dominio exacto: 'http://localhost:4200'
  methods: ['GET', 'POST']
}));

// Middleware para parsear JSON en las peticiones HTTP
app.use(express.json());

// ========================================
// 2. CREAR SERVIDOR HTTP
// ========================================
// Socket.IO necesita un servidor HTTP para funcionar
// Envolvemos Express en un servidor HTTP nativo de Node.js
const httpServer = createServer(app);

// ========================================
// 3. CONFIGURACIÓN DE SOCKET.IO
// ========================================
// Inicializamos Socket.IO con configuración CORS
const io = new Server(httpServer, {
  cors: {
    origin: '*', // Permite conexiones desde cualquier origen
    methods: ['GET', 'POST']
  }
});

// ========================================
// 4. ESTRUCTURAS DE DATOS PARA EL CHAT
// ========================================
// Interface para tipar los mensajes
interface ChatMessage {
  id: string;
  username: string;
  message: string;
  timestamp: Date;
  room?: string;
}

// Interface para usuarios conectados
interface ConnectedUser {
  id: string;
  username: string;
  rooms: string[];
}

// Almacenamiento en memoria (en producción usa una base de datos)
const connectedUsers = new Map<string, ConnectedUser>();
const messageHistory: ChatMessage[] = [];

// ========================================
// 5. RUTAS HTTP (Opcional - para verificar estado)
// ========================================
app.get('/', (req, res) => {
  res.json({
    status: 'online',
    message: 'Servidor de chat funcionando',
    connectedUsers: connectedUsers.size
  });
});

// Endpoint para obtener usuarios conectados
app.get('/api/users', (req, res) => {
  const users = Array.from(connectedUsers.values());
  res.json(users);
});

// ========================================
// 6. EVENTOS DE SOCKET.IO
// ========================================

// Este evento se dispara cuando un cliente se conecta
io.on('connection', (socket) => {
  console.log(`🔌 Nuevo cliente conectado: ${socket.id}`);

  // ----------------------------------------
  // 6.1 EVENTO: join-chat
  // ----------------------------------------
  // El usuario se une al chat con un nombre
  socket.on('join-chat', (username: string) => {
    // Guardamos el usuario en nuestra estructura
    connectedUsers.set(socket.id, {
      id: socket.id,
      username: username || 'Anónimo',
      rooms: ['general'] // Sala por defecto
    });

    // Unimos el socket a la sala 'general'
    socket.join('general');

    // Notificamos a todos (incluyendo el emisor) sobre el nuevo usuario
    io.emit('user-connected', {
      id: socket.id,
      username: username || 'Anónimo',
      message: `${username} se ha unido al chat`
    });

    // Enviamos el historial de mensajes al nuevo usuario
    socket.emit('message-history', messageHistory);

    // Enviamos la lista actualizada de usuarios a todos
    io.emit('users-list', Array.from(connectedUsers.values()));

    console.log(`👤 ${username} se unió al chat`);
  });

  // ----------------------------------------
  // 6.2 EVENTO: send-message
  // ----------------------------------------
  // Cuando un usuario envía un mensaje
  socket.on('send-message', (data: { message: string; room?: string }) => {
    const user = connectedUsers.get(socket.id);
    
    if (!user) {
      socket.emit('error', { message: 'Usuario no autenticado' });
      return;
    }

    // Creamos el objeto del mensaje
    const chatMessage: ChatMessage = {
      id: `${Date.now()}-${socket.id}`,
      username: user.username,
      message: data.message,
      timestamp: new Date(),
      room: data.room || 'general'
    };

    // Guardamos en el historial (límite de 100 mensajes)
    messageHistory.push(chatMessage);
    if (messageHistory.length > 100) {
      messageHistory.shift(); // Eliminamos el más antiguo
    }

    // Enviamos el mensaje a todos en la sala especificada
    const room = data.room || 'general';
    io.to(room).emit('new-message', chatMessage);

    console.log(`💬 [${room}] ${user.username}: ${data.message}`);
  });

  // ----------------------------------------
  // 6.3 EVENTO: typing
  // ----------------------------------------
  // Cuando un usuario está escribiendo
  socket.on('typing', (data: { isTyping: boolean; room?: string }) => {
    const user = connectedUsers.get(socket.id);
    if (!user) return;

    const room = data.room || 'general';
    // Enviamos a todos EXCEPTO al emisor
    socket.to(room).emit('user-typing', {
      username: user.username,
      isTyping: data.isTyping
    });
  });

  // ----------------------------------------
  // 6.4 EVENTO: join-room
  // ----------------------------------------
  // Unirse a una sala específica (para chats privados o grupos)
  socket.on('join-room', (roomName: string) => {
    const user = connectedUsers.get(socket.id);
    if (!user) return;

    socket.join(roomName);
    user.rooms.push(roomName);

    socket.emit('joined-room', { room: roomName });
    io.to(roomName).emit('user-joined-room', {
      username: user.username,
      room: roomName
    });

    console.log(`🚪 ${user.username} se unió a la sala: ${roomName}`);
  });

  // ----------------------------------------
  // 6.5 EVENTO: leave-room
  // ----------------------------------------
  // Salir de una sala
  socket.on('leave-room', (roomName: string) => {
    const user = connectedUsers.get(socket.id);
    if (!user) return;

    socket.leave(roomName);
    user.rooms = user.rooms.filter(r => r !== roomName);

    io.to(roomName).emit('user-left-room', {
      username: user.username,
      room: roomName
    });

    console.log(`🚪 ${user.username} salió de la sala: ${roomName}`);
  });

  // ----------------------------------------
  // 6.6 EVENTO: disconnect
  // ----------------------------------------
  // Cuando un cliente se desconecta
  socket.on('disconnect', () => {
    const user = connectedUsers.get(socket.id);
    
    if (user) {
      // Notificamos a todos sobre la desconexión
      io.emit('user-disconnected', {
        id: socket.id,
        username: user.username,
        message: `${user.username} se ha desconectado`
      });

      // Eliminamos al usuario de nuestra estructura
      connectedUsers.delete(socket.id);

      // Enviamos la lista actualizada
      io.emit('users-list', Array.from(connectedUsers.values()));

      console.log(`❌ ${user.username} se desconectó`);
    } else {
      console.log(`❌ Cliente desconectado: ${socket.id}`);
    }
  });
});

// ========================================
// 7. INICIAR SERVIDOR
// ========================================
const PORT = process.env.PORT || 3000;

httpServer.listen(PORT, () => {
  console.log(`
  ╔════════════════════════════════════════╗
  ║   🚀 SERVIDOR DE CHAT INICIADO       ║
  ╠════════════════════════════════════════╣
  ║   Puerto: ${PORT}                        ║
  ║   URL: http://localhost:${PORT}          ║
  ║   Estado: ✅ Funcionando              ║
  ╚════════════════════════════════════════╝
  `);
});

// Exportamos para usar en otros módulos si es necesario
export { io, app, httpServer };