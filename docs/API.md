# API Documentation

This document describes the endpoints currently implemented in the project.

## Base URL

The app listens on the value in `PORT`, which defaults to `5000` when unset. The sample environment file sets `PORT=3000`, so a local development URL is commonly:

```text
http://localhost:3000
```

## Response Format

The project currently uses a custom helper from `src/utils/apiResponse.js`.

Success responses look like:

```json
{
  "success": "true",
  "message": "Task created successfully",
  "data": {}
}
```

Error responses from the standard response helper look like:

```json
{
  "success": "false",
  "message": "Invalid email or password"
}
```

Validation errors look like:

```json
{
  "success": false,
  "errors": [
    {
      "field": "email",
      "message": "Please provide a valid email address"
    }
  ]
}
```

## Authentication

Protected task endpoints require a JWT in the Authorization header:

```http
Authorization: Bearer <token>
```

## 1) Health Check

### Method
GET

### URL
`/api/health`

### Authentication
Public

### Response

```json
{
  "success": "true",
  "message": "Todo API is running",
  "data": null
}
```

### Example

```bash
curl http://localhost:3000/api/health
```

## 2) Register User

### Method
POST

### URL
`/api/auth/register`

### Authentication
Public

### Request Body

```json
{
  "username": "johnsmith",
  "email": "john@example.com",
  "password": "password123"
}
```

### Validation

- `username`: required, trimmed, 3-100 characters
- `email`: required, valid email
- `password`: required, minimum 6 characters

### Success Response

- HTTP status: `201 Created`

```json
{
  "success": "true",
  "message": "Account created successfully",
  "data": {
    "token": "<jwt>",
    "user": {
      "id": "<uuid>",
      "username": "johnsmith",
      "email": "john@example.com"
    }
  }
}
```

### Error Responses

- `400 Bad Request`: validation failed
- `409 Conflict`: email already exists

Example:

```json
{
  "success": "false",
  "message": "An account with this email already exists"
}
```

### Example

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "johnsmith",
    "email": "john@example.com",
    "password": "password123"
  }'
```

## 3) Login User

### Method
POST

### URL
`/api/auth/login`

### Authentication
Public

### Request Body

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

### Validation

- `email`: required, valid email
- `password`: required

### Success Response

- HTTP status: `200 OK`

```json
{
  "success": "true",
  "message": "Login successful",
  "data": {
    "token": "<jwt>",
    "user": {
      "id": "<uuid>",
      "username": "johnsmith",
      "email": "john@example.com"
    }
  }
}
```

### Error Responses

- `400 Bad Request`: validation failed
- `401 Unauthorized`: invalid email or password

Example:

```json
{
  "success": "false",
  "message": "Invalid email or password"
}
```

### Example

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

## 4) Create Task

### Method
POST

### URL
`/api/tasks`

### Authentication
Requires authentication

### Headers

```http
Authorization: Bearer <token>
Content-Type: application/json
```

### Request Body

```json
{
  "title": "Finish project proposal",
  "description": "Need final review before sending.",
  "status": "pending"
}
```

### Field Rules

- `title`: required, trimmed, 3-255 characters
- `description`: optional string
- `status`: optional, must be `pending` or `completed`

### Success Response

- HTTP status: `201 Created`

```json
{
  "success": "true",
  "message": "Task created successfully",
  "data": {
    "id": "<uuid>",
    "title": "Finish project proposal",
    "description": "Need final review before sending.",
    "status": "pending",
    "userId": "<uuid>",
    "createdAt": "2026-08-21T08:00:00.000Z",
    "updatedAt": "2026-08-21T08:00:00.000Z"
  }
}
```

### Error Responses

- `400 Bad Request`: validation failed
- `401 Unauthorized`: missing or invalid token
- `403 Forbidden`: invalid or expired token

### Example

```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Finish project proposal",
    "description": "Need final review before sending.",
    "status": "pending"
  }'
```

## 5) Get All Tasks

### Method
GET

### URL
`/api/tasks`

### Authentication
Requires authentication

### Query Parameters

- `page` (optional, integer, default `1`)
- `limit` (optional, integer, default `10`)
- `status` (optional, string, accepted `pending` or `completed`)

### Success Response

- HTTP status: `200 OK`

```json
{
  "success": "true",
  "message": "All Tasks fetched successfully",
  "data": {
    "pagination": {
      "totalTasks": 12,
      "totalPages": 2,
      "currentPage": 1,
      "limit": 10
    },
    "data": [
      {
        "id": "<uuid>",
        "title": "Finish project proposal",
        "description": "Need final review before sending.",
        "status": "pending",
        "userId": "<uuid>",
        "createdAt": "2026-08-21T08:00:00.000Z",
        "updatedAt": "2026-08-21T08:00:00.000Z"
      }
    ]
  }
}
```

### Example

```bash
curl "http://localhost:3000/api/tasks?page=1&limit=10&status=pending" \
  -H "Authorization: Bearer <token>"
```

## 6) Get Single Task

### Method
GET

### URL
`/api/tasks/:id`

### Authentication
Requires authentication

### Path Parameter

- `id`: task UUID belonging to the authenticated user

### Success Response

- HTTP status: `200 OK`

```json
{
  "success": "true",
  "message": "Task fetched successfully",
  "data": {
    "id": "<uuid>",
    "title": "Finish project proposal",
    "description": "Need final review before sending.",
    "status": "pending",
    "userId": "<uuid>",
    "createdAt": "2026-08-21T08:00:00.000Z",
    "updatedAt": "2026-08-21T08:00:00.000Z"
  }
}
```

### Error Responses

- `404 Not Found`: task not found or not owned by the authenticated user

### Example

```bash
curl http://localhost:3000/api/tasks/<task-id> \
  -H "Authorization: Bearer <token>"
```

## 7) Update Task

### Method
PUT

### URL
`/api/tasks/:id`

### Authentication
Requires authentication

### Request Body

```json
{
  "title": "Updated title",
  "description": "Updated description",
  "status": "completed"
}
```

### Field Rules

- `title`: optional, trimmed, 3-255 characters
- `description`: optional string
- `status`: optional, `pending` or `completed`

### Success Response

- HTTP status: `200 OK`

```json
{
  "success": "true",
  "message": "Task updated successfully",
  "data": {
    "id": "<uuid>",
    "title": "Updated title",
    "description": "Updated description",
    "status": "completed",
    "userId": "<uuid>",
    "createdAt": "2026-08-21T08:00:00.000Z",
    "updatedAt": "2026-08-21T08:15:00.000Z"
  }
}
```

### Example

```bash
curl -X PUT http://localhost:3000/api/tasks/<task-id> \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated title",
    "description": "Updated description",
    "status": "completed"
  }'
```

## 8) Delete Task

### Method
DELETE

### URL
`/api/tasks/:id`

### Authentication
Requires authentication

### Success Response

- HTTP status: `200 OK`

```json
{
  "success": "true",
  "message": "Task deleted successfully",
  "data": null
}
```

### Error Responses

- `404 Not Found`: task not found or not owned by the current user

### Example

```bash
curl -X DELETE http://localhost:3000/api/tasks/<task-id> \
  -H "Authorization: Bearer <token>"
```

## Notes

- The app does not currently expose a `PATCH` route for partial updates; it uses `PUT`.
- The API is not versioned.
- No logout or refresh-token flow is implemented.
- The response helper currently uses string values for `success` rather than booleans.
