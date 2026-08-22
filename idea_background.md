# TaskFlow — Idea Background & Architecture

> A full-stack task-management web application built with Spring Boot (backend) and React + Vite (frontend).

---

## 1. What the App Does

TaskFlow lets a user:

1. **Register / Login** — create an account with username, email and password; authenticate and receive a JWT.
2. **Manage Task Lists** — create, view, edit and delete named lists of tasks.
3. **Manage Tasks inside a List** — add tasks with a title, description, due-date, priority and status; toggle them OPEN <-> CLOSED; edit or delete them.
4. **Track Progress** — each task list exposes a `progress` ratio (0-1) computed server-side from completed tasks.

---

## 2. Repository Layout

```
project 2/
+-- Tasks/          <- Spring Boot backend (Maven)
¦   +-- src/main/
¦       +-- java/com/projects/Tasks/
¦       ¦   +-- Controller/      <- REST controllers
¦       ¦   +-- config/          <- Security config (CORS, JWT filter)
¦       ¦   +-- domain/
¦       ¦   ¦   +-- dto/         <- Record-based DTOs (API surface)
¦       ¦   ¦   +-- entities/    <- JPA entities (DB model)
¦       ¦   +-- mappers/         <- Entity <-> DTO mapping (interfaces + impls)
¦       ¦   +-- repositories/    <- Spring Data JPA repos
¦       ¦   +-- security/        <- JwtService + JwtAuthFilter
¦       ¦   +-- services/        <- Business-logic interfaces + impls
¦       +-- resources/
¦           +-- application.properties
+-- frontend/       <- React + Vite + TypeScript + NextUI + TailwindCSS
    +-- src/
        +-- auth/           <- AuthProvider (Context + login/register/logout)
        +-- components/     <- All page-level components / screens
        +-- domain/         <- TypeScript types/enums mirroring backend DTOs
        +-- App.tsx         <- Router setup (BrowserRouter + Routes)
        +-- AppProvider.tsx <- App-wide state (useReducer) + all API calls
        +-- main.tsx        <- Entry: NextUIProvider > AuthProvider > AppProvider > App
```

---

## 3. Backend Architecture (Spring Boot)

### 3.1 Tech Stack

| Layer | Technology |
|---|---|
| Language | Java 21 |
| Framework | Spring Boot 3 |
| Persistence | Spring Data JPA + Hibernate |
| Database | PostgreSQL (via docker-compose) |
| Security | Spring Security (stateless) + custom JWT |
| Build | Maven (mvnw) |

### 3.2 Data Model (JPA Entities)

```
User  1------<  TaskList  1------<  Task
      (OneToMany)         (OneToMany)
```

- **User** — userId (UUID PK), username, email, password (BCrypt-hashed), List<TaskList>
- **TaskList** — id (UUID PK), title, description, created, updated, List<Task>, User (FK)
- **Task** — id (UUID PK), title, description, dueDate, status (OPEN|CLOSED), priority (HIGH|MEDIUM|LOW), created, updated, TaskList (FK)

### 3.3 DTO Layer (API Surface — Records)

| DTO | Fields |
|---|---|
| RegisterRequest | username, email, password |
| LoginRequest | email, password |
| AuthResponse | token, id, username, email |
| UserDto | id, username, email, taskLists |
| TaskListDto | id, title, description, count, progress, tasks, userId |
| TaskDto | id, title, description, dueDate, status, priority |

### 3.4 REST API Endpoints

#### Auth (public — no JWT required)

| Method | Path | Body | Response |
|---|---|---|---|
| POST | /api/auth/register | RegisterRequest | UserDto (no token, no auto-login) |
| POST | /api/auth/login | LoginRequest | AuthResponse (token + user info) |

#### Task Lists (JWT required)

| Method | Path | Params | Body | Response |
|---|---|---|---|---|
| GET | /api/task-lists | ?userId=UUID | — | List<TaskListDto> |
| POST | /api/task-lists | ?userId=UUID | TaskListDto | TaskListDto |
| GET | /api/task-lists/{id} | — | — | TaskListDto |
| PUT | /api/task-lists/{id} | — | TaskListDto | TaskListDto |
| DELETE | /api/task-lists/{id} | — | — | 204 No Content |

#### Tasks (JWT required)

| Method | Path | Body | Response |
|---|---|---|---|
| GET | /api/task-lists/{listId}/tasks | — | List<TaskDto> |
| POST | /api/task-lists/{listId}/tasks | TaskDto | TaskDto |
| GET | /api/task-lists/{listId}/tasks/{taskId} | — | TaskDto |
| PUT | /api/task-lists/{listId}/tasks/{taskId} | TaskDto | TaskDto |
| DELETE | /api/task-lists/{listId}/tasks/{taskId} | — | void |

### 3.5 Security Flow

