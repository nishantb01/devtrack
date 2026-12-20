import { initials, tint } from "../helpers";

// Round (or square) badge with the person's initials
export default function Avatar({ name, size = 28, square = false }) {
  const base = { width: size, height: size, fontSize: size * 0.4 };
  if (!name) return <span className="avatar empty" style={base} title="Unassigned">?</span>;
  const t = tint(name);
  return (
    <span className={square ? "avatar sq" : "avatar"} style={{ ...base, background: t.bg, color: t.fg }} title={name}>
      {initials(name)}
    </span>
  );
}
