# Personal Task Tracker

A full-stack task management application with user authentication, built with Spring Boot and React.

## Features

* User registration and login (JWT authentication)
  * After registering, the user is taken to the Login page with a success message
  * Short-lived access token plus a long-lived refresh token
  * Automatic token refresh: when the access token expires, the frontend gets a new one silently and repeats the request. If the refresh also fails, the user is sent to Login with a "session expired" message
* Tasks page with an **Add task** button and the list of existing tasks
* Separate pages for tasks: `/tasks` (list), `/tasks/new` (add form) and `/tasks/:id` (one task with all its details)
* Create and delete tasks, and mark them complete or pending
* Progress tracking for each task (0 to 100%) with its own progress bar, plus a small bar on every task card
* Task statuses: **Started**, **In Progress**, **Completed**, and **Not Completed** when the due date has passed
* Overall progress bar showing completed vs total tasks
* Task priority levels (Low, Medium, High)
* Task categories (Work, Personal, Health, Finance, Other)
* Validation on both the frontend and the backend
  * Registration and login: required names, valid email format, password of at least 8 characters, duplicate email check, clear "invalid email or password" message
  * Tasks: required title (max 100 characters), description (max 255 characters), due date cannot be in the past, duplicate title check (checked in the database)
  * Errors are shown as messages on the forms
* Forgot password / reset password (email + new password, no email verification)
* Browser notifications for tasks due today or overdue
* Role field (User/Admin) on user accounts (currently for future use, no admin-only features yet)

## Tech Stack

**Backend:** Java 21, Spring Boot 4.1, Spring Security, JWT (jjwt), MySQL, Hibernate/JPA, Lombok, JUnit and Mockito

**Frontend:** React, Vite, React Router, Axios

## Project Structure

* `Personal-Task-Tracker-Backend`: Spring Boot REST API
* `Personal-Task-Tracker-Frontend`: React frontend

### Backend packages

Base package: `com.personaltracker.Personal.Task.Tracker`

| Package | Contents |
|---|---|
| `controller` | `TaskController` (task endpoints) |
| `service` | `TaskService` (interface) and `TaskServiceImpl` (implementation) |
| `repository` | `TaskRepository` |
| `task` | `Task`, `Status`, `Priority`, `Category`, `TaskRequest` |
| `auth` | Register, login, refresh token and reset password (controller, service, request and response classes) |
| `user` | `User`, `Role`, `UserRepository` |
| `config` | `SecurityConfig` (security and CORS), `JwtService`, `JwtAuthenticationFilter`, `ApplicationConfig` |
| `exception` | `GlobalExceptionHandler` and the validation and token exceptions |

### Frontend structure

* `src/App.jsx`: navigation bar and routes
* `src/api.js`: Axios instance that adds the token to requests and refreshes it automatically
* `src/taskUtils.js`: helpers that work out each task's progress and display status
* `src/pages/`: `Home`, `Register`, `Login`, `ForgotPassword`, `TaskList`, `AddTask`, `TaskDetail`

## API Endpoints

**Authentication (public)**

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/v1/auth/register` | Create an account |
| POST | `/api/v1/auth/authenticate` | Log in; returns `token` and `refreshToken` |
| POST | `/api/v1/auth/refresh-token` | Exchange a refresh token for a new access token |
| POST | `/api/v1/auth/reset-password` | Set a new password for an email |

**Tasks (require `Authorization: Bearer <token>`)**

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/tasks` | List my tasks |
| GET | `/api/v1/tasks/{id}` | Get one task |
| POST | `/api/v1/tasks` | Create a task |
| PUT | `/api/v1/tasks/{id}` | Update a task |
| PATCH | `/api/v1/tasks/{id}/status` | Change the status |
| PATCH | `/api/v1/tasks/{id}/progress` | Set progress (0 to 100); the status follows it |
| DELETE | `/api/v1/tasks/{id}` | Delete a task |

Validation failures return `400` with `{ "message": "..." }`. Missing, expired or invalid tokens return `401`.

## How progress and status work

| Progress | Status shown |
|---|---|
| 0% | Started |
| 1% to 99% | In Progress |
| 100% | Completed |
| Due date passed and not completed | Not Completed |

## How authentication works

1. On login or registration the backend returns an **access token** (15 minutes) and a **refresh token** (7 days).
2. The frontend sends the access token with every request in the `Authorization: Bearer` header.
3. When the access token expires, the backend returns `401`. The frontend calls `/api/v1/auth/refresh-token`, saves the new access token and repeats the original request.
4. If the refresh token is expired or invalid, the user is redirected to the Login page.

## Running the project

### Backend

1. Open `Personal-Task-Tracker-Backend` in IntelliJ (or your preferred IDE)
2. Make sure MySQL is running and create a database (for example `tasktracker`)
3. Update `application.properties` with your database URL and credentials (do not commit real passwords to GitHub)
4. Run `PersonalTaskTrackerApplication.java`
5. Backend runs on `http://localhost:8080`

The tables are created automatically on first start (`ddl-auto=update`).

### Frontend

1. Open a terminal in `Personal-Task-Tracker-Frontend`
2. Run `npm install`
3. Run `npm run dev`
4. Frontend runs on `http://localhost:5173`

If Vite starts on a different port, add that origin to the CORS settings in `SecurityConfig.java`.

### Tests

Run the backend unit tests with `mvn test` or from IntelliJ (`TaskServiceTest`). The API can also be tested with Postman using the endpoints above.

## Known limitations / next steps

* Task editing (title, description, priority, etc.) is supported by the backend (`PUT /api/v1/tasks/{id}`) but not yet wired up on the frontend
* Password reset does not verify identity via email: anyone with an account's email can reset its password
* Reminders/notifications only fire while the Tasks page is open in the browser; there's no background, push or email notification system yet
* Refresh tokens are stateless, so they cannot be revoked before they expire, and tokens are kept in the browser's localStorage
* The JWT secret key is in the code and should be moved to an environment variable
* The update, status and delete endpoints do not yet check that the task belongs to the logged-in user (get-one and progress do)
* A task that is not found currently returns a `500` instead of a `404`
