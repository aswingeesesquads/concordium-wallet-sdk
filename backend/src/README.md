# Backend Source Code Structure

This directory contains the organized source code for the Concordium Wallet Backend.

## 📁 Directory Structure

```
src/
├── config/           # Configuration files
│   └── concordium.js # Concordium gRPC client setup
│
├── controllers/      # Business logic
│   ├── blockchainController.js  # Blockchain info operations
│   ├── accountController.js     # Account operations
│   └── transactionController.js # Transaction operations
│
├── routes/          # API route definitions
│   ├── index.js     # Main router (combines all routes)
│   ├── health.js    # Health check routes
│   ├── blockchain.js # Blockchain info routes
│   ├── account.js   # Account routes
│   └── transaction.js # Transaction routes
│
├── middleware/      # Express middleware
│   ├── cors.js      # CORS configuration
│   └── errorHandler.js # Error handling middleware
│
└── app.js          # Express application setup
```

## 🎯 Architecture Pattern

This backend follows the **MVC-like pattern** (without the View layer since we're an API):

1. **Routes** (`routes/`) - Define endpoints and map to controllers
2. **Controllers** (`controllers/`) - Handle requests and business logic
3. **Config** (`config/`) - Configuration and external service setup
4. **Middleware** (`middleware/`) - Request processing, error handling, CORS

## 🔄 Request Flow

```
Request → Middleware (CORS, Body Parser) → Route → Controller → Concordium Node → Response
```

## 📝 Adding New Features

### Adding a New Endpoint

1. **Create controller function** in appropriate controller file:
```javascript
// src/controllers/exampleController.js
export async function newFeature(req, res) {
  try {
    // Your logic here
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}
```

2. **Add route** in appropriate route file:
```javascript
// src/routes/example.js
import { newFeature } from '../controllers/exampleController.js';
router.get('/new-feature', newFeature);
```

3. **Register route** in main router if creating new route file:
```javascript
// src/routes/index.js
import exampleRoutes from './example.js';
router.use('/api/example', exampleRoutes);
```

## 🧪 Testing Individual Modules

Each module can be tested independently:

```bash
# Test blockchain controller
node -e "import('./src/controllers/blockchainController.js').then(console.log)"

# Test routes
node -e "import('./src/routes/blockchain.js').then(console.log)"
```

## 🔒 Best Practices

1. **Keep controllers thin** - Move complex logic to separate service files if needed
2. **Use async/await** - All blockchain operations are asynchronous
3. **Handle errors gracefully** - Always use try-catch blocks
4. **Log important events** - Use console.log for debugging and monitoring
5. **Validate inputs** - Check request parameters before processing

## 📚 Module Responsibilities

### Config (`config/`)
- Initialize external services (Concordium nodes)
- Export configured clients
- Manage network selection

### Controllers (`controllers/`)
- Process incoming requests
- Call Concordium SDK methods
- Format responses
- Handle errors

### Routes (`routes/`)
- Define URL patterns
- Map URLs to controller functions
- Group related endpoints

### Middleware (`middleware/`)
- Process all requests (CORS, parsing)
- Handle errors globally
- Log requests (can be added)

---

**Benefits of this structure:**
- ✅ Easy to navigate and find code
- ✅ Clear separation of concerns
- ✅ Simple to test individual components
- ✅ Scalable for adding new features
- ✅ Industry-standard pattern


