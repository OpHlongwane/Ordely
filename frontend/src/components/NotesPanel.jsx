import { useState } from "react";
import { NotebookPen, Sparkles } from "lucide-react";
import { extractTasks } from "../api.js";

export default function NotesPanel({ onTasks, onSave }) {
  const [notes, setNotes] = useState("");
  const [summary, setSummary] = useState("");

  async function submit() {
    const result = await extractTasks(notes);
    setSummary(result.summary);
    onTasks(result.tasks);
    onSave(notes, result.summary);
    setNotes("");
  }

  return (
    <section className="card">
      <h2><NotebookPen /> Brain dump</h2>
      <textarea rows="5" value={notes} onChange={(e) => setNotes(e.target.value)}
        placeholder="Paste or dictate your notes, one task per line for now" />
      <button onClick={submit} disabled={!notes.trim()}><Sparkles size={18} /> Sort my notes</button>
      {summary && <p>{summary}</p>}
    </section>
  );
}
