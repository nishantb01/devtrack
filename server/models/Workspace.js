const mongoose = require("mongoose");
const crypto = require("crypto");

// Roles are per workspace: the same person can be a manager in one
// workspace and an intern in another.
const ROLES = ["manager", "lead", "developer", "intern"];

const workspaceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    inviteCode: { type: String, unique: true, default: () => crypto.randomBytes(4).toString("hex") },
    members: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        role: { type: String, enum: ROLES, default: "intern" },
        joinedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Workspace", workspaceSchema);
module.exports.ROLES = ROLES;
