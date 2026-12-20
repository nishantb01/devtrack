import { useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import api, { errorMessage } from "../api";
import { useAuth } from "../context/AuthContext.jsx";
import Avatar from "../components/Avatar.jsx";
import Icon from "../components/Icon.jsx";
import { ROLES, ROLE_LABEL, can, formatDate } from "../helpers";

const ROLE_INFO = [
  ["manager", "Manages the workspace: members and roles, all projects and tasks."],
  ["lead", "Creates and edits projects, creates tasks, assigns work to anyone."],
  ["developer", "Creates tasks for themselves, updates the status of their own tasks, comments."],
  ["intern", "Sees everything, updates the status of tasks assigned to them, comments."],
];

export default function Team() {
  const { wid, workspace, role, reload } = useOutletContext();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const isManager = can.manageTeam(role);

  const run = async (request) => {
    setError("");
    try { await request(); await reload(); } catch (err) { setError(errorMessage(err)); }
  };

  const changeRole = (m, newRole) => run(() => api.put(`/workspaces/${wid}/members/${m.user._id}`, { role: newRole }));
  const remove = (m) => {
    if (window.confirm(`Remove ${m.user.name} from this workspace?`)) run(() => api.delete(`/workspaces/${wid}/members/${m.user._id}`));
  };
  const leave = async () => {
    if (!window.confirm("Leave this workspace?")) return;
    try { await api.delete(`/workspaces/${wid}/members/${user.id}`); navigate("/"); } catch (err) { setError(errorMessage(err)); }
  };
  const copyCode = () => {
    navigator.clipboard?.writeText(workspace.inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Team</h1>
          <p className="muted">{workspace.members.length} member{workspace.members.length === 1 ? "" : "s"} in {workspace.name}</p>
        </div>
      </div>
      {error && <div className="alert">{error}</div>}

      {can.seeInvite(role) && (
        <section className="panel invite">
          <div>
            <h3>Invite people</h3>
            <p className="muted">Share this code. People who join start as interns, and a manager can change their role.</p>
          </div>
          <div className="code-row">
            <code className="code">{workspace.inviteCode}</code>
            <button className="btn" onClick={copyCode}><Icon name={copied ? "check" : "copy"} size={16} /> {copied ? "Copied" : "Copy code"}</button>
          </div>
        </section>
      )}

      <div className="panel flush">
        <table className="table">
          <thead><tr><th>Member</th><th>Role</th><th>Joined</th><th></th></tr></thead>
          <tbody>
            {workspace.members.map((m) => {
              const isOwner = workspace.owner === m.user._id;
              return (
                <tr key={m.user._id}>
                  <td>
                    <span className="with-avatar">
                      <Avatar name={m.user.name} size={34} />
                      <span>
                        <strong>{m.user.name}</strong>{m.user._id === user.id && <span className="muted small"> (you)</span>}
                        <div className="muted small">{m.user.email}</div>
                      </span>
                    </span>
                  </td>
                  <td>
                    {isManager && !isOwner ? (
                      <select value={m.role} onChange={(e) => changeRole(m, e.target.value)}>
                        {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
                      </select>
                    ) : (
                      <span className={`role role-${m.role}`}>{ROLE_LABEL[m.role]}{isOwner ? " (owner)" : ""}</span>
                    )}
                  </td>
                  <td>{formatDate(m.joinedAt)}</td>
                  <td className="actions">
                    {isManager && !isOwner && m.user._id !== user.id && <button className="btn small-btn danger" onClick={() => remove(m)}>Remove</button>}
                    {m.user._id === user.id && !isOwner && <button className="btn small-btn" onClick={leave}>Leave</button>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <section className="panel">
        <h3>What each role can do</h3>
        <dl className="roles">
          {ROLE_INFO.map(([r, text]) => (
            <div key={r}><dt><span className={`role role-${r}`}>{ROLE_LABEL[r]}</span></dt><dd>{text}</dd></div>
          ))}
        </dl>
      </section>
    </>
  );
}
