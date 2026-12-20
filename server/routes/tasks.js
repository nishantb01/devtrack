const router = require("express").Router({ mergeParams: true });
const Task = require("../models/Task");
const Project = require("../models/Project");
const protect = require("../middleware/auth");
const { loadWorkspace, allow } = require("../middleware/workspace");
const wrap = require("../middleware/asyncHandler");

router.use(protect, loadWorkspace);

const isMember = (ws, userId) => ws.members.some((m) => m.user.toString() === String(userId));
const populate = (q) => q.populate("assignee", "name").populate("project", "name");

// List tasks. Filters: ?project=ID  ?assignee=me|ID  ?status=todo
router.get("/", wrap(async (req, res) => {
  const filter = { workspace: req.workspace._id };
  if (req.query.project) filter.project = req.query.project;
  if (req.query.status) filter.status = req.query.status;
  if (req.query.assignee) filter.assignee = req.query.assignee === "me" ? req.user.id : req.query.assignee;
  res.json(await populate(Task.find(filter).select("-comments").sort("-createdAt")));
}));

// One task with its comments
router.get("/:id", wrap(async (req, res) => {
  const task = await populate(Task.findOne({ _id: req.params.id, workspace: req.workspace._id })).populate("comments.user", "name");
  if (!task) return res.status(404).json({ message: "Task not found" });
  res.json(task);
}));

// Create: managers, leads and developers. Developers can only assign to themselves.
router.post("/", allow("manager", "lead", "developer"), wrap(async (req, res) => {
  const { title, description, project, status, priority, deadline, assignee } = req.body;
  if (!title) return res.status(400).json({ message: "Task title is required" });
  if (!project || !(await Project.findOne({ _id: project, workspace: req.workspace._id }))) {
    return res.status(400).json({ message: "Choose a project from this workspace" });
  }
  if (assignee && !isMember(req.workspace, assignee)) return res.status(400).json({ message: "Assignee must be a workspace member" });
  if (req.role === "developer" && assignee && assignee !== req.user.id) {
    return res.status(403).json({ message: "Developers can only assign tasks to themselves" });
  }

  const task = await Task.create({
    workspace: req.workspace._id, project, title, description, status, priority,
    deadline: deadline || null, assignee: assignee || null, createdBy: req.user.id,
  });
  res.status(201).json(task);
}));

// Update: managers/leads can change anything. Everyone else can only
// change the status of a task assigned to them.
router.put("/:id", wrap(async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, workspace: req.workspace._id });
  if (!task) return res.status(404).json({ message: "Task not found" });

  if (["manager", "lead"].includes(req.role)) {
    const { title, description, project, status, priority, deadline, assignee } = req.body;
    if (assignee && !isMember(req.workspace, assignee)) return res.status(400).json({ message: "Assignee must be a workspace member" });
    if (project && !(await Project.findOne({ _id: project, workspace: req.workspace._id }))) {
      return res.status(400).json({ message: "Project not found in this workspace" });
    }
    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (project !== undefined) task.project = project;
    if (status !== undefined) task.status = status;
    if (priority !== undefined) task.priority = priority;
    if (deadline !== undefined) task.deadline = deadline || null;
    if (assignee !== undefined) task.assignee = assignee || null;
  } else if (task.assignee && task.assignee.toString() === req.user.id) {
    if (req.body.status) task.status = req.body.status;
  } else {
    return res.status(403).json({ message: "You can only update tasks assigned to you" });
  }

  await task.save();
  res.json(task);
}));

router.delete("/:id", allow("manager", "lead"), wrap(async (req, res) => {
  const task = await Task.findOneAndDelete({ _id: req.params.id, workspace: req.workspace._id });
  if (!task) return res.status(404).json({ message: "Task not found" });
  res.json({ message: "Task deleted" });
}));

// Anyone in the workspace can comment
router.post("/:id/comments", wrap(async (req, res) => {
  const text = (req.body.text || "").trim();
  if (!text) return res.status(400).json({ message: "Comment cannot be empty" });
  const task = await Task.findOne({ _id: req.params.id, workspace: req.workspace._id });
  if (!task) return res.status(404).json({ message: "Task not found" });

  task.comments.push({ user: req.user.id, text });
  await task.save();
  await task.populate("comments.user", "name");
  res.status(201).json(task.comments);
}));

module.exports = router;
