import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { errorMessage } from "../api";
import { useAuth } from "../context/AuthContext.jsx";
import Avatar from "../components/Avatar.jsx";
import Brand from "../components/Brand.jsx";
import Icon from "../components/Icon.jsx";
import { ROLE_LABEL } from "../helpers";

export default function Workspaces() {
  const { user, logout } = useAuth();
  const [list, setList] = useState([]);
  const [create, setCreate] = useState({ name: "", description: "" });
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const load = () => api.get("/workspaces").then((r) => setList(r.data));
  useEffect(() => { load(); }, []);

  const run = async (request, reset) => {
    setError("");
    try {
      await request();
      reset();
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <div className="plain-page">
      <header className="topbar">
        <Brand />
        <span className="spacer" />
        <Avatar name={user.name} size={30} />
        <span>{user.name}</span>
        <button className="btn ghost" onClick={logout}><Icon name="logout" size={16} /> Sign out</button>
      </header>

      <main className="container">
        <h1>Your workspaces</h1>
        <p className="muted lead">A workspace is where one team plans and tracks its work. Your role is set per workspace.</p>
        {error && <div className="alert">{error}</div>}

        {list.length === 0 ? (
          <div className="empty">You are not in any workspace yet. Create one below or join with an invite code.</div>
        ) : (
          <div className="ws-grid">
            {list.map((ws) => (
              <Link to={`/w/${ws._id}`} key={ws._id} className="ws-card">
                <Avatar name={ws.name} size={40} square />
                <div className="ws-card-body">
                  <strong>{ws.name}</strong>
                  <span className="muted small">{ws.description || "No description"}</span>
                  <div className="ws-meta">
                    <span className={`role role-${ws.myRole}`}>{ROLE_LABEL[ws.myRole]}</span>
                    <span className="muted small"><Icon name="team" size={14} /> {ws.memberCount}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        <div className="two-col">
          <form className="panel" onSubmit={(e) => { e.preventDefault(); run(() => api.post("/workspaces", create), () => setCreate({ name: "", description: "" })); }}>
            <h3>Create a workspace</h3>
            <label className="field">Name
              <input value={create.name} onChange={(e) => setCreate({ ...create, name: e.target.value })} required />
            </label>
            <label className="field">Description
              <input value={create.description} onChange={(e) => setCreate({ ...create, description: e.target.value })} />
            </label>
            <p className="muted small">You will be the manager of this workspace.</p>
            <button className="btn primary">Create workspace</button>
          </form>

          <form className="panel" onSubmit={(e) => { e.preventDefault(); run(() => api.post("/workspaces/join", { inviteCode: code }), () => setCode("")); }}>
            <h3>Join a workspace</h3>
            <label className="field">Invite code
              <input value={code} onChange={(e) => setCode(e.target.value)} required />
            </label>
            <p className="muted small">You join as an intern. A manager can change your role afterwards.</p>
            <button className="btn">Join workspace</button>
          </form>
        </div>
      </main>
    </div>
  );
}
