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
  const [warned, setWarned] = useSaved("warned", []); // warnings already dismissed

  // Refreshes the time every 30 seconds so reminders appear on their own
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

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
  // Steps of a project with no submission date count as missed after 24 hours
  const stale = new Set(projects
    .filter((p) => !p.deadline && p.createdAt && now - p.createdAt > 86400000)
    .map((p) => p.id));
  const missed = open.filter((t) => (t.due && t.due < today) || (!t.due && stale.has(t.projectId)));
  const todays = open.filter((t) => t.due === today);
  const slots = timeSlots([...missed, ...todays], dayStart);
  const actions = { onChange: change, onDelete: remove };

  // Unfinished projects: overdue or due within 7 days
  const unfinished = projects.filter((p) => tasks.some((t) => t.projectId === p.id && !t.done));
  const urgent = unfinished
    .filter((p) => p.deadline && new Date(p.deadline) - now < 7 * 86400000)
    .sort((x, y) => x.deadline.localeCompare(y.deadline));
  const lastHour = urgent.filter((p) => {
    const left = new Date(p.deadline) - now;
    return left > 0 && left <= 3600000;
  });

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
            {["Home", "Projects", "Locker", "Completed", "Overdue"].map((name) => (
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

      {/* Pops up once per project; "Got it" stops it coming back */}
      {lastHour.filter((p) => !warned.includes(p.id)).slice(0, 1).map((p) => (
        <div key={p.id} style={{ position: "fixed", inset: 0, zIndex: 5, display: "grid", placeItems: "center", background: "#16181d99", padding: 16 }}>
          <div role="alertdialog" className="card">
            <h2>Almost due!</h2>
            <p>One hour or less to submit <strong>{p.name}</strong>.</p>
            <button autoFocus onClick={() => setWarned((old) => [...old, p.id])}>Got it</button>
          </div>
        </div>
      ))}

      {page === "Home" && (
        <>
          <p><strong>{open.filter((t) => t.priority === "high").length}</strong> priority tasks</p>
          <NotesPanel onTasks={(items) => addTasks(items.map((t) => ({ ...t, priority: "medium" })))} onSave={saveNote} />
          {missed.length > 0 && <TaskList title="Overdue, do these first" icon={Cherry} tasks={missed} slots={slots} urgent {...actions} />}
          <TaskList title="Today" icon={CalendarHeart} tasks={todays} slots={slots} {...actions} />
          <TaskList title="Tasks" icon={Star} tasks={open.filter((t) => !missed.includes(t) && (!t.due || t.due > today))} {...actions} />
          <section className="card">
            <h2><Flower2 /> Urgent projects</h2>
            {urgent.length === 0 && <p className="muted">Nothing due in the next 7 days.</p>}
            {urgent.map((p) => <p key={p.id}><strong>{p.name}</strong>, {new Date(p.deadline) < now ? "OVERDUE since" : "due"} {new Date(p.deadline).toLocaleString()}</p>)}
          </section>
        </>
      )}
      {page === "Projects" && (
        <ProjectPanel projects={projects} tasks={tasks} onDelete={(id) => { setProjects((old) => old.filter((p) => p.id !== id)); setTasks((old) => old.filter((t) => t.projectId !== id)); }} onToggle={(t) => change(t.id, { done: !t.done })}
          onCreate={(project, steps) => { setProjects((old) => [...old, project]); addTasks(steps, project.id); }} />
      )}
      {page === "Completed" && <TaskList title="Completed" icon={Heart} tasks={shown.filter((t) => t.done)} {...actions} />}
      {page === "Overdue" && <TaskList title="Overdue" icon={Cherry} tasks={missed} urgent {...actions} />}
      {page === "Locker" && <Locker notes={locker} onDelete={(id) => setLocker((old) => old.filter((n) => n.id !== id))} />}
    </main>
  );
}
