# To-Do List API

A small Express.js backend for managing user accounts and personal to-do tasks.

## Overview

This project exposes a REST API for:

- user registration
- user login
- authenticated task management
- MySQL-backed persistence via Sequelize

## Features

- dedicated auth routes for register/login
- password hashing with `bcryptjs`
- JWT-based task authentication
- CRUD endpoints for tasks
- pagination and status filtering
- request validation with `express-validator`
- helmet and CORS middleware

## Tech Stack

- Node.js
- Express 5
- MySQL
- Sequelize 6
- JWT (`jsonwebtoken`)
- password hashing (`bcryptjs`)
- input validation (`express-validator`)
- environment config (`dotenv`)

## Main Structure

```text
src/
├── app.js
├── server.js
├── config/
│   ├── config.cjs
│   └── database.js
├── controllers/
│   ├── authController.js
│   └── taskController.js
├── middleware/
│   ├── authMiddleware.js
│   ├── errorMiddleware.js
│   └── validate.js
├── migrations/
│   ├── 20260821041307-create-users-table.js
│   └── 20260821042706-create-tasks-table.js
├── models/
│   ├── index.js
│   ├── Task.js
│   └── User.js
├── routes/
│   ├── authRoutes.js
│   └── taskRoutes.js
├── utils/
│   ├── apiResponse.js
│   └── generateToken.js
├── validators/
│   ├── authValidator.js
│   └── taskValidator.js
```

## Database

The database uses MySQL and contains two main tables:

- `users`
- `tasks`

`users` stores account data and `tasks` stores the task records, linked by `user_id`.

## Authentication

The API uses JWT authentication for task routes.

Expected auth header:

```http
Authorization: Bearer <token>
```

## Environment Variables

The following values are used by the app:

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

```bash
npm install
copy .env-example .env
npm run migrate
npm run dev
```

Production mode:

```bash
npm run start
```

## API Summary

- `GET /api/health`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/tasks`
- `POST /api/tasks`
- `GET /api/tasks/:id`
- `PUT /api/tasks/:id`
- `DELETE /api/tasks/:id`

See [API.md](./API.md) for full endpoint details.
