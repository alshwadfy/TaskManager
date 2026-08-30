# 📋 Task Manager — Full Stack Application

A **full-stack task management application** built with Spring Boot backend and a modern frontend.

> JWT-secured REST API + interactive UI — fully containerized and production-ready.

---

## 🧰 Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Backend** | Java 21, Spring Boot 4, Spring Security, JWT |
| **Database** | PostgreSQL 16 |
| **ORM** | Spring Data JPA / Hibernate |
| **Frontend** | React / Flutter |
| **Containerization** | Docker + Docker Compose |
| **API Docs** | Swagger UI |
| **Testing** | JUnit 5 + Mockito + MockMvc |

---

## 🔗 Repositories

| Part | Link |
| :--- | :--- |
| **Backend API** | [task-manager-api](https://github.com/alshwadfy/task-manager-api) |
| **Full Stack (this repo)** | [TaskManager](https://github.com/alshwadfy/TaskManager) |

---

## ✨ Features

- 🔐 **JWT Authentication** — Register, Login, secure endpoints
- 👤 **User Isolation** — Each user sees only their own tasks
- 📄 **Pagination** — Paginated task lists and tasks
- 🛡️ **Global Exception Handling** — Structured error responses
- ✅ **32 Automated Tests** — Unit + Integration tests
- 🐳 **Docker Ready** — Full stack with Docker Compose
- 📖 **Swagger UI** — Interactive API documentation

---

## 🚀 Quick Start

### Run with Docker Compose

```bash
# 1. Clone the repo
git clone https://github.com/alshwadfy/TaskManager
cd TaskManager

# 2. Setup environment variables
cp .env.example .env

# 3. Start everything
docker compose up --build
```

**Frontend:** `http://localhost:3000`
**Backend API:** `http://localhost:8080`
**Swagger UI:** `http://localhost:8080/swagger-ui.html`

---

## 📖 How to Use

1. **Register** a new account
2. **Login** and receive your JWT token
3. **Create** task lists and tasks
4. **Manage** your tasks — update, delete, paginate

---

## 🔗 API Endpoints

### 🔐 Auth
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register new user |
| `POST` | `/api/auth/login` | Login & get JWT token |

### 📁 Task Lists
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/task-lists?page=0&size=10` | Get paginated task lists |
| `POST` | `/api/task-lists` | Create task list |
| `PUT` | `/api/task-lists/{id}` | Update task list |
| `DELETE` | `/api/task-lists/{id}` | Delete task list |

### ✅ Tasks
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/task-lists/{listId}/tasks` | Get paginated tasks |
| `POST` | `/api/task-lists/{listId}/tasks` | Create task |
| `PUT` | `/api/task-lists/{listId}/tasks/{taskId}` | Update task |
| `DELETE` | `/api/task-lists/{listId}/tasks/{taskId}` | Delete task |

---

## 🗂️ Project Structure

```
TaskManager/
├── backend/          ← Spring Boot API
│   ├── src/
│   ├── Dockerfile
│   └── docker-compose.yml
└── frontend/         ← UI
    └── src/
```

---

## 🔒 Environment Variables

```bash
POSTGRES_DB=taskmanager
POSTGRES_USER=postgres
POSTGRES_PASSWORD=your_password
JWT_SECRET=your_jwt_secret
```

---

## 🧪 Running Tests

```bash
cd backend
./mvnw test
```

**32 tests — JUnit 5 + Mockito + MockMvc**
