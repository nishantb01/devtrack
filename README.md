# DevTrack – Developer Productivity Tracker

DevTrack is a MERN-stack web app that helps small software teams plan projects, assign
tasks, track deadlines and see progress. Each team works in its own **workspace**, and
every member has a **role** (manager, project lead, developer or intern) that controls
what they are allowed to do.

**The problem it solves:** teams often track work in chat messages and spreadsheets, so
nobody is sure who owns a task, what is overdue, or how far a project has progressed.
DevTrack puts projects, tasks, owners and deadlines in one place.

## Screenshots

| **Login** |
|---|
|<img width="1882" height="957" alt="image" src="https://github.com/user-attachments/assets/b7859408-2661-4ba0-85ea-b00243da9189" />

| **Dashboard** |
|---|
 | <img width="1871" height="961" alt="image" src="https://github.com/user-attachments/assets/915f0eba-e0f6-4b17-9b9d-e19d03cfe63d" />
 
| **Tasks** |
|---|
| <img width="1855" height="956" alt="image" src="https://github.com/user-attachments/assets/2d9f8d9e-b88c-48e4-82f1-28524db2da70" />

| **Teams & Roles** |
|---|
|  <img width="1822" height="966" alt="image" src="https://github.com/user-attachments/assets/7de0ed1c-c04c-4e54-a222-33647b1a5648" />