```
HTTP Request
    |
    v
JwtAuthFilter.doFilterInternal()
    |  reads  Authorization: Bearer <token>
    |  calls  JwtService.isTokenValid(token)
    |  extracts  UUID userId via JwtService.extractUserId(token)
    |  sets  SecurityContextHolder  (principal = userId)
    |
    v
SecurityConfig.authorizeHttpRequests()
    |  /api/auth/**  -> permitAll()
    |  everything else -> authenticated()
    v
Controller methods
```

- JWT signed with HMAC-SHA256; hardcoded key (known issue — see 6.3).
- Token expiry: 24 hours.
- Sessions are stateless (no server-side session).
- CORS allows http://localhost:5173 and http://localhost:5175.

### 3.6 Mapper Layer

Three mapper interfaces (UserMapper, TaskListMapper, TaskMapper) each with a manual implementation in mappers/impl/. The TaskListMapper computes:
- count = tasks.size() (or 0 if null)
- progress = fraction of CLOSED tasks

---

## 4. Frontend Architecture (React + Vite)

### 4.1 Tech Stack

| Layer | Technology |
|---|---|
| Language | TypeScript |
| Bundler | Vite |
| Framework | React 18 |
| UI Library | NextUI v2 (HeroUI) |
| Styling | TailwindCSS (dark theme) |
| HTTP Client | Axios |
| Routing | React Router v6 |
| State | React Context + useReducer |

### 4.2 Provider Hierarchy (main.tsx)

```
NextUIProvider
  +- AuthProvider           <- owns: user state, login/register/logout + localStorage
       +- AppProvider       <- owns: taskLists + tasks state, all API calls
            +- App          <- routing (BrowserRouter)
```

### 4.3 Auth Layer — AuthProvider.tsx

localStorage Keys (contract — do not rename):

| Key | Value |
|---|---|
| taskflow.user | JSON of { id, name, email } |
| taskflow.token | Raw JWT string |

Key functions:
- readStoredUser() — hydrates from localStorage on mount.
- normalizeUser(data) — maps any shape of API response to { id, name, email }. Reads id ?? userId, name ?? username ?? email.
- persist(user, token?) — atomically writes both keys (or clears both on logout).
- login(email, password) — POSTs to /api/auth/login, extracts token, calls persist(user, token).
- register(username, email, password) — POSTs to /api/auth/register. KNOWN GAP: does NOT log the user in (backend returns UserDto with no token).
- logout() — calls persist(null) which removes both keys atomically.

### 4.4 App State — AppProvider.tsx

State shape:
```
{
  taskLists: PageState<TaskList>,
  tasks: { [taskListId: string]: PageState<Task> }
}
```

Actions: FETCH_TASKLISTS, GET_TASKLIST, CREATE_TASKLIST, UPDATE_TASKLIST, DELETE_TASKLIST, FETCH_TASKS, CREATE_TASK, GET_TASK, UPDATE_TASK, DELETE_TASK, RESET.

authHeaders() helper — reads taskflow.token from localStorage and injects Authorization: Bearer <token> on every API call. Never inline headers per-call.

parsePage(data, fallbackSize) — normalises responses: handles both plain arrays and Spring Page<T> shape.

### 4.5 Routing (App.tsx)

| Path | Component | Guard |
|---|---|---|
| /login | LoginScreen | GuestRoute |
| /register | RegisterScreen | GuestRoute |
| / | TaskListsScreen | ProtectedRoute + AppLayout |
| /new-task-list | CreateUpdateTaskListScreen | ProtectedRoute |
| /edit-task-list/:listId | CreateUpdateTaskListScreen | ProtectedRoute |
| /task-lists/:listId | TasksScreen | ProtectedRoute |
| /task-lists/:listId/new-task | CreateUpdateTaskScreen | ProtectedRoute |
| /task-lists/:listId/edit-task/:taskId | CreateUpdateTaskScreen | ProtectedRoute |
| * | redirect to / | — |

### 4.6 Vite Dev Proxy

