import { Lock, Trash2 } from "lucide-react";

// Every brain dump is kept here
export default function Locker({ notes, onDelete }) {
  return (
    <section className="card">
      <h2><Lock /> Locker</h2>
      {notes.length === 0 && <p className="muted">Your saved notes will show up here.</p>}
      {notes.map((n) => (
        <details key={n.id}>
          <summary>{n.date}: {n.text.slice(0, 40)}</summary>
          <p>{n.summary}</p>
          <pre>{n.text}</pre>
          <button className="icon" aria-label="Delete note" onClick={() => onDelete(n.id)}><Trash2 size={16} /></button>
        </details>
      ))}
    </section>
  );
}
