const API_BASE = "http://localhost:8000";

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (res.status === 204) return null;

  const data = await res.json();

  if (!res.ok) {
    const message =
      data.detail ||
      (data.detail && Array.isArray(data.detail)
        ? data.detail.map((d) => d.msg).join(", ")
        : "Request failed");
    throw new Error(typeof message === "string" ? message : JSON.stringify(message));
  }

  return data;
}

export function fetchTasks(priority = null, sort = null) {
  const params = new URLSearchParams();
  if (priority) params.set("priority", priority);
  if (sort) params.set("sort", sort);
  const qs = params.toString();
  return request(`/tasks${qs ? `?${qs}` : ""}`);
}

export function createTask(title, priority = "medium") {
  return request("/tasks", {
    method: "POST",
    body: JSON.stringify({ title, priority }),
  });
}

export function updateTask(id, updates) {
  return request(`/tasks/${id}`, {
    method: "PATCH",
    body: JSON.stringify(updates),
  });
}

export function deleteTask(id) {
  return request(`/tasks/${id}`, {
    method: "DELETE",
  });
}
