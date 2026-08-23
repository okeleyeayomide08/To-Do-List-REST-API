# To-Do List API

A lightweight Express.js backend for managing user accounts and personal to-do tasks. The project exposes a small REST API for registering and logging in users, then creating and managing tasks associated with the authenticated user.

## Features

- User registration with email uniqueness checks
- User login with password verification
- JWT-based authentication for task routes
- Create, read, update, and delete tasks
- Task listing with pagination and basic status filtering
- Input validation using `express-validator`
- Security middleware including `helmet` and `cors`
- MySQL persistence through Sequelize

## Tech Stack

- Runtime: Node.js (via ESM-based JavaScript files)
- Framework: Express 5.2.1
- Database: MySQL
- ORM: Sequelize 6.37.8
- Authentication: `jsonwebtoken` and `bcryptjs`
- Validation: `express-validator`
- Security middleware: `helmet` and `cors`
- Environment configuration: `dotenv`
- Database tooling: `sequelize-cli`

## Project Structure

```text
.
├── .README.md
├── .env                   # Local environment configuration (not committed in some setups)
├── .env-example           # Sample environment variables
├── .sequelizerc           # Sequelize CLI configuration
├── package.json           # Scripts and dependencies
├── src/
│   ├── app.js             # Express app setup and route mounting
│   ├── server.js          # Server bootstrap and DB connection check
│   ├── config/
│   │   ├── config.cjs     # Sequelize CLI configuration for multiple environments
│   │   └── database.js    # Sequelize instance configuration
│   ├── controllers/
│   │   ├── authController.js
│   │   └── taskController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── errorMiddleware.js
│   │   └── validate.js
│   ├── migrations/
│   │   ├── 20260821041307-create-users-table.js
│   │   └── 20260821042706-create-tasks-table.js
│   ├── models/
│   │   ├── index.js
│   │   ├── Task.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── taskRoutes.js
│   ├── utils/
│   │   ├── apiResponse.js
│   │   └── generateToken.js
│   └── validators/
│       ├── authValidator.js
│       └── taskValidator.js
└── docs/
    └── API.md

```

### Important components

- `src/app.js`: creates the Express app, adds global middleware, registers route groups, and mounts the global error handler.
- `src/server.js`: loads environment variables, tries to authenticate with MySQL, and starts the server on the configured port.
- `src/routes/authRoutes.js`: exposes registration and login endpoints.
- `src/routes/taskRoutes.js`: exposes task CRUD routes and applies JWT verification.
- `src/controllers/*`: contains the request logic for auth and task operations.
- `src/models/*`: defines the `User` and `Task` Sequelize models and their relationship.
- `src/migrations/*`: creates the database schema for the application.
- `src/middleware/*`: handles JWT validation, request validation, and error responses.

## Architecture / Request Flow

A request typically follows this path:

```text
Client
→ Route
→ Validation middleware
→ Controller
→ Sequelize model
→ MySQL database
→ Response payload
```

### Authentication flow

- A client registers or logs in through `/api/auth`.
- The controller checks for an existing email and validates the provided data.
- Passwords are hashed with `bcryptjs` before storage.
- A JWT is generated using a payload of `{ id, email }` and the configured secret.
- Protected task routes require the request header `Authorization: Bearer <token>`.
- `verifyToken` decodes the token and attaches the payload to `req.user` before continuing.

### Error handling flow

- Request validation errors are returned in a `400` response with a `success: false` payload and an array of field-level errors.
- Controllers use `errorMessage` for common 401/404/409-style responses.
- The global error middleware is mounted in `app.js`, but the current implementation references `err.message` instead of `error.message`.

## Database

The application uses MySQL as its database and Sequelize as the ORM.

### Tables

#### `users`

| Column       | Type         | Constraints      | Notes                                |
| ------------ | ------------ | ---------------- | ------------------------------------ |
| `id`         | UUID         | primary key      | Generated with `UUIDV4`              |
| `username`   | VARCHAR(100) | not null         | User display name                    |
| `email`      | VARCHAR(225) | not null, unique | Used for login and uniqueness checks |
| `password`   | VARCHAR(225) | not null         | Hashed password                      |
| `created_at` | DATETIME     | not null         | Sequelize timestamp                  |
| `updated_at` | DATETIME     | not null         | Sequelize timestamp                  |

#### `tasks`

| Column        | Type                         | Constraints                   | Notes                   |
| ------------- | ---------------------------- | ----------------------------- | ----------------------- |
| `id`          | UUID                         | primary key                   | Generated with `UUIDV4` |
| `title`       | VARCHAR(255)                 | not null                      | Task title              |
| `description` | TEXT                         | nullable                      | Optional description    |
| `status`      | ENUM('pending', 'completed') | not null, default `'pending'` | Task lifecycle state    |
| `user_id`     | UUID                         | not null, foreign key         | Relates to `users.id`   |
| `created_at`  | DATETIME                     | not null                      | Sequelize timestamp     |
| `updated_at`  | DATETIME                     | not null                      | Sequelize timestamp     |

### Relationships

