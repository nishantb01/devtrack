const Workspace = require("../models/Workspace");
const asyncHandler = require("./asyncHandler");

// Loads the workspace from :wid and makes sure the user belongs to it.
// Sets req.workspace and req.role (the user's role in THIS workspace).
exports.loadWorkspace = asyncHandler(async (req, res, next) => {
  const workspace = await Workspace.findById(req.params.wid);
  if (!workspace) return res.status(404).json({ message: "Workspace not found" });

  const member = workspace.members.find((m) => m.user.toString() === req.user.id);
  if (!member) return res.status(403).json({ message: "You are not a member of this workspace" });

  req.workspace = workspace;
  req.role = member.role;
  next();
});

// Usage: allow("manager", "lead")
exports.allow = (...roles) => (req, res, next) => {
  if (roles.includes(req.role)) return next();
  res.status(403).json({ message: "Your role does not allow this action" });
};
