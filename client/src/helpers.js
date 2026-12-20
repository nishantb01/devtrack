export const ROLES = ["manager", "lead", "developer", "intern"];
export const ROLE_LABEL = { manager: "Manager", lead: "Project lead", developer: "Developer", intern: "Intern" };
export const STATUSES = ["todo", "in-progress", "review", "done"];
export const STATUS_LABEL = { todo: "To do", "in-progress": "In progress", review: "In review", done: "Done" };
export const PROJECT_STATUSES = ["planning", "active", "on-hold", "completed"];

// What each role may do (the server enforces the same rules)
export const can = {
  manageTeam: (r) => r === "manager",
  createProject: (r) => ["manager", "lead"].includes(r),
  deleteProject: (r) => r === "manager",
  createTask: (r) => ["manager", "lead", "developer"].includes(r),
  editAnyTask: (r) => ["manager", "lead"].includes(r),
  seeInvite: (r) => ["manager", "lead"].includes(r),
};

export const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : "No deadline";

export const isOverdue = (task) => task.deadline && task.status !== "done" && new Date(task.deadline) < new Date();

// ---- avatars & greeting ----
const TINTS = [
  { bg: "#dce8f8", fg: "#23508f" },
  { bg: "#d9efe8", fg: "#1c6652" },
  { bg: "#f6e6cc", fg: "#855410" },
  { bg: "#e8e0f4", fg: "#55368a" },
  { bg: "#f6dde0", fg: "#8b2f3c" },
  { bg: "#e1e6ee", fg: "#3a485c" },
];
export const tint = (name = "") => {
  let sum = 0;
  for (const ch of name) sum += ch.charCodeAt(0);
  return TINTS[sum % TINTS.length];
};
export const initials = (name = "") =>
  name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");

export const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
};
