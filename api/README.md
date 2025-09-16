# Task Management Backend

A TypeScript Express.js backend with PostgreSQL and Prisma for a task management application.

## Tech Stack

- **Node.js** with **TypeScript**
- **Express.js** - Web framework
- **PostgreSQL** - Database
- **Prisma** - Database ORM
- **JWT** - Authentication
- **bcryptjs** - Password hashing

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Setup

Create a `.env` file in the backend directory:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/taskmanagement?schema=public"

# JWT
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"

# Server
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### 3. Database Setup

Make sure PostgreSQL is running and create a database:

```sql
CREATE DATABASE taskmanagement;
```

### 4. Prisma Setup

Generate Prisma client and push schema to database:

```bash
npm run db:generate
npm run db:push
```

### 5. Run the Server

Development mode:
```bash
npm run dev
```

Production mode:
```bash
npm run build
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Boards
- `GET /api/boards` - Get all boards for authenticated user
- `GET /api/boards/:id` - Get single board with tasks
- `POST /api/boards` - Create new board
- `PUT /api/boards/:id` - Update board
- `DELETE /api/boards/:id` - Delete board

### Tasks
- `GET /api/tasks/board/:boardId` - Get all tasks for a specific board
- `GET /api/tasks/:id` - Get single task
- `POST /api/tasks` - Create new task
- `PUT /api/tasks/:id` - Update task
- `PUT /api/tasks/reorder` - Update task positions (for drag and drop)
- `DELETE /api/tasks/:id` - Delete task

### Health Check
- `GET /api/health` - API health status

## Database Schema

### User
- id (String, Primary Key)
- name (String)
- email (String, Unique)
- password (String, Hashed)
- createdAt (DateTime)
- updatedAt (DateTime)

### Board
- id (String, Primary Key)
- name (String)
- description (String, Optional)
- createdAt (DateTime)
- updatedAt (DateTime)

### Task
- id (String, Primary Key)
- title (String)
- description (String, Optional)
- status (Enum: TODO, IN_PROGRESS, COMPLETED)
- priority (Enum: LOW, MEDIUM, HIGH)
- dueDate (DateTime, Optional)
- position (Int, Default: 0)
- boardId (String, Foreign Key)
- createdAt (DateTime)
- updatedAt (DateTime)

## Development Commands

```bash
# Generate Prisma client
npx prisma generate

# Build TypeScript
npm run build

# Run in development mode
npm run dev
```
