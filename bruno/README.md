# Bruno API Testing Collection

This directory contains a comprehensive Bruno collection for testing the Redis Message Broker API.

## 📁 Collection Structure

```
bruno/
├── README.md                          # This file
├── bruno.json                         # Collection configuration
├── collection.bru                     # Global collection settings
├── environments/
│   └── local.bru                      # Local environment variables
├── basic-messages/
│   ├── 01-simple-message.bru          # Basic message test
│   ├── 02-rich-message.bru            # Message with metadata
│   └── 03-notification.bru            # Notification endpoint test
├── advanced-scenarios/
│   ├── 01-bulk-messages.bru           # Performance/bulk testing
│   ├── 02-large-payload.bru           # Large data handling
│   └── 03-concurrent-mixed.bru        # Mixed concurrent load
└── edge-cases/
    ├── 01-empty-message.bru           # Empty message handling
    ├── 02-missing-message.bru         # Missing required fields
    ├── 03-invalid-json.bru            # Malformed JSON
    └── 04-special-characters.bru      # Unicode/special chars
```

## 🚀 Quick Start

1. **Prerequisites**
   ```bash
   # Start Redis
   docker-compose up -d

   # Start the NestJS application
   npm run start:dev
   ```

2. **Open Bruno**
   - Install Bruno from [https://www.usebruno.com/](https://www.usebruno.com/)
   - Open the `bruno/` folder as a collection
   - Select the `local` environment

3. **Run Tests**
   - Start with `basic-messages/` folder
   - Monitor application logs to see consumer processing
   - Try advanced scenarios for load testing
   - Test edge cases for robustness

## 📋 Test Categories

### Basic Messages
Perfect for initial testing and development:
- **Simple Message**: Minimal payload test
- **Rich Message**: Full DTO with metadata
- **Notification**: Tests notification endpoint

### Advanced Scenarios
For performance and stress testing:
- **Bulk Messages**: Rapid multiple message sending
- **Large Payload**: ~2KB complex JSON structures
- **Concurrent Mixed**: Random mixed workload simulation

### Edge Cases
For robustness and error handling:
- **Empty Message**: Tests empty string handling
- **Missing Message**: Tests required field validation
- **Invalid JSON**: Tests malformed request handling
- **Special Characters**: Tests Unicode and special chars

## 🔧 Environment Variables

The collection uses these variables (configured in `environments/local.bru`):

| Variable | Default | Description |
|----------|---------|-------------|
| `baseUrl` | `http://localhost:3000` | Application base URL |
| `apiPath` | `/api` | API path prefix |
| `testUserId` | `test-user-123` | Default user ID for testing |
| `randomId` | *dynamic* | Auto-generated random ID |
| `currentTimestamp` | *dynamic* | Current timestamp |

## 📊 Expected Responses

### Successful Message (200)
```json
{
  "id": "msg_1704123456789_abc123",
  "status": "sent",
  "message": "Message sent successfully",
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

### Successful Notification (200)
```json
{
  "id": "notif_1704123456789_def456",
  "status": "sent",
  "message": "Notification sent successfully",
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

## 🎯 Testing Workflow

### 1. Basic Functionality Test
```
1. Run "Send Simple Message"
2. Run "Send Rich Message"
3. Run "Send Notification"
4. Check application logs for consumer processing
```

### 2. Performance Testing
```
1. Run "Send Bulk Messages" multiple times rapidly
2. Run "Send Large Payload" to test data handling
3. Run "Concurrent Mixed Messages" 5-10 times simultaneously
4. Monitor response times and Redis performance
```

### 3. Edge Case Testing
```
1. Test each edge case scenario
2. Verify appropriate error handling
3. Ensure system remains stable
4. Check logs for proper error processing
```

## 📈 Performance Expectations

| Test Type | Expected Response Time | Notes |
|-----------|----------------------|-------|
| Simple Message | < 200ms | Basic functionality |
| Rich Message | < 500ms | Complex metadata |
| Notification | < 300ms | Notification processing |
| Bulk Messages | < 2000ms | Under load |
| Large Payload | < 5000ms | ~2KB payload |
| Concurrent Mixed | < 3000ms | Mixed workload |

## 🐛 Troubleshooting

### Connection Issues
```bash
# Check if app is running
curl http://localhost:3000/api/send

# Check Redis connectivity
redis-cli ping

# Check application logs
npm run start:dev
```

### Common Issues

1. **404 Not Found**: Ensure NestJS app is running on port 3000
2. **Connection Refused**: Check if Redis is running (`docker-compose up -d`)
3. **Timeout**: Large payloads may take longer, check timeout settings
4. **Invalid JSON**: Ensure request body is properly formatted

### Debugging Tips

1. **Enable Debug Logs**: Set `NODE_ENV=development` in `.env`
2. **Monitor Redis**: Use `redis-cli monitor` to see Redis operations
3. **Check Consumer Logs**: Watch application output for consumer processing
4. **Use Bruno DevTools**: Check request/response details in Bruno

## 🔍 Monitoring Consumer Processing

When you send messages, watch the application logs for consumer output:

```
[ProducerController] Sending message: {"message":"Hello","id":"msg_..."}
[ConsumerController] Received user message: {"message":"Hello","id":"msg_..."}
[ConsumerController] Processed user message with ID: msg_...
```

## 📝 Adding Custom Tests

To add new test scenarios:

1. Create a new `.bru` file in the appropriate folder
2. Use the existing structure as a template
3. Include proper pre-request and post-response scripts
4. Add meaningful tests and documentation
5. Use environment variables for dynamic data

## 🤝 Contributing

When adding new tests:
- Follow the existing naming convention
- Include comprehensive documentation
- Add appropriate validation tests
- Test both success and failure scenarios
- Use dynamic variables for realistic data