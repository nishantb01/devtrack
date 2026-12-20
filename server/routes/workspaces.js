const router = require("express").Router();
const Workspace = require("../models/Workspace");
const Task = require("../models/Task");
const protect = require("../middleware/auth");
const { loadWorkspace, allow } = require("../middleware/workspace");
const wrap = require("../middleware/asyncHandler");

router.use(protect);

const roleOf = (ws, userId) => ws.members.find((m) => m.user.toString() === userId).role;

// List the workspaces I belong to
router.get("/", wrap(async (req, res) => {
  const list = await Workspace.find({ "members.user": req.user.id }).sort("-createdAt");
  res.json(list.map((ws) => ({
    _id: ws._id, name: ws.name, description: ws.description,
    memberCount: ws.members.length, myRole: roleOf(ws, req.user.id),
  })));
}));

// Create a workspace. The creator becomes its manager.
router.post("/", wrap(async (req, res) => {
  const { name, description } = req.body;
  if (!name) return res.status(400).json({ message: "Workspace name is required" });
  const ws = await Workspace.create({
    name, description, owner: req.user.id,
    members: [{ user: req.user.id, role: "manager" }],
  });
  res.status(201).json(ws);
}));

// Join with an invite code. New members start as interns; a manager can change that.
router.post("/join", wrap(async (req, res) => {
  const ws = await Workspace.findOne({ inviteCode: (req.body.inviteCode || "").trim() });
  if (!ws) return res.status(404).json({ message: "Invite code not found" });
  if (ws.members.some((m) => m.user.toString() === req.user.id)) {
    return res.status(400).json({ message: "You are already in this workspace" });
  }
  ws.members.push({ user: req.user.id, role: "intern" });
  await ws.save();
  res.json(ws);
}));

// Workspace details + members
router.get("/:wid", loadWorkspace, wrap(async (req, res) => {
  await req.workspace.populate("members.user", "name email");
  const ws = req.workspace.toObject();
  ws.myRole = req.role;
  if (!["manager", "lead"].includes(req.role)) delete ws.inviteCode; // only managers/leads can invite
  res.json(ws);
}));

// Change a member's role (manager only)
router.put("/:wid/members/:userId", loadWorkspace, allow("manager"), wrap(async (req, res) => {
  const { role } = req.body;
  if (!Workspace.ROLES.includes(role)) return res.status(400).json({ message: "Invalid role" });
  if (req.workspace.owner.toString() === req.params.userId) {
    return res.status(400).json({ message: "The workspace owner must stay a manager" });
  }
  const member = req.workspace.members.find((m) => m.user.toString() === req.params.userId);
  if (!member) return res.status(404).json({ message: "Member not found" });
  member.role = role;
  await req.workspace.save();
  res.json({ message: "Role updated" });
}));

// Remove a member (manager) or leave the workspace (yourself)
router.delete("/:wid/members/:userId", loadWorkspace, wrap(async (req, res) => {
  const isSelf = req.params.userId === req.user.id;
  if (!isSelf && req.role !== "manager") return res.status(403).json({ message: "Only managers can remove members" });
  if (req.workspace.owner.toString() === req.params.userId) {
    return res.status(400).json({ message: "The workspace owner cannot be removed" });
  }
  req.workspace.members = req.workspace.members.filter((m) => m.user.toString() !== req.params.userId);
  await req.workspace.save();
  // their tasks become unassigned
  await Task.updateMany({ workspace: req.workspace._id, assignee: req.params.userId }, { assignee: null });
  res.json({ message: "Member removed" });
}));

module.exports = router;
