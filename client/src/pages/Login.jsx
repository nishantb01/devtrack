import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { errorMessage } from "../api";
import Avatar from "../components/Avatar.jsx";
import Brand from "../components/Brand.jsx";
import Icon from "../components/Icon.jsx";

export default function Login({ mode }) {
  const isLogin = mode === "login";
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (isLogin) await login(form.email, form.password);
      else await register(form.name, form.email, form.password);
      navigate("/");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-side">
        <Brand />
        <div className="auth-copy">
          <h1>Know who is doing what, and when it is due.</h1>
          <p>One workspace for your projects, tasks and deadlines, with a role for everyone on the team.</p>
        </div>

        {/* Decorative preview of the task board */}
        <div className="mock" aria-hidden="true">
          <div className="mock-card c1">
            <b>Fix login redirect</b>
            <div className="mock-row"><span className="prio prio-high">high</span><span className="due"><Icon name="calendar" size={13} /> Fri</span><Avatar name="Asha Rao" size={22} /></div>
          </div>
          <div className="mock-card c2">
            <b>Write API tests for projects</b>
            <div className="mock-row"><span className="prio prio-medium">medium</span><span className="due"><Icon name="calendar" size={13} /> Mon</span><Avatar name="Dev Patil" size={22} /></div>
          </div>
          <div className="mock-card c3">
            <b>Review onboarding checklist</b>
            <div className="mock-row"><span className="prio prio-low">low</span><span className="due done-text"><Icon name="check" size={13} /> Done</span><Avatar name="Meera Shah" size={22} /></div>
          </div>
        </div>
      </div>

      <form className="auth-form" onSubmit={submit}>
        <h2>{isLogin ? "Welcome back" : "Create your account"}</h2>
        <p className="muted">{isLogin ? "Sign in to open your workspaces." : "It takes a minute. You can create or join a team next."}</p>
        {error && <div className="alert">{error}</div>}
        {!isLogin && (
          <label className="field">Full name
            <input name="name" value={form.name} onChange={change} required />
          </label>
        )}
        <label className="field">Email
          <input name="email" type="email" value={form.email} onChange={change} required />
        </label>
        <label className="field">Password
          <input name="password" type="password" minLength={6} value={form.password} onChange={change} required />
        </label>
        <button className="btn primary full" disabled={busy}>{busy ? "Please wait…" : isLogin ? "Sign in" : "Create account"}</button>
        <p className="muted small">
          {isLogin ? "New to DevTrack? " : "Already have an account? "}
          <Link to={isLogin ? "/register" : "/login"}>{isLogin ? "Create an account" : "Sign in"}</Link>
        </p>
      </form>
    </div>
  );
}
