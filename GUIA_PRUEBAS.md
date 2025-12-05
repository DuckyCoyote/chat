# 🧪 GUÍA DE PRUEBAS - Sistema de Chat

## 📋 Pre-requisitos

✅ Node.js instalado (v18 o superior)
✅ Angular CLI instalado
✅ Navegador web moderno

---

## 🚀 Paso 1: Iniciar el Servidor Backend

```powershell
# Navegar a la carpeta del servidor
cd c:\Users\Desarrollo.ARCSACAPITAL\Documents\Proyectos\NUEVASPRUEBAS\sockets

# Instalar dependencias (si no se hizo antes)
pnpm install
# o
npm install

# Iniciar el servidor en modo desarrollo
pnpm run dev
# o
npm run dev
```

**✅ Verificar que el servidor está funcionando:**

Deberías ver en la consola:
```
╔════════════════════════════════════════╗
║   🚀 SERVIDOR DE CHAT INICIADO       ║
╠════════════════════════════════════════╣
║   Puerto: 3000                         ║
║   URL: http://localhost:3000           ║
║   Estado: ✅ Funcionando              ║
╚════════════════════════════════════════╝
```

**Probar en el navegador:**
Abre http://localhost:3000 y deberías ver:
```json
{
  "status": "online",
  "message": "Servidor de chat funcionando",
  "connectedUsers": 0
}
```

---

## 🎨 Paso 2: Iniciar el Frontend Angular

**En una NUEVA terminal (PowerShell):**

```powershell
# Navegar a la carpeta de Angular
cd c:\Users\Desarrollo.ARCSACAPITAL\Documents\Proyectos\NUEVASPRUEBAS\PruebasAnular

# Verificar que socket.io-client está instalado
npm list socket.io-client

# Si no está instalado:
npm install socket.io-client

# Iniciar el servidor de desarrollo
ng serve
```

**✅ Verificar:**
El frontend estará disponible en http://localhost:4200

---

## 🧪 Paso 3: Pruebas Básicas

### **Prueba 1: Conexión Simple** ✅

1. Abre http://localhost:4200 en tu navegador
2. Deberías ver un diálogo "Unirse al Chat"
3. Ingresa tu nombre (ej: "Usuario1")
4. Click en "Unirse"

**Resultado esperado:**
- El diálogo desaparece
- Aparece la interfaz del chat
- En la consola del servidor deberías ver:
  ```
  🔌 Nuevo cliente conectado: [socket-id]
  👤 Usuario1 se unió al chat
  ```

---

### **Prueba 2: Múltiples Usuarios** 👥

1. **Navegador 1:** Usuario conectado como "Juan"
2. **Navegador 2:** Abre http://localhost:4200 en modo incógnito o en otro navegador
3. Conéctate como "María"

**Resultado esperado:**
- Ambos navegadores muestran "2 usuarios conectados"
- En el servidor deberías ver:
  ```
  👤 Juan se unió al chat
  👤 María se unió al chat
  ```

---

### **Prueba 3: Enviar Mensajes** 💬

**En el navegador de Juan:**
1. Escribe "Hola a todos!" en el input
2. Presiona Enter o click en el botón de enviar

**Resultado esperado:**
- El mensaje aparece en el chat de Juan (lado derecho, en morado)
- El mensaje aparece en el chat de María (lado izquierdo, en blanco)
- En el servidor:
  ```
  💬 [general] Juan: Hola a todos!
  ```

**En el navegador de María:**
1. Responde "Hola Juan!"

**Resultado esperado:**
- Ambos usuarios ven ambos mensajes
- Comunicación bidireccional funcionando

---

### **Prueba 4: Indicador "Escribiendo..."** ⌨️

**En el navegador de Juan:**
1. Empieza a escribir (pero NO envíes el mensaje todavía)

**Resultado esperado en el navegador de María:**
- Aparece el texto "Juan está escribiendo..." en la parte inferior
- Desaparece después de 2 segundos sin escribir

---

### **Prueba 5: Desconexión** ❌

**En el navegador de Juan:**
1. Click en el botón "X" (cerrar) o refresca la página

**Resultado esperado:**
- En el navegador de María: número de usuarios conectados disminuye a 1
- En el servidor:
  ```
  ❌ Juan se desconectó
  ```

---

### **Prueba 6: Reconexión Automática** 🔄

1. Con Juan conectado, DETÉN el servidor backend (Ctrl+C)
2. Espera 5 segundos
3. Vuelve a iniciar el servidor

**Resultado esperado:**
- Socket.IO intentará reconectar automáticamente
- El chat debería reconectarse sin intervención del usuario

---

## 🔍 Verificaciones en Consola del Navegador

Abre las DevTools (F12) en el navegador y ve a la pestaña "Console".

