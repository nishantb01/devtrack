# Questions to answer out loud before you submit

The email says you must be able to explain every part. If you can answer these
without looking, you are ready. (Answers point to the file to read.)

1. **Why MERN, and what does each part do here?** (README, Architecture)
2. **What happens when I click "Create task"?** Follow it: `TaskModal.jsx` →
   `api.js` → `routes/tasks.js` → `models/Task.js`.
3. **How does login work?** `routes/auth.js` (creates the JWT), `middleware/auth.js`
   (checks it), `api.js` (sends it), `AuthContext.jsx` (keeps you signed in).
4. **Where are passwords handled and why can't they be read?** `models/User.js`,
   bcrypt hashing in the `pre("save")` hook.
5. **How do roles work?** Roles are stored per member inside the Workspace
   (`models/Workspace.js`). `middleware/workspace.js` loads the workspace, finds the
   member, sets `req.role`, and `allow(...)` blocks other roles.
6. **Why check roles on the server if the UI already hides buttons?**
7. **What does `asyncHandler` do?** Sends errors from async routes to the central error
   handler in `server.js`.
8. **How is the dashboard calculated?** `routes/dashboard.js`: it loads the
   workspace's tasks and counts them in JavaScript.
9. **What is the Vite proxy?** `vite.config.js` forwards `/api` to port 5000 in
   development, so the browser avoids CORS problems.
10. **What would you improve next?** Use the "Known limitations" list.
