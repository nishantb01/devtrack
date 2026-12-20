import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext.jsx";
import Avatar from "../components/Avatar.jsx";
import Icon from "../components/Icon.jsx";
import { STATUSES, STATUS_LABEL, formatDate, greeting, isOverdue } from "../helpers";

export default function Dashboard() {
  const { wid, workspace } = useOutletContext();
  const { user } = useAuth();
  const [data, setData] = useState(null);

  useEffect(() => { api.get(`/workspaces/${wid}/dashboard`).then((r) => setData(r.data)); }, [wid]);
  if (!data) return <p className="muted">Loading dashboard…</p>;

  const { totals, byStatus, myTasks, deadlines, workload } = data;
  const maxLoad = Math.max(1, ...workload.map((w) => w.count));
  const pct = totals.all ? Math.round((byStatus.done / totals.all) * 100) : 0;
  const summary = totals.overdue > 0
    ? `${totals.overdue} overdue task${totals.overdue === 1 ? "" : "s"} in ${workspace.name} need attention.`
    : `Nothing is overdue in ${workspace.name}.`;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{greeting()}, {user.name.split(" ")[0]}</h1>
          <p className="muted">{summary}</p>
        </div>
      </div>

      <div className="overview">
        <section className="panel donut-panel">
          <div className="donut" style={{ "--pct": pct }}>
            <div className="donut-hole"><strong>{pct}%</strong><span>done</span></div>
          </div>
          <div className="donut-info">
            <h3>Overall progress</h3>
            {totals.all === 0 ? (
              <p className="muted">No tasks yet. Create a project, then add tasks to it.</p>
            ) : (
              <ul className="status-list">
                {STATUSES.map((s) => (
                  <li key={s}><span><i className={`dot seg-${s}`} />{STATUS_LABEL[s]}</span><strong>{byStatus[s]}</strong></li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <section className="panel">
          <h3>At a glance</h3>
          <ul className="kpi-list">
            <li><span>Assigned to me</span><strong>{totals.mine}</strong></li>
            <li><span>Due in the next 7 days</span><strong>{totals.dueSoon}</strong></li>
            <li className={totals.overdue ? "alert-row" : ""}><span>Overdue</span><strong>{totals.overdue}</strong></li>
            <li><span>Active projects</span><strong>{totals.activeProjects}</strong></li>
          </ul>
        </section>
      </div>

      <div className="two-col">
        <section className="panel">
          <h3>My open tasks</h3>
          {myTasks.length === 0 ? <p className="muted">Nothing assigned to you right now.</p> : (
            <ul className="list">
              {myTasks.map((t) => (
                <li key={t._id}>
                  <div><strong>{t.title}</strong><div className="muted small">{t.project?.name}</div></div>
                  <span className={isOverdue(t) ? "due late" : "due"}><Icon name="calendar" size={13} /> {formatDate(t.deadline)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="panel">
          <h3>Overdue and upcoming</h3>
          {deadlines.length === 0 ? <p className="muted">No deadlines in the next 7 days.</p> : (
            <ul className="list">
              {deadlines.map((t) => (
                <li key={t._id}>
                  <div className="with-avatar">
                    <Avatar name={t.assignee?.name} size={26} />
                    <div><strong>{t.title}</strong><div className="muted small">{t.project?.name}</div></div>
                  </div>
                  <span className={isOverdue(t) ? "due late" : "due"}><Icon name="calendar" size={13} /> {formatDate(t.deadline)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="panel">
        <h3>Open tasks per person</h3>
        {workload.length === 0 ? <p className="muted">No open tasks.</p> : workload.map((w) => (
          <div className="bar-row" key={w.name}>
            <span className="with-avatar"><Avatar name={w.name === "Unassigned" ? "" : w.name} size={24} />{w.name}</span>
            <div className="bar"><div style={{ width: `${(w.count / maxLoad) * 100}%` }} /></div>
            <span className="small">{w.count}</span>
          </div>
        ))}
      </section>
    </>
  );
}