**Deberías ver logs como:**
```
✅ Conectado al servidor de sockets
🔌 Socket conectado
✅ Juan se conectó
```

---

## 📊 Monitoreo en el Servidor

En la terminal donde corre el servidor, observa:

```
🔌 Nuevo cliente conectado: xYz123
👤 Juan se unió al chat
💬 [general] Juan: Hola!
🚪 Juan salió de la sala: general
❌ Juan se desconectó
```

---

## 🐛 Solución de Problemas

### **Problema: "No se puede conectar al servidor"**

**Verificar:**
1. ¿El servidor backend está corriendo? (puerto 3000)
2. ¿Hay errores en la consola del servidor?
3. ¿El CORS está configurado correctamente?

**Solución:**
- Reinicia el servidor backend
- Verifica que `cors` está instalado: `npm list cors`
- En `server.ts`, verifica que `origin: '*'` está configurado

---

### **Problema: "Cannot find module 'socket.io-client'"**

**Solución:**
```powershell
cd PruebasAnular
npm install socket.io-client
```

---

### **Problema: "Los mensajes no aparecen en tiempo real"**

**Verificar:**
1. Abre DevTools → Network → WS (WebSockets)
2. ¿Hay una conexión WebSocket activa?
3. ¿Está en estado "101 Switching Protocols"?

**Solución:**
- Refresca la página
- Verifica que no hay bloqueadores de WebSocket (firewall, antivirus)

---

### **Problema: "TypeError: Cannot read property 'emit' of undefined"**

**Causa:** El socket no está inicializado o conectado

**Solución:**
- Asegúrate de llamar a `socketService.connect(username)` ANTES de enviar mensajes
- Verifica que `isConnected` es `true` antes de usar métodos del socket

---

## 🎯 Pruebas Avanzadas

### **Test de Estrés: Múltiples Usuarios**

1. Abre 5-10 pestañas del navegador
2. Conéctate con diferentes nombres en cada una
3. Envía mensajes desde varias pestañas simultáneamente

**Resultado esperado:**
- Todos los mensajes se entregan a todos los clientes
- No hay pérdida de mensajes
- El servidor maneja múltiples conexiones sin problemas

---

### **Test de Salas (Rooms)**

Modifica el código para probar salas:

```typescript
// Usuario 1 se une a "sala-privada"
this.socketService.joinRoom('sala-privada');

// Usuario 1 envía mensaje a sala específica
this.socketService.sendMessage('Mensaje privado', 'sala-privada');
```

**Resultado esperado:**
- Solo usuarios en "sala-privada" reciben el mensaje
- Usuarios en "general" NO lo reciben

---

### **Test de Persistencia de Historial**

1. Usuario A envía 5 mensajes
2. Usuario B se conecta DESPUÉS

**Resultado esperado:**
- Usuario B recibe el historial de los 5 mensajes al conectarse
- Esto está implementado con el evento `message-history`

---

## 📈 Métricas de Rendimiento

**Latencia esperada:**
- Mensaje enviado → Recibido por otros: < 50ms
- Conexión inicial: < 200ms
- Reconexión automática: < 2 segundos

**Uso de memoria:**
- Servidor con 10 usuarios: ~50MB
- Frontend por usuario: ~30MB

---

## ✅ Checklist de Pruebas

- [ ] Servidor backend inicia correctamente
- [ ] Frontend Angular inicia sin errores
- [ ] Usuario puede conectarse con nombre
- [ ] Múltiples usuarios pueden conectarse simultáneamente
- [ ] Mensajes se envían en tiempo real
- [ ] Mensajes aparecen en el lado correcto (propios/otros)
- [ ] Indicador "escribiendo..." funciona
- [ ] Contador de usuarios conectados es correcto
- [ ] Usuario puede desconectarse
- [ ] Historial de mensajes se carga al conectar
- [ ] No hay errores en la consola del navegador
- [ ] No hay errores en la consola del servidor

---

## 🎉 Si todas las pruebas pasan...

**¡Felicidades! 🚀** Tu sistema de chat en tiempo real está funcionando correctamente.

### Próximos pasos:

1. **Personaliza el diseño** con tus propios estilos
2. **Agrega emojis** y reacciones
3. **Implementa persistencia** con MongoDB o PostgreSQL
4. **Agrega autenticación** con JWT
5. **Implementa rooms** para chats grupales
6. **Despliega en producción** (Heroku, Vercel, AWS)

---

## 📞 Ayuda Adicional

- Revisa `README_CHAT.md` para documentación completa
- Revisa `EXPLICACION_DETALLADA.md` para entender la arquitectura
- Abre `diagrama-chat.html` en el navegador para visualización

---

¡Buen testing! 🧪✨