<!-- TODO: add your own screenshots to docs/screenshots/ with these names, and a demo link below -->
| **Demo Video** |
|---|
|[ https://drive.google.com/file/d/1KiR12HzkFu9D88JIOdRRGH4zBBc_FPAb/view?usp=drive_link](https://drive.google.com/file/d/1ZZgg_j3cfQJdVv064KutbqeRapZkrcGm/view?usp=sharing)

## Features

- **Authentication:** register and sign in with email and password (JWT, bcrypt-hashed passwords).
- **Workspaces:** create a team space, join another with an invite code.
- **Role-based access (per workspace):** manager, project lead, developer, intern.
- **Projects:** status, deadline, lead, and a progress bar based on completed tasks.
- **Tasks:** title, description, priority, deadline, assignee, four-stage board
  (To do, In progress, In review, Done), search, filter by project, "only my tasks".
- **Comments** on tasks.
- **Dashboard:** open/overdue/due-soon counts, progress donut, my tasks,
  upcoming deadlines, open tasks per person.
- **Team management:** change roles, remove members, leave a workspace.
- **Validation and error handling:** server-side checks with clear messages, shown in the UI.

### Role permissions

| Action                          | Manager | Lead | Developer | Intern |
|---------------------------------|:-------:|:----:|:---------:|:------:|
| View projects, tasks, dashboard |   ✔     |  ✔   |    ✔      |   ✔    |
| Comment on tasks                |   ✔     |  ✔   |    ✔      |   ✔    |
| Update status of own tasks      |   ✔     |  ✔   |    ✔      |   ✔    |
| Create tasks                    |   ✔     |  ✔   | self only |        |
| Edit / assign / delete any task |   ✔     |  ✔   |           |        |
| Create & edit projects          |   ✔     |  ✔   |           |        |
| Delete projects                 |   ✔     |      |           |        |
| See invite code                 |   ✔     |  ✔   |           |        |
| Change roles, remove members    |   ✔     |      |           |        |

These rules are enforced on the server, not just hidden in the UI.

## Technologies

- **MongoDB** with **Mongoose** (data models)
- **Express.js** on **Node.js** (REST API)
- **React 18** with **Vite**, React Router, Axios
- **JWT** (jsonwebtoken) and **bcryptjs** for authentication
- Plain CSS (no UI library)

## Architecture

```
 Browser (React, :5173)
     │   Axios  →  /api/...   (Vite proxy in development)
     ▼
 Express API (:5000)
     ├─ middleware/auth.js        checks the JWT, sets req.user
     ├─ middleware/workspace.js   checks membership + role in the workspace
     ├─ routes/                   auth, workspaces, projects, tasks, dashboard
     └─ models/                   User, Workspace, Project, Task (Mongoose)
     ▼
 MongoDB  (users, workspaces, projects, tasks)
```

```
devtrack/
├── server/
│   ├── server.js            app setup, DB connection, central error handler
│   ├── config/db.js
│   ├── models/              User, Workspace, Project, Task
│   ├── middleware/          auth, workspace (role checks), asyncHandler
│   └── routes/              auth, workspaces, projects, tasks, dashboard
└── client/src/
    ├── App.jsx              routes
    ├── api.js               axios instance + error messages
    ├── helpers.js           labels, dates, role permission table
    ├── context/             AuthContext (login state)
    ├── pages/               Login, Workspaces, WorkspaceLayout, Dashboard,
    │                        Projects, Tasks, Team
    └── components/          Modal, TaskModal, Avatar, Icon, Brand
```

**Data model:** a Workspace holds its members and their roles. A Project belongs to a
Workspace. A Task belongs to a Project (and Workspace) and has an optional assignee.
Roles live on the workspace membership, so one user can have different roles in
different workspaces.

## Setup and installation

Requirements: **Node.js 18+** and **MongoDB** (local install, or a free MongoDB Atlas cluster).

```bash
git clone <your-repo-url>
cd devtrack

# Backend
cd server
npm install
cp .env.example .env        # then edit the values (see below)

# Frontend
cd ../client
npm install
```

`server/.env`:

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/devtrack
JWT_SECRET=use_a_long_random_string
```

## Running the application

Use two terminals:

```bash
# Terminal 1 – API on http://localhost:5000
cd server
npm run dev

# Terminal 2 – web app on http://localhost:5173
cd client
npm run dev
```

Open http://localhost:5173, create an account, then create a workspace.
To try the roles, register a second account, join with the invite code shown on the Team
page, and change that user's role as the manager.

## API overview

All routes except `/api/auth/*` need the header `Authorization: Bearer <token>`.

| Method | Route | Purpose |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | create account / sign in |
| GET | `/api/auth/me` | current user |
| GET, POST | `/api/workspaces` | list mine / create |
| POST | `/api/workspaces/join` | join with invite code |
| GET | `/api/workspaces/:wid` | details and members |
| PUT, DELETE | `/api/workspaces/:wid/members/:userId` | change role / remove or leave |
| GET, POST, PUT, DELETE | `/api/workspaces/:wid/projects[/:id]` | projects |
| GET, POST, PUT, DELETE | `/api/workspaces/:wid/tasks[/:id]` | tasks |
| POST | `/api/workspaces/:wid/tasks/:id/comments` | add a comment |
| GET | `/api/workspaces/:wid/dashboard` | dashboard statistics |

## Testing

Major workflows were tested manually. The checklist and results are in
[TESTING.md](TESTING.md).

## Known limitations

- No automated test suite yet; testing is manual (see TESTING.md).
- No password reset or email verification.
- Invite codes do not expire and cannot be regenerated.
- A workspace cannot be renamed or deleted after creation.
- Tasks are moved between columns with a dropdown, not drag-and-drop.
- The JWT is stored in `localStorage` (simple, but not the most secure option).
- No pagination, rate limiting or real-time updates.

## AI development experience (Code0)

> **Fill this section in honestly, from what you actually did.** Describe 3–5 real tasks.
> Delete these instructions when done.

**Disclosure:** _State clearly how the project was started (for example: "the initial
project structure was generated with an AI assistant, and I then used Code0 to extend,
debug and refactor it")._

### 1. _Task title (e.g. "Added input validation to the task API")_
- **What I asked Code0:** _your prompt, in your own words_
- **How it helped:** _what it produced or explained_
- **What I verified myself:** _how you checked it: ran it, tried bad input, read the code, tested in Postman…_
- **Outcome:** _what changed in the project, and which files_

### 2. _Task title_
- **What I asked Code0:**
- **How it helped:**
- **What I verified myself:**
- **Outcome:**

### 3. _Task title_
- **What I asked Code0:**
- **How it helped:**
- **What I verified myself:**
- **Outcome:**

_(add up to 5)_

## Author

Nishant Bhavar
