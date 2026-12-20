# Testing – DevTrack

Manual test checklist. Run each step, then change the Result column to **Pass** or
**Fail** and add a note for failures (and how you fixed them).

Setup: server and client running, empty database, two browsers (or one normal and one
private window) so you can be two users at once. Call them **User A** and **User B**.

## 1. Authentication

| # | Step | Expected | Result |
|---|---|---|---|
| 1.1 | Register A with valid details | Lands on the workspaces page | |
| 1.2 | Register again with the same email | Error: email already registered | |
| 1.3 | Register with a 3-character password | Rejected (min 6) | |
| 1.4 | Sign in with a wrong password | Error: incorrect email or password | |
| 1.5 | Refresh the page while signed in | Still signed in | |
| 1.6 | Sign out, then open `/w/anything` | Redirected to login | |

## 2. Workspaces and roles

| # | Step | Expected | Result |
|---|---|---|---|
| 2.1 | A creates a workspace | A is shown as Manager | |
| 2.2 | B registers and joins with the invite code | B is an Intern | |
| 2.3 | B joins the same workspace again | Error: already in workspace | |
| 2.4 | B enters a wrong invite code | Error: code not found | |
| 2.5 | A changes B to Developer on the Team page | B's role updates | |
| 2.6 | As B (Intern), open the Team page | No invite code, no role dropdowns | |

## 3. Projects

| # | Step | Expected | Result |
|---|---|---|---|
| 3.1 | A creates a project | Appears in the table | |
| 3.2 | Create a project with an empty name | Blocked / error shown | |
| 3.3 | A edits the project's status and deadline | Changes saved | |
| 3.4 | B (Developer) looks at the Projects page | No "New project" button | |
| 3.5 | A deletes a project that has tasks | Project and its tasks are gone | |

## 4. Tasks

| # | Step | Expected | Result |
|---|---|---|---|
| 4.1 | A creates a task and assigns it to B | Shows on board with B's avatar | |
| 4.2 | B changes that task's status | Task moves to the new column | |
| 4.3 | B opens a task assigned to A | Fields are read-only | |
| 4.4 | B (Developer) creates a task | Assignee limited to B | |
| 4.5 | Set B back to Intern; B tries to create a task | No "New task" button | |
| 4.6 | Add a comment as B | Comment shows with name and date | |
| 4.7 | Filter by project, search by title, "Only my tasks" | Board filters correctly | |
| 4.8 | Give a task a past deadline | Shown in red as overdue | |

## 5. Dashboard

| # | Step | Expected | Result |
|---|---|---|---|
| 5.1 | Mark tasks done | Donut percentage increases | |
| 5.2 | Overdue task exists | Overdue count and message update | |
| 5.3 | Tasks assigned to different people | Workload bars match | |

## 6. API checks (Postman or curl)

| # | Request | Expected | Result |
|---|---|---|---|
| 6.1 | `GET /api/workspaces` with no token | 401 | |
| 6.2 | `GET /api/workspaces/<id>` as a non-member | 403 | |
| 6.3 | `DELETE /api/workspaces/<id>/projects/<id>` as Developer | 403 | |
| 6.4 | `POST .../tasks` with a missing title | 400 with message | |
| 6.5 | `GET .../tasks/<invalid id>` | 404, not a crash | |

## 7. Database check

In MongoDB Compass, open the `devtrack` database and confirm:

- [ ] `users`: passwords are hashed, not plain text
- [ ] `workspaces`: members array has the right roles
- [ ] `tasks`: status, assignee and comments saved correctly
- [ ] Deleting a project removed its tasks

## Bugs found and fixed

| Bug | How I found it | Fix |
|---|---|---|
| Registering crashed with `next is not a function` | Server terminal error on first register | Removed `next` from the async `pre("save")` hook in `models/User.js` (newer Mongoose versions don't pass it) |
| _add your own_ | | |