/api/* is proxied to http://localhost:8080. All axios.get("/api/...") calls in development are forwarded to Spring Boot.

---

## 5. Full Request Lifecycle — Example: Fetch Task Lists

```
1. User navigates to "/"
2. TaskListsScreen mounts -> calls api.fetchTaskLists(0, 8)
3. AppProvider.fetchTaskLists():
   a. requireUserId()   <- reads user.id from AuthContext
   b. authHeaders()     <- reads taskflow.token from localStorage
   c. axios.get("/api/task-lists", { params: { userId, page, size },
                                    headers: { Authorization: "Bearer ..." } })
4. Vite proxy forwards to http://localhost:8080/api/task-lists?userId=...&page=0&size=8
5. JwtAuthFilter validates token -> sets SecurityContext principal = userId
6. TaskListController.getTaskLists(userId) -> TaskListService.findByUserId(userId)
7. Returns List<TaskListDto> (JSON array)
8. parsePage(response.data, 8) converts array -> PageState<TaskList>
9. dispatch({ type: FETCH_TASKLISTS, payload: pageState })
10. TaskListsScreen re-renders with loaded task lists
```

---

## 6. Known Issues & Technical Debt

### 6.1 CRITICAL — Register Does Not Log the User In

Problem: After a successful register, the backend returns UserDto (no token). The frontend calls persist(normalizeUser(response.data)) — stores user in localStorage WITHOUT a token — then navigates to "/". The app "thinks" the user is logged in but every authenticated API call fails with 403 because taskflow.token is empty.

Fix options:
1. Auto-call login(email, password) after register succeeds.
2. OR redirect to /login and show a success banner.

### 6.2 MEDIUM — userId as Query Param is a Security Anti-Pattern

Problem: GET /api/task-lists?userId=... trusts the client. Any authenticated user can pass another user's UUID and read their data.

Fix: Derive userId server-side from SecurityContextHolder.getContext().getAuthentication().getPrincipal(). Remove ?userId= param entirely.

### 6.3 MEDIUM — Hardcoded JWT Secret

Problem: JwtService has a hardcoded key. Source code leak = all tokens forgeable.

Fix: Move to application.properties and inject via @Value("${app.jwt.secret}").

### 6.4 MEDIUM — No Real Backend Pagination

Problem: getTaskLists() returns List<TaskListDto> (plain array). Frontend handles it but backend never slices data — bad for large datasets.

Fix: Use Pageable + Page<TaskListDto> on the controller.

### 6.5 MEDIUM — Task Title is updatable = false

Problem: @Column(name = "title", updatable = false) on Task prevents title from being changed in UPDATE queries, conflicting with the edit task flow.

Fix: Remove updatable = false.

### 6.6 LOW — updateTaskList Requires Non-blank Description

Problem: The service throws if description is blank, but the frontend form treats description as optional. Silent error when saving a list with empty description.

Fix: Remove the mandatory description check, or add required validation on the frontend form.

### 6.7 LOW — createUser Checks Email Column for Username Uniqueness (Copy-paste Bug)

Problem:
```java
if (userRepo.existsByEmail(registerRequest.username())) {  // BUG: should be existsByUsername
```

Fix:
```java
if (userRepo.existsByUsername(registerRequest.username())) {
    throw new IllegalArgumentException("username already registered");
}
```

### 6.8 LOW — No Consistent Error Response Shape

Problem: Frontend catches err.response?.data?.message. Spring Boot's default error body uses { timestamp, status, error, path } — no .message field. Custom GlobalExceptionHandler may not cover all cases.

---

## 7. Points to Develop Next (Prioritized Backlog)

| Priority | Item |
|---|---|
| P0 Critical | Fix register flow: auto-login OR redirect to /login |
| P0 Critical | Fix existsByEmail -> existsByUsername bug |
| P1 High | Derive userId from JWT principal server-side |
| P1 High | Move JWT secret to environment variable |
| P1 High | Backend pagination (Pageable) for task lists and tasks |
| P2 Medium | Remove updatable = false on Task title |
| P2 Medium | Make description optional in updateTaskList |
| P2 Medium | Normalize error response shapes on both ends |
| P3 Nice | User profile / settings page |
| P3 Nice | Task filtering and sorting (status, priority, due date) |
| P3 Nice | Integration tests (Spring Boot Test + Testcontainers) |
| P3 Nice | Swagger / OpenAPI documentation |
| P3 Nice | Refresh token mechanism (current tokens expire after 24h with no renewal) |

---

## 8. Running the App Locally

### Backend

```bash
# 1. Start Postgres via Docker
cd Tasks
docker-compose up -d

# 2. Run Spring Boot (port 8080)
./mvnw spring-boot:run
```

### Frontend

```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:5173
# All /api/* requests are proxied to http://localhost:8080
```

---

## 9. Auth Contract Quick Reference

```
POST /api/auth/register  { username, email, password }
  -> UserDto { id, username, email, taskLists }
  WARNING: NO TOKEN — user is NOT logged in after register

POST /api/auth/login  { email, password }
  -> AuthResponse { token, id, username, email }
  OK: Store token -> localStorage["taskflow.token"]  (raw JWT string)
  OK: Store user  -> localStorage["taskflow.user"]   (JSON: { id, name, email })
  Both must be set together — never one without the other.

All /api/** except /api/auth/**:
  -> Requires: Authorization: Bearer <taskflow.token>
  -> Always use authHeaders() helper — never inline per-call headers

Logout:
  -> Clear BOTH localStorage keys atomically
  -> Stale token with no user (or vice versa) causes silent 403s

Auth debug checklist when a 403 appears:
  1. Does localStorage["taskflow.token"] have a value? (DevTools -> Application -> Local Storage)
  2. Is Authorization header present on the failing request? (DevTools -> Network -> Headers)
  3. Did you log out and back in AFTER the last code change?
```
