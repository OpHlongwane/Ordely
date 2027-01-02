import { useState } from "react";
import { NotebookPen, Sparkles } from "lucide-react";
import { extractTasks } from "../api.js";

export default function NotesPanel({ onTasks, onSave }) {
  const [notes, setNotes] = useState("");
  const [summary, setSummary] = useState("");
  const [found, setFound] = useState([]); // action items from the last sort

  const [busy, setBusy] = useState(false); // stops repeat clicks

  async function submit() {
    setBusy(true);
    try {
    const result = await extractTasks(notes);
    setSummary(result.summary);
    setFound(result.tasks);
    onTasks(result.tasks);
    onSave(notes, result.summary);
    setNotes("");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card">
      <h2><NotebookPen /> Brain dump</h2>
      <textarea rows="5" value={notes} onChange={(e) => setNotes(e.target.value)}
        placeholder="Paste or dictate your notes, one task per line for now" />
      <button onClick={submit} disabled={busy || !notes.trim()}><Sparkles size={18} /> {busy ? "Sorting..." : "Sort my notes"}</button>
      {summary && <p>{summary}</p>}
      {found.map((t, i) => (
        <p key={i}>{t.title}: {t.owner || "no owner"}, {t.due || "no date"}</p>
      ))}
    </section>
  );
}
