# Redis Message Broker - POC Rabbit

A NestJS application that uses Redis as a message broker for communication between producers and consumers.

## Description

This project demonstrates how to implement a Redis-based message broker using NestJS, featuring:

- **Producer Controller**: HTTP endpoints to send messages to Redis
- **Consumer Controller**: Background processes that listen for and process Redis messages
- **Redis Module**: Centralized Redis configuration and service
- **Type-safe DTOs**: Structured message formats
- **Message Patterns**: Predefined message types for different use cases

## Prerequisites

- Node.js (v20.11+ recommended)
- Redis server
- npm or yarn

## Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Install additional Redis dependencies if not automatically installed:**
   ```bash
   npm install @nestjs/microservices ioredis
   ```

## Redis Setup

### Option 1: Using Docker (Recommended)
```bash
# Start Redis using docker-compose
docker-compose up -d
```

### Option 2: Local Redis Installation
- **Windows**: Download from [Redis.io](https://redis.io/download) or use WSL
- **macOS**: `brew install redis && brew services start redis`
- **Linux**: `sudo apt-get install redis-server`

## Configuration

1. **Environment variables are already set in `.env`:**
   ```
   REDIS_HOST=localhost
   REDIS_PORT=6379
   REDIS_PASSWORD=
   PORT=3000
   NODE_ENV=development
   ```

## Running the Application

```bash
# Development mode with hot reload
npm run start:dev

# Production mode
npm run start:prod

# Build the application
npm run build
```

The application will start:
- HTTP API server on `http://localhost:3000`
- Redis microservice consumer listening for messages

## API Endpoints

### Send Message
```bash
POST http://localhost:3000/api/send
Content-Type: application/json

{
  "message": "Hello, Redis!",
  "userId": "user123",
  "metadata": {
    "priority": "high",
    "category": "notification"
  }
}
```

### Send Notification
```bash
POST http://localhost:3000/api/send/notification
Content-Type: application/json

{
  "message": "Your order has been shipped!",
  "userId": "user456"
}
```

## Message Flow

1. **Producer**: Send HTTP POST request to `/api/send` or `/api/send/notification`
2. **Redis**: Message is published to Redis with the appropriate pattern
3. **Consumer**: Background consumer automatically processes the message
4. **Logs**: Check application logs to see message processing

## Message Patterns

The application supports these message patterns:

- `user.message` - General user messages
- `notification.send` - Notification messages
- `task.created` - Task creation events
- `system.event` - System-level events

## Project Structure

```
src/
├── common/
│   ├── dto/
│   │   └── message.dto.ts          # Message DTOs
│   └── constants/
│       └── message-patterns.ts     # Message pattern constants
├── consumer/
│   └── consumer.controller.ts      # Message consumer handlers
├── producer/
│   └── producer.controller.ts      # HTTP endpoints for sending messages
├── redis/
│   ├── redis.module.ts             # Redis configuration module
│   └── redis.service.ts            # Redis service for message operations
├── app.module.ts                   # Main application module
└── main.ts                         # Application bootstrap
```

## Testing the Message Flow

1. **Start Redis** (if not already running):
   ```bash
   docker-compose up -d
   ```

2. **Start the application:**
   ```bash
   npm run start:dev
   ```

3. **Send a test message:**
   ```bash
   curl -X POST http://localhost:3000/api/send \
     -H "Content-Type: application/json" \
     -d '{"message": "Test message", "userId": "test123"}'
   ```

4. **Check the logs** to see the message being processed by the consumer.

## Development

```bash
# Run in development mode
npm run start:dev

# Run tests
npm run test

# Run e2e tests
npm run test:e2e

# Lint code
npm run lint

# Format code
npm run format
```

## Troubleshooting

### Redis Connection Issues
- Ensure Redis is running: `redis-cli ping` should return `PONG`
- Check Redis logs: `docker-compose logs redis`
- Verify connection settings in `.env`

### Dependency Installation Issues
- Clear npm cache: `npm cache clean --force`
- Delete node_modules: `rm -rf node_modules package-lock.json`
- Reinstall: `npm install`

### Build Errors
- Ensure all dependencies are installed
- Check TypeScript configuration
- Verify import paths

## Features

- ✅ Redis message broker integration
- ✅ HTTP API for message production
- ✅ Background message consumption
- ✅ Type-safe message DTOs
- ✅ Environment-based configuration
- ✅ Docker support for Redis
- ✅ Structured logging
- ✅ Error handling

## License

[MIT licensed](LICENSE)