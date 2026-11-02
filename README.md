> [!IMPORTANT]
> **ARCHIVED REPOSITORY**: This is an older full-stack prototype. The backend has been decoupled, hardened, containerized, and actively maintained at **[alshwadfy/task-manager-api](https://github.com/alshwadfy/task-manager-api)**. Please refer to that repository for the canonical Java 21 / Spring Boot backend and test suite.

# 📋 Task Manager — Full Stack Applicatio n

A **full-stack task management application ** built with Spring Boot backend and a moder n frontend.

> JWT-secured REST API + interac tive UI — fully containerized and productio n-ready.

---

## 🧰 Tech Stack

| Layer |  Technology |
| :--- | :--- |
| **Backend** |  Java 21, Spring Boot 4, Spring Security, JWT  |
| **Database** | PostgreSQL 16 |
| **ORM**  | Spring Data JPA / Hibernate |
| **Frontend* * | React / Flutter |
| **Containerization**  | Docker + Docker Compose |
| **API Docs** |  Swagger UI |
| **Testing** | JUnit 5 + Mockit o + MockMvc |

---

## 🔗 Repositories

| P art | Link |
| :--- | :--- |
| **Backend API* * | [task-manager-api](https://github.com/als hwadfy/task-manager-api) |
| **Full Stack (th is repo)** | [TaskManager](https://github.com /alshwadfy/TaskManager) |

---

## ✨ Featur es

- 🔐 **JWT Authentication** — Registe r, Login, secure endpoints
- 👤 **User Isol ation** — Each user sees only their own tas ks
- 📄 **Pagination** — Paginated task l ists and tasks
- 🛡️ **Global Exception H andling** — Structured error responses
- � � **32 Automated Tests** — Unit + Integrati on tests
- 🐳 **Docker Ready** — Full sta ck with Docker Compose
- 📖 **Swagger UI**  — Interactive API documentation

---

## � �� Quick Start

### Run with Docker Compose

 ```bash
# 1. Clone the repo
git clone https:/ /github.com/alshwadfy/TaskManager
cd TaskMana ger

# 2. Setup environment variables
cp .env .example .env

# 3. Start everything
docker c ompose up --build
```

**Frontend:** `http:// localhost:3000`
**Backend API:** `http://loca lhost:8080`
**Swagger UI:** `http://localhost :8080/swagger-ui.html`

---

## 📖 How to U se

1. **Register** a new account
2. **Login* * and receive your JWT token
3. **Create** ta sk lists and tasks
4. **Manage** your tasks � �� update, delete, paginate

---

## 🔗 API  Endpoints

### 🔐 Auth
| Method | Endpoint  | Description |
| :--- | :--- | :--- |
| `PO ST` | `/api/auth/register` | Register new use r |
| `POST` | `/api/auth/login` | Login & ge t JWT token |

### 📁 Task Lists
| Method |  Endpoint | Description |
| :--- | :--- | :-- - |
| `GET` | `/api/task-lists?page=0&size=10 ` | Get paginated task lists |
| `POST` | `/a pi/task-lists` | Create task list |
| `PUT` |  `/api/task-lists/{id}` | Update task list |
 | `DELETE` | `/api/task-lists/{id}` | Delete  task list |

### ✅ Tasks
| Method | Endpoin t | Description |
| :--- | :--- | :--- |
| `G ET` | `/api/task-lists/{listId}/tasks` | Get  paginated tasks |
| `POST` | `/api/task-lists /{listId}/tasks` | Create task |
| `PUT` | `/ api/task-lists/{listId}/tasks/{taskId}` | Upd ate task |
| `DELETE` | `/api/task-lists/{lis tId}/tasks/{taskId}` | Delete task |

---

##  🗂️ Project Structure

```
TaskManager/
 ├── backend/          ← Spring Boot A PI
│   ├── src/
│   ├── Docke rfile
│   └── docker-compose.yml
└� ��─ frontend/         ← UI
    └──  src/
```

---

## 🔒 Environment Variables
 
```bash
POSTGRES_DB=taskmanager
POSTGRES_USE R=postgres
POSTGRES_PASSWORD=your_password
JW T_SECRET=your_jwt_secret
```

---

## 🧪 Ru nning Tests

```bash
cd backend
./mvnw test
` ``

**32 tests — JUnit 5 + Mockito + MockMv c**
 