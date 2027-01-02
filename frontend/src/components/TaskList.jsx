import { Clock, Trash2 } from "lucide-react";

export default function TaskList({ title, icon: Icon, tasks, slots = {}, urgent, onChange, onDelete }) {
  return (
    <section className="card">
      <h2><Icon /> {title} ({tasks.length})</h2>
      {tasks.length === 0 && <p className="muted">Nothing here yet.</p>}
      <ul>
        {tasks.map((t) => (
          <li key={t.id} className={`${t.priority} ${urgent ? "urgent" : ""}`}
            style={t.priority === "high" ? { border: "3px solid #d62839" } : undefined}>
            <input type="checkbox" checked={t.done} aria-label={`Done: ${t.title}`}
              onChange={() => onChange(t.id, { done: !t.done })} />
            <div className="title">
              {t.title}
              {slots[t.id] && <small><Clock size={12} /> {slots[t.id]}</small>}
            </div>
            <label>Owner <input className="owner" aria-label="Owner" placeholder="No owner" value={t.owner || ""}
              onChange={(e) => onChange(t.id, { owner: e.target.value })} /></label>
            <input type="time" aria-label="Due time" value={t.time || ""}
              onChange={(e) => onChange(t.id, { time: e.target.value })} />
            <input type="date" aria-label="Due date" value={t.due || ""}
              onChange={(e) => onChange(t.id, { due: e.target.value })} />
            <label><input className="hours" type="number" min="0" step="0.5" value={t.hours ?? ""}
              onChange={(e) => onChange(t.id, { hours: e.target.value })} /> h</label>
            <select aria-label="Priority" value={t.priority}
              onChange={(e) => onChange(t.id, { priority: e.target.value })}>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            <button className="icon" aria-label="Delete task" onClick={() => onDelete(t.id)}><Trash2 size={16} /></button>
          </li>
        ))}
      </ul>
    </section>
  );
}
