# BullMQ POC - Sistema de Colas con Redis

Esta es una prueba de concepto (POC) que implementa un sistema de colas de mensajería usando **BullMQ** con **Redis** y **NestJS**.

## Características

- **4 Colas Independientes**: Messages, Notifications, Tasks, System Events
- **Reintentos Automáticos**: Configuración de reintentos con backoff exponencial
- **Prioridades**: Soporte para diferentes niveles de prioridad
- **Procesamiento Asíncrono**: Workers independientes para cada cola
- **Persistencia**: Todos los trabajos se persisten en Redis

## Arquitectura

### Componentes Principales

1. **QueuesModule** (`src/queues/queues.module.ts`)
   - Configuración central de BullMQ
   - Registro de todas las colas
   - Conexión a Redis

2. **BullMQProducerController** (`src/producer/bullmq-producer.controller.ts`)
   - Endpoints HTTP para encolar trabajos
   - Generación de IDs únicos
   - Configuración de reintentos y prioridades

3. **Processors** (`src/consumer/bullmq-processors.service.ts`)
   - MessagesProcessor: Procesa mensajes de usuario
   - NotificationsProcessor: Procesa notificaciones (alta prioridad)
   - TasksProcessor: Procesa tareas de larga duración
   - SystemEventsProcessor: Procesa eventos del sistema

## Configuración de Colas

### Messages Queue
- Reintentos: 3 intentos
- Backoff: Exponencial (1000ms)
- Uso: Mensajes generales de usuario

### Notifications Queue
- Reintentos: 3 intentos
- Backoff: Exponencial (1000ms)
- Prioridad: Alta (priority: 1)
- Uso: Notificaciones urgentes

### Tasks Queue
- Reintentos: 5 intentos
- Backoff: Exponencial (2000ms)
- Uso: Tareas de larga duración

### System Events Queue
- Reintentos: 3 intentos
- Backoff: Exponencial (1000ms)
- Uso: Eventos del sistema, monitoreo

## Instalación y Uso

### 1. Instalar dependencias

```bash
npm install
```

### 2. Iniciar Redis

```bash
docker-compose up -d
```

### 3. Iniciar la aplicación

```bash
npm run start:dev
```

## Endpoints API

### POST /api/bullmq/send
Encola un mensaje de usuario

**Body:**
```json
{
  "message": "Hello from BullMQ!",
  "priority": "normal",
  "metadata": {
    "source": "test",
    "type": "user-message"
  }
}
```

### POST /api/bullmq/send/notification
Encola una notificación (alta prioridad)

**Body:**
```json
{
  "message": "Important notification!",
  "priority": "high",
  "metadata": {
    "source": "system",
    "urgent": true
  }
}
```

### POST /api/bullmq/send/task
Encola una tarea

**Body:**
```json
{
  "message": "Process dataset",
  "priority": "normal",
  "metadata": {
    "dataset": "users_2024",
    "operation": "export"
  }
}
```

### POST /api/bullmq/send/system-event
Encola un evento del sistema

**Body:**
```json
{
  "message": "Health check completed",
  "priority": "normal",
  "metadata": {
    "status": "healthy",
    "metrics": {
      "cpu": 45,
      "memory": 68
    }
  }
}
```

## Pruebas con Bruno

Los archivos de prueba están en `bruno/bullmq-tests/`:
- `01-send-message.bru`: Prueba de mensajes
- `02-send-notification.bru`: Prueba de notificaciones
- `03-send-task.bru`: Prueba de tareas
- `04-send-system-event.bru`: Prueba de eventos del sistema

## Ventajas de BullMQ

1. **Confiabilidad**: Reintentos automáticos con backoff exponencial
2. **Escalabilidad**: Múltiples workers pueden procesar la misma cola
3. **Prioridades**: Control fino sobre el orden de procesamiento
4. **Persistencia**: Los trabajos sobreviven a reinicios
5. **Monitoreo**: Fácil integración con herramientas como Bull Board
6. **Rate Limiting**: Control de tasa de procesamiento
7. **Scheduled Jobs**: Soporte para trabajos programados

## Monitoreo (Opcional)

Para agregar una UI de monitoreo, puedes instalar Bull Board:

```bash
npm install @bull-board/nestjs @bull-board/express
```

Esto te permite ver en tiempo real:
- Trabajos en cola
- Trabajos completados
- Trabajos fallidos
- Reintentos
- Métricas de rendimiento

## Diferencias con el Sistema Anterior

| Característica | Redis Pub/Sub | BullMQ |
|---------------|---------------|---------|
| Persistencia | No | Sí |
| Reintentos | Manual | Automático |
| Prioridades | No | Sí |
| Dead Letter Queue | No | Sí |
| Rate Limiting | Manual | Built-in |
| Scheduled Jobs | No | Sí |
| UI de Monitoreo | No | Bull Board |

## Variables de Entorno

```env
REDIS_HOST=localhost
REDIS_PORT=6379
```

## Logs

Los processors generan logs detallados:
- Cuando reciben un trabajo
- Cuando procesan exitosamente
- Cuando fallan (con stack trace)

Puedes ver los logs en tiempo real mientras la aplicación procesa trabajos.
