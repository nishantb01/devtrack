import { useCallback, useEffect, useState } from "react";
import { Link, NavLink, Outlet, useParams } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext.jsx";
import Avatar from "../components/Avatar.jsx";
import Brand from "../components/Brand.jsx";
import Icon from "../components/Icon.jsx";
import { ROLE_LABEL } from "../helpers";

export default function WorkspaceLayout() {
  const { wid } = useParams();
  const { user, logout } = useAuth();
  const [workspace, setWorkspace] = useState(null);
  const [error, setError] = useState("");

  const reload = useCallback(
    () => api.get(`/workspaces/${wid}`).then((r) => setWorkspace(r.data)).catch(() => setError("This workspace could not be opened.")),
    [wid]
  );
  useEffect(() => { reload(); }, [reload]);

  if (error) return <div className="center-note">{error} <Link to="/">Back to workspaces</Link></div>;
  if (!workspace) return <p className="center-note">Loading…</p>;

  const link = ({ isActive }) => (isActive ? "nav-link active" : "nav-link");

  return (
    <div className="app">
      <aside className="sidebar">
        <Brand />

        <div className="ws-switch">
          <Avatar name={workspace.name} size={36} square />
          <div className="ws-switch-text">
            <strong>{workspace.name}</strong>
            <span>{ROLE_LABEL[workspace.myRole]}</span>
          </div>
          <Link to="/" className="icon-link" title="Switch workspace"><Icon name="swap" size={16} /></Link>
        </div>

        <nav>
          <NavLink end to={`/w/${wid}`} className={link}><Icon name="dashboard" /> Dashboard</NavLink>
          <NavLink to={`/w/${wid}/projects`} className={link}><Icon name="folder" /> Projects</NavLink>
          <NavLink to={`/w/${wid}/tasks`} className={link}><Icon name="tasks" /> Tasks</NavLink>
          <NavLink to={`/w/${wid}/team`} className={link}><Icon name="team" /> Team</NavLink>
        </nav>

        <div className="sidebar-foot">
          <Avatar name={user.name} size={32} />
          <div className="ws-switch-text">
            <strong>{user.name}</strong>
            <span>{user.email}</span>
          </div>
          <button className="icon-link" onClick={logout} title="Sign out"><Icon name="logout" size={16} /></button>
        </div>
      </aside>

      <main className="main">
        <Outlet context={{ workspace, wid, role: workspace.myRole, reload }} />
      </main>
    </div>
  );
}
