// Sends data to the C# API and returns its reply
async function post(url, data) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    alert("Something went wrong. Check that the back end is running, then try again.");
    throw new Error(`Request failed: ${response.status}`);
  }
  return response.json();
}

export const extractTasks = (notes) => post("/api/extract", { notes });
export const breakDownProject = (name, deadline, details, pdf) =>
  post("/api/breakdown", { name, deadline, details, pdf });
