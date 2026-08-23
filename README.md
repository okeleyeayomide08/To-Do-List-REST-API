# To-Do List API

A small Express.js backend for managing user accounts and personal tasks. The application supports registration and login, then allows authenticated users to create, list, update, and delete their own tasks.

## Features

- User registration with duplicate email prevention
- User login with password validation
- JWT-based authentication for protected routes
- Create, read, update, and delete tasks
- Pagination and basic status filtering for task lists
- Validation with `express-validator`
- MySQL persistence with Sequelize
- Security middleware with `helmet` and `cors`

## Tech Stack

- Runtime: Node.js
- Framework: Express 5
- Database: MySQL
- ORM: Sequelize 6
- Authentication: `jsonwebtoken` and `bcryptjs`
- Validation: `express-validator`
- Security middleware: `helmet`, `cors`
- Environment configuration: `dotenv`
- Database tooling: `sequelize-cli`

## Project Structure

```text
.
├── .env
├── .env-example
├── .gitignore
├── .sequelizerc
├── README.md
├── docs/
│   ├── API.md
│   └── README.md
├── package.json
├── src/
│   ├── app.js
│   ├── server.js
│   ├── config/
│   │   ├── config.cjs
│   │   └── database.js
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
```

## Request Flow

```text
Client
→ Route
→ Validation middleware
→ Controller
→ Sequelize model
→ MySQL database
→ JSON response
```

- `src/app.js` loads middleware and mounts `/api/auth` and `/api/tasks`.
- `src/routes/authRoutes.js` exposes register/login endpoints.
- `src/routes/taskRoutes.js` exposes task routes and applies JWT verification.
- `src/controllers/*` contains the request logic.
- `src/models/*` defines the schema and relationship.

## Database

The app uses MySQL with Sequelize.

### Tables

#### `users`

| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | UUID | PK | Generated with `UUIDV4` |
| `username` | VARCHAR(100) | NOT NULL | User name |
| `email` | VARCHAR(225) | NOT NULL, UNIQUE | Login identifier |
| `password` | VARCHAR(225) | NOT NULL | Hashed password |
| `created_at` | DATETIME | NOT NULL | Sequelize timestamp |
| `updated_at` | DATETIME | NOT NULL | Sequelize timestamp |

#### `tasks`

| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | UUID | PK | Generated with `UUIDV4` |
| `title` | VARCHAR(255) | NOT NULL | Task title |
| `description` | TEXT | NULL | Optional description |
| `status` | ENUM('pending', 'completed') | NOT NULL, default `pending` | Task state |
| `user_id` | UUID | NOT NULL, FK | Relates to `users.id` |
| `created_at` | DATETIME | NOT NULL | Sequelize timestamp |
| `updated_at` | DATETIME | NOT NULL | Sequelize timestamp |

### Relationships

- `User.hasMany(Task)`
- `Task.belongsTo(User)`
- The foreign key is `user_id` and the DB migration declares cascade behavior.

## Authentication & Authorization

### Registration

`POST /api/auth/register`

Requirements:
- `username`: required, trimmed, 3-100 chars
- `email`: required, valid email
- `password`: required, minimum 6 chars

Passwords are hashed with `bcrypt.hash(password, 12)` before being saved.

### Login

`POST /api/auth/login`

Validates email/password and returns a JWT for the matched user.

### JWT

Token payload:

```json
{
  "id": "<uuid>",
  "email": "user@example.com"
}
```

The middleware expects:

```http
Authorization: Bearer <token>
```

Protected task routes use `req.user.id` to ensure the task belongs to the currently authenticated user.

## Environment Variables

The app reads the following values from `.env`:

- `DB_HOST`
- `DB_PORT`
- `DB_USER`
- `DB_PASSWORD`
- `DB_NAME`
- `DB_TEST_NAME`
- `DB_DIALECT`
- `PORT`
- `NODE_ENV`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`

## Installation

1. Install dependencies:

```bash
npm install
```

2. Copy the sample environment file:

```bash
copy .env-example .env
```

3. Update the values in `.env` for your MySQL and JWT settings.

4. Start MySQL and ensure the database exists.

5. Run migrations:

```bash
npm run migrate
```

6. Start development mode:

```bash
npm run dev
```

7. Start production mode:

```bash
npm run start
```

## Database Commands

```bash
npm run migrate
npm run migrate:undo
npm run migrate:undo:all
```

## API Overview

The project exposes these route groups:

- `GET /api/health`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/tasks`
- `POST /api/tasks`
- `GET /api/tasks/:id`
- `PUT /api/tasks/:id`
- `DELETE /api/tasks/:id`

For full endpoint details, see [docs/API.md](./docs/API.md).

## Testing

The project currently does not contain a working automated test suite. The `test` script in `package.json` is still a placeholder:

```json
"test": "echo \"Error: no test specified\" && exit 1"
```

## Error Handling

The app uses a custom response helper. The current success response shape is:

```json
{
  "success": "true",
  "message": "Task created successfully",
  "data": {}
}
```

Validation errors return a different structure:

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

## Security

Current security measures in the code:

- `helmet` enabled globally
- `cors` enabled globally
- password hashing via `bcryptjs`
- JWT protection for task routes
- user-scoped task ownership checks

## Development Notes

- The project uses ES modules (`"type": "module"`)
- Sequelize is configured with `timestamps` and `underscored` enabled
- The app authenticates to MySQL before listening for requests
- The current task route prefix is `/api/tasks`

## Limitations / Not Implemented

This project currently does not include:

- an automated test suite
- seeders for sample data
- logout or token revocation endpoints
- refresh tokens
- role-based authorization
- task filtering beyond `status`, `page`, and `limit`
