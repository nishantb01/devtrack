import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import api, { errorMessage } from "../api";
import Avatar from "../components/Avatar.jsx";
import Icon from "../components/Icon.jsx";
import Modal from "../components/Modal.jsx";
import { PROJECT_STATUSES, can, formatDate } from "../helpers";

const empty = { name: "", description: "", status: "planning", deadline: "", lead: "" };

export default function Projects() {
  const { wid, workspace, role } = useOutletContext();
  const [projects, setProjects] = useState([]);
  const [editing, setEditing] = useState(null); // null = closed, {} = new
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");

  const load = () => api.get(`/workspaces/${wid}/projects`).then((r) => setProjects(r.data));
  useEffect(() => { load(); }, [wid]);

  const open = (project) => {
    setError("");
    setEditing(project || {});
    setForm(project
      ? { name: project.name, description: project.description, status: project.status, deadline: project.deadline?.slice(0, 10) || "", lead: project.lead?._id || "" }
      : empty);
  };

  const save = async (e) => {
    e.preventDefault();
    try {
      if (editing._id) await api.put(`/workspaces/${wid}/projects/${editing._id}`, form);
      else await api.post(`/workspaces/${wid}/projects`, form);
      setEditing(null);
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const remove = async (p) => {
    if (!window.confirm(`Delete "${p.name}" and all of its tasks?`)) return;
    await api.delete(`/workspaces/${wid}/projects/${p._id}`);
    load();
  };

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const canEdit = can.createProject(role);

  return (
    <>
      <div className="page-head">
        <h1>Projects</h1>
        {canEdit && <button className="btn primary" onClick={() => open()}><Icon name="plus" size={16} /> New project</button>}
      </div>

      {projects.length === 0 ? (
        <div className="empty">No projects yet. {canEdit ? "Create the first one to start adding tasks." : "A manager or project lead will add projects here."}</div>
      ) : (
        <div className="panel flush">
          <table className="table">
            <thead><tr><th>Project</th><th>Status</th><th>Lead</th><th>Deadline</th><th>Progress</th><th></th></tr></thead>
            <tbody>
              {projects.map((p) => {
                const pct = p.taskCount ? Math.round((p.doneCount / p.taskCount) * 100) : 0;
                return (
                  <tr key={p._id}>
                    <td>
                      <Link to={`/w/${wid}/tasks?project=${p._id}`}><strong>{p.name}</strong></Link>
                      <div className="muted small">{p.description}</div>
                    </td>
                    <td><span className={`pill pstatus-${p.status}`}>{p.status}</span></td>
                    <td>{p.lead ? <span className="with-avatar"><Avatar name={p.lead.name} size={24} />{p.lead.name}</span> : <span className="muted">No lead</span>}</td>
                    <td>{formatDate(p.deadline)}</td>
                    <td className="progress-cell">
                      <div className="bar"><div style={{ width: `${pct}%` }} /></div>
                      <span className="small muted">{pct}% · {p.doneCount} of {p.taskCount} tasks</span>
                    </td>
                    <td className="actions">
                      {canEdit && <button className="btn small-btn" onClick={() => open(p)}>Edit</button>}
                      {can.deleteProject(role) && <button className="btn small-btn danger" onClick={() => remove(p)}>Delete</button>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <Modal title={editing._id ? "Edit project" : "New project"} onClose={() => setEditing(null)}>
          <form onSubmit={save}>
            {error && <div className="alert">{error}</div>}
            <label className="field">Name<input name="name" value={form.name} onChange={set} required /></label>
            <label className="field">Description<textarea name="description" rows={3} value={form.description} onChange={set} /></label>
            <div className="row">
              <label className="field">Status
                <select name="status" value={form.status} onChange={set}>{PROJECT_STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
              </label>
              <label className="field">Deadline<input type="date" name="deadline" value={form.deadline} onChange={set} /></label>
            </div>
            <label className="field">Project lead
              <select name="lead" value={form.lead} onChange={set}>
                <option value="">No lead</option>
                {workspace.members.map((m) => <option key={m.user._id} value={m.user._id}>{m.user.name}</option>)}
              </select>
            </label>
            <div className="modal-foot"><button className="btn primary">Save project</button></div>
          </form>
        </Modal>
      )}
    </>
  );
}
