const router = require("express").Router({ mergeParams: true });
const Project = require("../models/Project");
const Task = require("../models/Task");
const protect = require("../middleware/auth");
const { loadWorkspace, allow } = require("../middleware/workspace");
const wrap = require("../middleware/asyncHandler");

router.use(protect, loadWorkspace);

// Is this user part of the workspace? (used to validate the project lead)
const isMember = (ws, userId) => ws.members.some((m) => m.user.toString() === String(userId));

// List projects with task progress
router.get("/", wrap(async (req, res) => {
  const projects = await Project.find({ workspace: req.workspace._id }).populate("lead", "name").sort("-createdAt");
  const tasks = await Task.find({ workspace: req.workspace._id }).select("project status");

  res.json(projects.map((p) => {
    const mine = tasks.filter((t) => t.project.toString() === p._id.toString());
    const done = mine.filter((t) => t.status === "done").length;
    return { ...p.toObject(), taskCount: mine.length, doneCount: done };
  }));
}));

router.post("/", allow("manager", "lead"), wrap(async (req, res) => {
  const { name, description, status, deadline, lead } = req.body;
  if (!name) return res.status(400).json({ message: "Project name is required" });
  if (lead && !isMember(req.workspace, lead)) return res.status(400).json({ message: "Project lead must be a workspace member" });

  const project = await Project.create({
    workspace: req.workspace._id, name, description, status,
    deadline: deadline || null, lead: lead || null, createdBy: req.user.id,
  });
  res.status(201).json(project);
}));

router.put("/:id", allow("manager", "lead"), wrap(async (req, res) => {
  const project = await Project.findOne({ _id: req.params.id, workspace: req.workspace._id });
  if (!project) return res.status(404).json({ message: "Project not found" });

  const { name, description, status, deadline, lead } = req.body;
  if (lead && !isMember(req.workspace, lead)) return res.status(400).json({ message: "Project lead must be a workspace member" });
  if (name !== undefined) project.name = name;
  if (description !== undefined) project.description = description;
  if (status !== undefined) project.status = status;
  if (deadline !== undefined) project.deadline = deadline || null;
  if (lead !== undefined) project.lead = lead || null;
  await project.save();
  res.json(project);
}));

// Deleting a project also deletes its tasks
router.delete("/:id", allow("manager"), wrap(async (req, res) => {
  const project = await Project.findOneAndDelete({ _id: req.params.id, workspace: req.workspace._id });
  if (!project) return res.status(404).json({ message: "Project not found" });
  await Task.deleteMany({ project: project._id });
  res.json({ message: "Project deleted" });
}));

module.exports = router;
