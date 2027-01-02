import { useState } from "react";
import { Bell, Flower2, Sparkles, Trash2 } from "lucide-react";
import { breakDownProject } from "../api.js";
import { downloadReminder, toDay } from "../utils.js";

// Turns the chosen PDF into text (base64) so it can be sent to the back end
const readPdf = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

export default function ProjectPanel({ projects, tasks, onCreate, onToggle, onDelete }) {
  const [name, setName] = useState("");
  const [deadline, setDeadline] = useState("");
  const [priority, setPriority] = useState("medium");

  const [details, setDetails] = useState("");
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false); // stops repeat clicks

  async function submit() {
    if (projects.some((p) => p.name === name && p.deadline === deadline)) return alert("You already added this project.");
    if (file && file.size > 4_000_000) return alert("Choose a PDF under 4 MB.");
    setBusy(true);
    try {
    const pdf = file ? await readPdf(file) : null;
    const { steps } = await breakDownProject(name, deadline, details, pdf);
    // Spread the steps evenly between today and the deadline
    const now = Date.now();
    const gap = Math.max(new Date(deadline) - now, 0) / steps.length;
    onCreate(
      { id: crypto.randomUUID(), name, deadline, createdAt: Date.now() },
      steps.map((s, i) => ({ ...s, owner: "Me", priority, due: deadline ? toDay(new Date(now + gap * i)) : null }))
    );
    setName("");
    setDeadline("");
    setDetails("");
    setFile(null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
    <section className="card">
      <h2><Flower2 /> Projects</h2>
      <div className="row">
        <input placeholder="Project or module name" value={name} onChange={(e) => setName(e.target.value)} />
        <label>Submission date (optional) <input type="datetime-local" value={deadline} onChange={(e) => setDeadline(e.target.value)} /></label>
        <select aria-label="Priority" value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </div>
      <textarea rows="3" placeholder="Your role or extra details (optional)" value={details}
        onChange={(e) => setDetails(e.target.value)} />
      <label>Assignment PDF (optional) <input key={projects.length} type="file" accept="application/pdf"
        onChange={(e) => setFile(e.target.files[0] || null)} /></label>
      <br />
      <button onClick={submit} disabled={busy || !name.trim()}>
        <Sparkles size={18} /> {busy ? "Working on it..." : "Break it down"}
      </button>

    </section>

    {/* Your projects sit in their own card, below the form */}
    {projects.length > 0 && (
    <section className="card">
      <h2><Flower2 /> My projects</h2>
      {projects.map((p) => {
        const steps = tasks.filter((t) => t.projectId === p.id);
        const done = steps.filter((t) => t.done).length;
        return (
          <div key={p.id} className="project">
            <strong>{p.name}</strong>
            <span>{done}/{steps.length} done, {p.deadline ? `due ${new Date(p.deadline).toLocaleString()}` : "no submission date"}
              {p.deadline && new Date(p.deadline) < Date.now() && done < steps.length && <strong> (overdue)</strong>}</span>
            <progress value={done} max={steps.length || 1} />
            {steps.map((t) => (
              <label key={t.id}><input type="checkbox" checked={t.done} onChange={() => onToggle(t)} /> {t.title}</label>
            ))}
            {p.deadline && <button onClick={() => downloadReminder(p.name, p.deadline)}><Bell size={16} /> Remind me</button>}
            <button onClick={() => window.confirm(`Delete "${p.name}" and its steps?`) && onDelete(p.id)}>
              <Trash2 size={16} /> Delete project
            </button>
          </div>
        );
      })}
    </section>
    )}
    </>
  );
}
