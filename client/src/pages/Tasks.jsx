import { useEffect, useState } from "react";
import { useOutletContext, useSearchParams } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext.jsx";
import Avatar from "../components/Avatar.jsx";
import Icon from "../components/Icon.jsx";
import TaskModal from "../components/TaskModal.jsx";
import { STATUSES, STATUS_LABEL, can, formatDate, isOverdue } from "../helpers";

export default function Tasks() {
  const { wid, workspace, role } = useOutletContext();
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [onlyMine, setOnlyMine] = useState(false);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null); // null | "new" | task

  const project = params.get("project") || "";

  const load = () => {
    const q = project ? `?project=${project}` : "";
    api.get(`/workspaces/${wid}/tasks${q}`).then((r) => setTasks(r.data));
  };
  useEffect(load, [wid, project]);
  useEffect(() => { api.get(`/workspaces/${wid}/projects`).then((r) => setProjects(r.data)); }, [wid]);

  const canMoveTask = (t) => can.editAnyTask(role) || t.assignee?._id === user.id;

  const changeStatus = async (task, status) => {
    await api.put(`/workspaces/${wid}/tasks/${task._id}`, { status });
    load();
  };

  const visible = tasks.filter((t) =>
    (!onlyMine || t.assignee?._id === user.id) &&
    t.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Tasks</h1>
          <p className="muted">{visible.length} task{visible.length === 1 ? "" : "s"} shown</p>
        </div>
        {can.createTask(role) && (
          <button className="btn primary" disabled={projects.length === 0} onClick={() => setModal("new")}>
            <Icon name="plus" size={16} /> New task
          </button>
        )}
      </div>

      <div className="filters">
        <label className="search">
          <Icon name="search" size={16} />
          <input placeholder="Search tasks" value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
        <select value={project} onChange={(e) => setParams(e.target.value ? { project: e.target.value } : {})}>
          <option value="">All projects</option>
          {projects.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
        </select>
        <label className="check"><input type="checkbox" checked={onlyMine} onChange={(e) => setOnlyMine(e.target.checked)} /> Only my tasks</label>
      </div>

      {projects.length === 0 && <div className="empty">Create a project first. Every task belongs to a project.</div>}

      <div className="board">
        {STATUSES.map((status) => {
          const column = visible.filter((t) => t.status === status);
          return (
            <section className={`column col-${status}`} key={status}>
              <h3>{STATUS_LABEL[status]} <span className="count">{column.length}</span></h3>
              {column.map((t) => (
                <article className={`card pr-${t.priority}`} key={t._id}>
                  <button className="card-title" onClick={() => setModal(t)}>{t.title}</button>
                  <span className="chip">{t.project?.name}</span>
                  <div className="card-meta">
                    <span className={`prio prio-${t.priority}`}>{t.priority}</span>
                    <span className={isOverdue(t) ? "due late" : "due"}><Icon name="calendar" size={13} /> {formatDate(t.deadline)}</span>
                  </div>
                  <div className="card-foot">
                    <span className="with-avatar small"><Avatar name={t.assignee?.name} size={24} />{t.assignee?.name || "Unassigned"}</span>
                    {canMoveTask(t) && (
                      <select aria-label="Change status" value={t.status} onChange={(e) => changeStatus(t, e.target.value)}>
                        {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
                      </select>
                    )}
                  </div>
                </article>
              ))}
              {column.length === 0 && <p className="muted small empty-col">No tasks</p>}
            </section>
          );
        })}
      </div>

      {modal && (
        <TaskModal
          wid={wid}
          task={modal === "new" ? null : modal}
          defaultProject={project}
          projects={projects}
          members={workspace.members}
          role={role}
          userId={user.id}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); load(); }}
        />
      )}
    </>
  );
}
