# RepMove - Account Management API

Express.js application with MongoDB for managing accounts with TypeScript and Zod validation.

## Features

- ✅ TypeScript with strict type checking
- ✅ Zod schema validation
- ✅ MongoDB native driver (no Mongoose)
- ✅ Functional programming approach
- ✅ Three main endpoints: Create, Update, GetStats
- ✅ Validation middleware with Zod error handling
- ✅ Automatic timestamp management

## Prerequisites

- Node.js (v16 or higher)
- MongoDB (running locally or remote instance)

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file (optional):
```bash
cp .env.example .env
```

Edit `.env` to configure your MongoDB connection:
```
MONGODB_URI=mongodb://localhost:27017
DB_NAME=repmove
PORT=3000
```

## Running the Application

### Development mode (with ts-node):
```bash
npm run dev
```

### Production mode:
```bash
npm run build
npm start
```

## API Endpoints

### 1. Create Account
**POST** `/accounts`

Creates a new account with automatic timestamp generation.

**Request Body:**
```json
{
  "name": "John Doe",
  "scope": "account"
}
```

**Validation Rules:**
- `name`: Required string
- `scope`: Must be one of: `"account"`, `"prospect"`, `"child"`
- `createdAt` and `updatedAt` must NOT be provided (automatically added)

**Success Response (201):**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "scope": "account",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

**Error Response (400):**
```json
{
  "success": false,
  "errors": [
    {
      "path": "scope",
      "message": "Invalid enum value. Expected 'account' | 'prospect' | 'child', received 'invalid'",
      "code": "invalid_enum_value"
    }
  ]
}
```

### 2. Update Account
**PUT** `/accounts/:id`

Updates an existing account with automatic `updatedAt` timestamp.

**Request Body:**
```json
{
  "name": "Jane Doe",
  "scope": "prospect"
}
```

**Validation Rules:**
- `name`: Required string
- `scope`: Must be one of: `"account"`, `"prospect"`, `"child"`
- `createdAt` must NOT be provided (preserved from original)
- `updatedAt` is automatically updated

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "Jane Doe",
    "scope": "prospect",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T11:45:00.000Z"
  }
}
```

**Error Response (404):**
```json
{
  "success": false,
  "message": "Account not found"
}
```

### 3. Get Account Statistics
**GET** `/accounts/stats`

Returns count of accounts grouped by scope using MongoDB aggregation.

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "accounts": 15,
    "prospects": 8,
    "children": 3
  }
}
```

## Project Structure

```
RepMove/
├── src/
│   ├── controllers/
│   │   └── account.controller.ts    # Business logic for endpoints
│   ├── db/
│   │   └── connection.ts             # MongoDB connection utilities
│   ├── middleware/
│   │   └── validation.middleware.ts  # Zod validation middleware
│   ├── routes/
│   │   └── account.routes.ts         # Route definitions
│   ├── schemas/
│   │   └── account.schema.ts         # Zod schemas and types
│   └── index.ts                      # Application entry point
├── .env.example                      # Environment variables template
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

## Schema Architecture

### Base Model Schema
Reusable schema for timestamp fields across all models:
```typescript
{
  createdAt: Date,
  updatedAt: Date
}
```

### Account Schema
Full account model structure:
```typescript
{
  _id: ObjectId,
  name: string,
  scope: "account" | "prospect" | "child",
  createdAt: Date,
  updatedAt: Date
}
```

### Create/Update Payload Schema
Validation schema for API requests:
```typescript
{
  name: string,
  scope: "account" | "prospect" | "child"
}
```

## Validation Flow

1. **Middleware Validation**: Request body is validated against `createOrUpdateAccountPayloadSchema`
2. **Controller Validation**: 
   - Create: Ensures `createdAt` and `updatedAt` are not in payload
   - Update: Ensures `createdAt` is not in payload
3. **Timestamp Management**: Timestamps are automatically added/updated before database operations

## Error Handling

All validation errors return a structured format:
```json
{
  "success": false,
  "errors": [
    {
      "path": "field.name",
      "message": "Error description",
      "code": "error_code"
    }
  ]
}
```

## Testing the API

Using curl:

```bash
# Create account
curl -X POST http://localhost:3000/accounts \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","scope":"account"}'

# Update account (replace ID)
curl -X PUT http://localhost:3000/accounts/507f1f77bcf86cd799439011 \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane Doe","scope":"prospect"}'

# Get statistics
curl http://localhost:3000/accounts/stats
```

## Technologies Used

- **Express.js**: Web framework
- **TypeScript**: Type-safe JavaScript
- **Zod**: Schema validation and type inference
- **MongoDB**: Native driver for database operations
- **Functional Programming**: No OOP, pure functions throughout

## License

ISC

