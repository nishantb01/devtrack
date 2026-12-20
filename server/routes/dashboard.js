const router = require("express").Router({ mergeParams: true });
const Task = require("../models/Task");
const Project = require("../models/Project");
const protect = require("../middleware/auth");
const { loadWorkspace } = require("../middleware/workspace");
const wrap = require("../middleware/asyncHandler");

router.use(protect, loadWorkspace);

router.get("/", wrap(async (req, res) => {
  const tasks = await Task.find({ workspace: req.workspace._id })
    .select("-comments").populate("assignee", "name").populate("project", "name");
  const projectCount = await Project.countDocuments({ workspace: req.workspace._id, status: { $ne: "completed" } });

  const now = new Date();
  const inAWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const open = tasks.filter((t) => t.status !== "done");
  const byDeadline = (a, b) => a.deadline - b.deadline;

  const byStatus = { todo: 0, "in-progress": 0, review: 0, done: 0 };
  tasks.forEach((t) => byStatus[t.status]++);

  const overdue = open.filter((t) => t.deadline && t.deadline < now).sort(byDeadline);
  const dueSoon = open.filter((t) => t.deadline && t.deadline >= now && t.deadline <= inAWeek).sort(byDeadline);
  const mine = open.filter((t) => t.assignee && t.assignee._id.toString() === req.user.id).sort(byDeadline);

  // Open tasks per person
  const load = {};
  open.forEach((t) => {
    const name = t.assignee ? t.assignee.name : "Unassigned";
    load[name] = (load[name] || 0) + 1;
  });
  const workload = Object.entries(load).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);

  res.json({
    totals: { all: tasks.length, open: open.length, mine: mine.length, overdue: overdue.length, dueSoon: dueSoon.length, activeProjects: projectCount },
    byStatus,
    myTasks: mine.slice(0, 6),
    deadlines: [...overdue, ...dueSoon].slice(0, 8),
    workload,
  });
}));

module.exports = router;
