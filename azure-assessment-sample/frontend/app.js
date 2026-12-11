const tasksEl = document.querySelector("#tasks");
const countEl = document.querySelector("#task-count");
const messageEl = document.querySelector("#message");
const form = document.querySelector("#task-form");

async function api(path, options = {}) {
  const response = await fetch(path, { headers: { "Content-Type": "application/json", ...(options.headers || {}) }, ...options });
  if (!response.ok) { const body = await response.json().catch(() => ({})); throw new Error(body.detail || `Request failed: ${response.status}`); }
  return response.status === 204 ? null : response.json();
}
function showMessage(text = "") { messageEl.textContent = text; }
function renderTasks(tasks) {
  countEl.textContent = `${tasks.length} total`; tasksEl.replaceChildren();
  if (!tasks.length) { const empty = document.createElement("div"); empty.className = "empty"; empty.textContent = "No tasks yet. Add your first task above."; tasksEl.append(empty); return; }
  for (const task of tasks) {
    const card = document.createElement("article"); card.className = `task ${task.completed ? "done" : ""}`;
    const copy = document.createElement("div"); const title = document.createElement("h3"); title.textContent = task.title;
    const description = document.createElement("p"); description.textContent = task.description || "No description"; copy.append(title, description);
    const actions = document.createElement("div"); actions.className = "actions";
    if (!task.completed) { const complete = document.createElement("button"); complete.textContent = "Complete"; complete.addEventListener("click", async () => { try { await api(`/api/tasks/${task.id}/complete`, {method:"PATCH"}); await loadTasks(); } catch (e) { showMessage(e.message); } }); actions.append(complete); }
    const remove = document.createElement("button"); remove.className = "delete"; remove.textContent = "Delete"; remove.addEventListener("click", async () => { try { await api(`/api/tasks/${task.id}`, {method:"DELETE"}); await loadTasks(); } catch (e) { showMessage(e.message); } });
    actions.append(remove); card.append(copy, actions); tasksEl.append(card);
  }
}
async function loadTasks() { try { renderTasks(await api("/api/tasks")); } catch (e) { showMessage(`Could not load tasks: ${e.message}`); } }
form.addEventListener("submit", async (event) => { event.preventDefault(); const title = document.querySelector("#title").value.trim(); const description = document.querySelector("#description").value.trim(); if (!title) return; try { await api("/api/tasks", {method:"POST", body:JSON.stringify({title, description})}); form.reset(); showMessage("Task created."); await loadTasks(); } catch (e) { showMessage(e.message); } });
async function loadPublicConfig() { try { const config = await api("/api/config"); document.querySelector("#hero-image").src = config.hero_image_url; } catch { showMessage("Could not load image configuration."); } }
loadPublicConfig(); loadTasks();
