import { useEffect, useState } from "react";
import { CalendarHeart, Cat, Cherry, EllipsisVertical, Flower2, Heart, Star } from "lucide-react";
import Locker from "./components/Locker.jsx";
import NotesPanel from "./components/NotesPanel.jsx";
import ProjectPanel from "./components/ProjectPanel.jsx";
import TaskList from "./components/TaskList.jsx";
import { byUrgency, timeSlots, toDay } from "./utils.js";

// State that is also saved in the browser
function useSaved(key, start) {
  const [value, setValue] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) ?? start; } catch { return start; }
  });
  useEffect(() => localStorage.setItem(key, JSON.stringify(value)), [key, value]);
  return [value, setValue];
}

export default function App() {
  const [tasks, setTasks] = useSaved("tasks", []);
  const [projects, setProjects] = useSaved("projects", []);
  const [dayStart, setDayStart] = useSaved("dayStart", "09:00");
  const [person, setPerson] = useState("All");
  const [locker, setLocker] = useSaved("locker", []); // saved brain dumps
  const [page, setPage] = useState("Home");
  const [menuOpen, setMenuOpen] = useState(false);

  const addTasks = (items, projectId) =>
    setTasks((old) => [...old, ...items.map((t) => ({ ...t, projectId, id: crypto.randomUUID(), done: false }))]);
  const change = (id, changes) => setTasks((old) => old.map((t) => (t.id === id ? { ...t, ...changes } : t)));
  const remove = (id) => setTasks((old) => old.filter((t) => t.id !== id));

  // Filter by person ("Me" shows as "Mine")
  const people = [...new Set(tasks.map((t) => t.owner).filter((o) => o && o !== "Me"))];
  const shown = tasks.filter((t) => person === "All" || t.owner === person).sort(byUrgency);

  // Missed tasks are automatically rescheduled into today's time slots
  const today = toDay();
  const open = shown.filter((t) => !t.done);
  const missed = open.filter((t) => t.due && t.due < today);
  const todays = open.filter((t) => t.due === today);
  const slots = timeSlots([...missed, ...todays], dayStart);
  const actions = { onChange: change, onDelete: remove };

  // Urgent = unfinished and due within 7 days (or overdue)
  const urgent = projects
    .filter((p) => new Date(p.deadline) - Date.now() < 7 * 86400000 &&
      tasks.some((t) => t.projectId === p.id && !t.done))
    .sort((x, y) => x.deadline.localeCompare(y.deadline));

  const saveNote = (text, summary) =>
    setLocker((old) => [{ id: crypto.randomUUID(), text, summary, date: toDay() }, ...old]);

  return (
    <main>
      <header>
        <Cat size={40} />
        <div className="brand">
          <h1>Don't Let Me Forget</h1>
          <p>Your little student planner <Heart size={14} /></p>
        </div>
        <button className="icon menu-button" aria-label="Menu" aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}><EllipsisVertical /></button>
        {menuOpen && (
          <nav>
            {["Home", "Projects", "Later", "Done", "Locker"].map((name) => (
              <button key={name} onClick={() => { setPage(name); setMenuOpen(false); }}>{name}</button>
            ))}
          </nav>
        )}
      </header>

      {page !== "Projects" && page !== "Locker" && (
        <div className="row">
          {page === "Home" && <label>Start my day at <input type="time" value={dayStart} onChange={(e) => setDayStart(e.target.value || "09:00")} /></label>}
          <label>Show <select value={person} onChange={(e) => setPerson(e.target.value)}>
            <option value="All">All</option>
            <option value="Me">Mine</option>
            {people.map((p) => <option key={p}>{p}</option>)}
          </select></label>
        </div>
      )}

      {page === "Home" && (
        <>
          <NotesPanel onTasks={addTasks} onSave={saveNote} />
          {missed.length > 0 && <TaskList title="Missed, do these first" icon={Cherry} tasks={missed} slots={slots} urgent {...actions} />}
          <TaskList title="Today" icon={CalendarHeart} tasks={todays} slots={slots} {...actions} />
          <section className="card">
            <h2><Flower2 /> Urgent projects</h2>
            {urgent.length === 0 && <p className="muted">Nothing due in the next 7 days.</p>}
            {urgent.map((p) => <p key={p.id}><strong>{p.name}</strong>, due {new Date(p.deadline).toLocaleString()}</p>)}
          </section>
        </>
      )}
      {page === "Projects" && (
        <ProjectPanel projects={projects} tasks={tasks} onToggle={(t) => change(t.id, { done: !t.done })}
  onDelete={(id) => {
    setProjects((old) => old.filter((p) => p.id !== id)); // remove the project
    setTasks((old) => old.filter((t) => t.projectId !== id)); // and its steps
  }}
  onCreate={(project, steps) => { setProjects((old) => [...old, project]); addTasks(steps, project.id); }} />
  
      )}
      {page === "Later" && <TaskList title="Later or no date" icon={Star} tasks={open.filter((t) => !t.due || t.due > today)} {...actions} />}
      {page === "Done" && <TaskList title="Done" icon={Heart} tasks={shown.filter((t) => t.done)} {...actions} />}
      {page === "Locker" && <Locker notes={locker} onDelete={(id) => setLocker((old) => old.filter((n) => n.id !== id))} />}
    </main>
  );
}
