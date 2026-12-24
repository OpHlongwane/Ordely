import { useState } from "react";
import { Bell, Flower2, Sparkles } from "lucide-react";
import { breakDownProject } from "../api.js";
import { downloadReminder, toDay } from "../utils.js";

export default function ProjectPanel({ projects, tasks, onCreate, onToggle }) {
  const [name, setName] = useState("");
  const [deadline, setDeadline] = useState("");
  const [priority, setPriority] = useState("medium");

  async function submit() {
    const { steps } = await breakDownProject(name, deadline);
    // Spread the steps evenly between today and the deadline
    const now = Date.now();
    const gap = Math.max(new Date(deadline) - now, 0) / steps.length;
    onCreate(
      { id: crypto.randomUUID(), name, deadline },
      steps.map((s, i) => ({ ...s, owner: "Me", priority, due: toDay(new Date(now + gap * i)) }))
    );
    setName("");
    setDeadline("");
  }

  return (
    <section className="card">
      <h2><Flower2 /> Projects</h2>
      <div className="row">
        <input placeholder="Project or module name" value={name} onChange={(e) => setName(e.target.value)} />
        <input type="datetime-local" aria-label="Deadline" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
        <select aria-label="Priority" value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </div>
      <button onClick={submit} disabled={!name.trim() || !deadline}><Sparkles size={18} /> Break it down</button>

      {projects.map((p) => {
        const steps = tasks.filter((t) => t.projectId === p.id);
        const done = steps.filter((t) => t.done).length;
        return (
          <div key={p.id} className="project">
            <strong>{p.name}</strong>
            <span>{done}/{steps.length} done, due {new Date(p.deadline).toLocaleString()}</span>
            <progress value={done} max={steps.length || 1} />
            {steps.map((t) => (
              <label key={t.id}><input type="checkbox" checked={t.done} onChange={() => onToggle(t)} /> {t.title}</label>
            ))}
            <button onClick={() => downloadReminder(p.name, p.deadline)}><Bell size={16} /> Remind me</button>
          </div>
        );
      })}
    </section>
  );
}
