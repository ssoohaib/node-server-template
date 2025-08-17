# VaultIn API Documentation

## Authentication Endpoints

### 1. User Signup
**POST** `/api/auth/signup`

Creates a new user account and sends email verification OTP.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "StrongPassword123",
  "firstName": "John",
  "lastName": "Doe",
  "role": "BUYER"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully. Check your email for verification code.",
  "data": {
    "user": {
      "id": "clxxxxx",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "BUYER",
      "status": "PENDING_VERIFICATION",
      "isEmailVerified": false
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "OTP": "123456"
}
```

**Notes:**
- `firstName`, `lastName` are optional
- `role` defaults to "BUYER" if not provided
- `OTP` field is only included in development environment
- Password must contain at least 8 characters with uppercase, lowercase, and number

---

### 2. Email Verification
**POST** `/api/auth/verify-otp`

Verifies the OTP sent to user's email and activates the account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "otpCode": "123456"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Email verified successfully",
  "data": {
    "user": {
      "id": "clxxxxx",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "BUYER",
      "status": "ACTIVE",
      "isEmailVerified": true
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Notes:**
- OTP expires in 10 minutes
- Maximum 3 attempts allowed per OTP
- User account status changes to "ACTIVE" after verification
- New JWT tokens are generated after successful verification

---

### 3. User Login
**POST** `/api/auth/login`

Authenticates user and returns access tokens.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "StrongPassword123"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "clxxxxx",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "BUYER",
      "status": "ACTIVE",
      "isEmailVerified": true
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Responses:**
- `403`: Email not verified
- `403`: Account not active
- `401`: Invalid credentials

---

### 4. Refresh Token
**POST** `/api/auth/refresh-token`

Refreshes access token using refresh token.

**Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Token refreshed successfully",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

### 5. Logout
**POST** `/api/auth/logout`

Invalidates user's refresh token (requires authentication).

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

## Error Handling

All endpoints follow consistent error response format:

```json
{
  "success": false,
  "message": "Error description",
  "statusCode": 400
}
```

**Common HTTP Status Codes:**
- `400`: Bad Request (validation errors)
- `401`: Unauthorized (authentication required)
- `403`: Forbidden (access denied)
- `404`: Not Found
- `409`: Conflict (e.g., email already exists)
- `500`: Internal Server Error

---

## Security Features

1. **Password Hashing**: Bcrypt with salt rounds = 12
2. **JWT Tokens**: 
   - Access Token: 15 minutes expiry
   - Refresh Token: 7 days expiry
3. **OTP Security**: 
   - 6-digit codes
   - 10-minute expiration
   - 3 attempt limit
4. **Input Validation**: Zod schema validation
5. **Database Security**: Prisma ORM with prepared statements

---

## Environment Variables Required

```env
DATABASE_URL="postgresql://user:password@localhost:5432/vaultin"
JWT_SECRET="your-jwt-secret-key"
JWT_REFRESH_SECRET="your-refresh-secret-key"

EMAIL_SERVICE="gmail"
EMAIL_HOST="smtp.gmail.com"
EMAIL_PORT="587"
EMAIL_SECURE="false"
EMAIL_USER="your-email@gmail.com"
EMAIL_PASSWORD="your-app-password"
EMAIL_FROM="VaultIn <no-reply@vaultin.com>"

NODE_ENV="development"
```

---

## Database Migration

Before running the API, ensure the database is migrated:

```bash
npx prisma migrate deploy
npx prisma generate
```
