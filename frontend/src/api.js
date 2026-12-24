// FAKE AI: replace these two functions with fetch() calls to your C# API.

export async function extractTasks(notes) {
  const lines = notes.split("\n").map((l) => l.trim()).filter(Boolean);
  return {
    summary: `Found ${lines.length} point(s). This is a sample, not AI yet.`,
    tasks: lines.map((title) => ({ title, owner: null, due: null, hours: 1, priority: "medium" })),
  };
}

export async function breakDownProject(name) {
  return {
    steps: ["Research", "First draft", "Check and submit"].map((s) => ({ title: `${s}: ${name}`, hours: 2 })),
  };
}