```mermaid
erDiagram
    USERS ||--o{ TASKS : owns
    USERS {
        UUID id PK
        VARCHAR username
        VARCHAR email "unique"
        VARCHAR password
    }
    TASKS {
        UUID id PK
        VARCHAR title
        TEXT description
        ENUM status
        UUID user_id FK
    }
```

- `User.hasMany(Task)` is defined in `src/models/index.js`.
- `Task.belongsTo(User)` is defined in the same file.
- The relation uses `user_id` as the foreign key and includes `ON UPDATE CASCADE` and `ON DELETE CASCADE`.

### Migrations

The project includes two Sequelize migrations:

- `20260821041307-create-users-table.js`
- `20260821042706-create-tasks-table.js`

These migrations create the `users` and `tasks` tables and apply the foreign-key relationship between them.

## Authentication & Authorization

### Registration

`POST /api/auth/register`

- Requires `username`, `email`, and `password`.
- Validates username length (3-100 chars) and email format.
- Checks whether the email already exists before creating a user.
- Hashes the password using `bcrypt.hash(password, 12)`.
- Returns a JWT plus the created user record.

### Login

`POST /api/auth/login`

- Requires `email` and `password`.
- Looks up a user by normalized lowercase email.
- Compares the provided password against the stored hash using `bcrypt.compare`.
- Returns a JWT plus the authenticated user payload.

### JWT handling

The token is generated in `src/utils/generateToken.js` with:

- payload: `{ id, email }`
- secret: `process.env.JWT_SECRET`
- expiry: `process.env.JWT_EXPIRES_IN`

The middleware in `src/middleware/authMiddleware.js` expects this header:

```http
Authorization: Bearer <token>
```

If the header is missing, malformed, or the token is invalid/expired, the API responds with a 401 or 403 error.

### Authorization rules

- Task routes are protected and require a valid token.
- `req.user.id` is used to restrict task queries to the current authenticated user.
- All task retrieval, update, and deletion logic checks both the task ID and the authenticated user ID before allowing access.

## Environment Variables

The project reads values from the environment using `dotenv`.

These variables are used by the codebase:

- `DB_HOST`: MySQL host
- `DB_PORT`: MySQL port
- `DB_USER`: database username
- `DB_PASSWORD`: database password
- `DB_NAME`: main database name
- `DB_TEST_NAME`: test database name
- `DB_DIALECT`: database dialect (`mysql`)
- `PORT`: port the Express server listens on
- `NODE_ENV`: runtime environment name
- `JWT_SECRET`: secret used to sign JWTs
- `JWT_EXPIRES_IN`: JWT expiration period

The repository includes `.env-example` as a template, but actual secrets should be stored only in a local `.env` file.

## Installation

1. Install dependencies:

```bash
npm install
```

2. Create a local environment file based on `.env-example`:

```bash
copy .env-example .env
```

3. Update the `.env` file with the correct MySQL credentials and JWT settings.

4. Ensure MySQL is running and the target database exists.

5. Run database migrations:

```bash
npm run migrate
```

6. Start the project in development mode:

```bash
npm run dev
```

7. Start the production server:

```bash
npm run start
```

## Database Commands

The project defines the following Sequelize CLI scripts in `package.json`:

```bash
npm run migrate
npm run migrate:undo
npm run migrate:undo:all
```

There are no seed scripts or a `seeders` directory in the current codebase.

## API Overview

The API includes:

- Health check endpoint
- User authentication (`/api/auth`)
- User-specific task management (`/api/task`)

For the detailed request and response formats, see [docs/API.md](./API.md).

## Testing

The project does not currently include a working automated testing setup. In `package.json`, the `test` script is:

```json
"test": "echo \"Error: no test specified\" && exit 1"
```

This means the project currently has no configured test suite or test runner in the codebase.

## Error Handling

The application implements several error-response patterns:

- Validation errors return HTTP `400` with a structure like:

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

- Common business-layer errors use `errorMessage` and return payloads like:

```json
{
  "status": "error",
  "message": "Invalid email or password"
}
```

- The application also mounts a global `errorHandler`, which is intended to return `statusCode` and `message` based on thrown errors.

## Security

The application currently includes a few actual security practices:

- `helmet` is enabled globally to add HTTP security headers.
- `cors` is enabled globally.
- Passwords are hashed with `bcryptjs` before storage.
- JWT authentication protects task routes.
- Task access is scoped by authenticated user ID.

There is no evidence in the codebase of rate limiting, refresh token rotation, session storage, role-based authorization, or CSRF protection.

## Development Notes

- The project uses ES modules (`"type": "module"`).
- Sequelize is configured with `timestamps: true` and `underscored: true`.
- The server automatically authenticates to MySQL before starting the HTTP listener.
- The task route prefix is `/api/task` even though the collection is conceptually plural; this is the current implementation.
- The API returns JSON responses only.

## Limitations / Not Implemented

This project currently does not include:

- A test suite or automated test runner configuration
- Seeder files for dev/test data
- Refresh tokens or logout endpoints
- User roles or admin permissions
- Additional task filters beyond `status`, `page`, and `limit`
- A clean user profile or account management API beyond registration and login
