import { useEffect, useState } from "react";
import api, { errorMessage } from "../api";
import Avatar from "./Avatar.jsx";
import Modal from "./Modal.jsx";
import { STATUSES, STATUS_LABEL, can, formatDate } from "../helpers";

export default function TaskModal({ wid, task, defaultProject, projects, members, role, userId, onClose, onSaved }) {
  const isNew = !task;
  const isMine = task?.assignee?._id === userId;
  const fullEdit = isNew || can.editAnyTask(role); // can change every field
  const statusOnly = !fullEdit && isMine;          // can change only the status

  const [form, setForm] = useState({
    title: task?.title || "",
    description: task?.description || "",
    project: task?.project?._id || defaultProject || projects[0]?._id || "",
    status: task?.status || "todo",
    priority: task?.priority || "medium",
    deadline: task?.deadline?.slice(0, 10) || "",
    assignee: task?.assignee?._id || (role === "developer" ? userId : ""),
  });
  const [comments, setComments] = useState([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  // Developers can only assign tasks to themselves
  const assignable = role === "developer" ? members.filter((m) => m.user._id === userId) : members;

  useEffect(() => {
    if (!isNew) api.get(`/workspaces/${wid}/tasks/${task._id}`).then((r) => setComments(r.data.comments));
  }, []);

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    try {
      if (isNew) await api.post(`/workspaces/${wid}/tasks`, form);
      else await api.put(`/workspaces/${wid}/tasks/${task._id}`, statusOnly ? { status: form.status } : form);
      onSaved();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const remove = async () => {
    if (!window.confirm("Delete this task?")) return;
    await api.delete(`/workspaces/${wid}/tasks/${task._id}`);
    onSaved();
  };

  const addComment = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    const res = await api.post(`/workspaces/${wid}/tasks/${task._id}/comments`, { text });
    setComments(res.data);
    setText("");
  };

  const readOnly = !fullEdit && !statusOnly;

  return (
    <Modal title={isNew ? "New task" : "Task details"} onClose={onClose}>
      <form onSubmit={save}>
        {error && <div className="alert">{error}</div>}
        {readOnly && <p className="muted small">You can read and comment on this task. Only its assignee, a project lead or a manager can change it.</p>}

        <label className="field">Title<input name="title" value={form.title} onChange={set} disabled={!fullEdit} required /></label>
        <label className="field">Description<textarea name="description" rows={3} value={form.description} onChange={set} disabled={!fullEdit} /></label>

        <div className="row">
          <label className="field">Project
            <select name="project" value={form.project} onChange={set} disabled={!fullEdit}>
              {projects.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
            </select>
          </label>
          <label className="field">Assignee
            <select name="assignee" value={form.assignee} onChange={set} disabled={!fullEdit}>
              <option value="">Unassigned</option>
              {assignable.map((m) => <option key={m.user._id} value={m.user._id}>{m.user.name}</option>)}
            </select>
          </label>
        </div>

        <div className="row three">
          <label className="field">Status
            <select name="status" value={form.status} onChange={set} disabled={readOnly}>
              {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
            </select>
          </label>
          <label className="field">Priority
            <select name="priority" value={form.priority} onChange={set} disabled={!fullEdit}>
              <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
            </select>
          </label>
          <label className="field">Deadline
            <input type="date" name="deadline" value={form.deadline} onChange={set} disabled={!fullEdit} />
          </label>
        </div>

        <div className="modal-foot">
          {!isNew && can.editAnyTask(role) && <button type="button" className="btn danger" onClick={remove}>Delete task</button>}
          {!readOnly && <button className="btn primary">{isNew ? "Create task" : "Save changes"}</button>}
        </div>
      </form>

      {!isNew && (
        <div className="comments">
          <h3>Comments</h3>
          {comments.length === 0 && <p className="muted small">No comments yet.</p>}
          {comments.map((c) => (
            <div className="comment" key={c._id}>
              <Avatar name={c.user?.name} size={28} />
              <div>
                <strong>{c.user?.name || "Former member"}</strong> <span className="muted small">{formatDate(c.createdAt)}</span>
                <p>{c.text}</p>
              </div>
            </div>
          ))}
          <form className="comment-form" onSubmit={addComment}>
            <input placeholder="Write a comment" value={text} onChange={(e) => setText(e.target.value)} />
            <button className="btn">Add comment</button>
          </form>
        </div>
      )}
    </Modal>
  );
}
