"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

export type Todo = {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
};

type TodoDashboardProps = {
  initialTodos: Todo[];
  initialError: string | null;
};

type ApiResponse<T> = {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
};

type Filter = "all" | "open" | "completed";

const filters: { label: string; value: Filter }[] = [
  { label: "All tasks", value: "all" },
  { label: "Open", value: "open" },
  { label: "Completed", value: "completed" },
];

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

export function TodoDashboard({
  initialTodos,
  initialError,
}: TodoDashboardProps) {
  const [todos, setTodos] = useState(initialTodos);
  const [activeFilter, setActiveFilter] = useState<Filter>("all");
  const [title, setTitle] = useState("");
  const [error, setError] = useState(initialError);
  const [isAdding, setIsAdding] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [apiStatus, setApiStatus] = useState<"checking" | "online" | "offline">(
    "checking",
  );
  const [selectedTodo, setSelectedTodo] = useState<Todo | null>(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [deletingTodoId, setDeletingTodoId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/hello", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error("API health check failed");
        }
        setApiStatus("online");
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setApiStatus("offline");
        }
      });

    return () => controller.abort();
  }, []);

  const visibleTodos = useMemo(
    () =>
      todos.filter((todo) => {
        if (activeFilter === "open") return !todo.completed;
        if (activeFilter === "completed") return todo.completed;
        return true;
      }),
    [activeFilter, todos],
  );

  const completedCount = todos.filter((todo) => todo.completed).length;
  const openCount = todos.length - completedCount;

  async function addTodo(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle || isAdding) return;

    setIsAdding(true);
    setError(null);

    try {
      const response = await fetch("/api/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: trimmedTitle }),
      });
      const result = (await response.json()) as ApiResponse<Todo>;

      if (!response.ok || !result.success || !result.data) {
        throw new Error(
          result.error ?? result.message ?? "This task could not be added.",
        );
      }

      setTodos((currentTodos) => [result.data!, ...currentTodos]);
      setTitle("");
      setActiveFilter("all");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "This task could not be added.",
      );
    } finally {
      setIsAdding(false);
    }
  }

  async function refreshTodos() {
    setIsRefreshing(true);
    setError(null);

    try {
      const response = await fetch("/api/todos", { cache: "no-store" });
      const result = (await response.json()) as ApiResponse<Todo[]>;

      if (!response.ok || !result.success || !Array.isArray(result.data)) {
        throw new Error(
          result.error ?? result.message ?? "Tasks could not be refreshed.",
        );
      }

      setTodos(result.data);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Tasks could not be refreshed.",
      );
    } finally {
      setIsRefreshing(false);
    }
  }

  async function showDetails(todo: Todo) {
    if (selectedTodo?.id === todo.id) {
      setSelectedTodo(null);
      return;
    }

    setIsLoadingDetails(true);
    setSelectedTodo(null);
    setError(null);

    try {
      const response = await fetch(`/api/todos/${encodeURIComponent(todo.id)}`);
      const result = (await response.json()) as ApiResponse<Todo>;

      if (!response.ok || !result.success || !result.data) {
        throw new Error(
          result.error ?? result.message ?? "Task details could not be loaded.",
        );
      }

      setSelectedTodo(result.data);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Task details could not be loaded.",
      );
    } finally {
      setIsLoadingDetails(false);
    }
  }

  async function deleteTodo(todo: Todo) {
    if (
      deletingTodoId ||
      !window.confirm(`Delete "${todo.title}"? This action cannot be undone.`)
    ) {
      return;
    }

    setDeletingTodoId(todo.id);
    setError(null);

    try {
      const response = await fetch(`/api/todos/${encodeURIComponent(todo.id)}`, {
        method: "DELETE",
      });
      const result = (await response.json()) as ApiResponse<never>;

      if (!response.ok || !result.success) {
        throw new Error(
          result.error ?? result.message ?? "This task could not be deleted.",
        );
      }

      setTodos((currentTodos) =>
        currentTodos.filter((currentTodo) => currentTodo.id !== todo.id),
      );
      setSelectedTodo((currentTodo) =>
        currentTodo?.id === todo.id ? null : currentTodo,
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "This task could not be deleted.",
      );
    } finally {
      setDeletingTodoId(null);
    }
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl px-5 pb-16 pt-6 sm:px-8 lg:px-10">
      <header className="flex items-center justify-between border-b border-zinc-800/80 pb-5">
        <Link href="/" className="flex items-center gap-3" aria-label="Taskflow home">
          <span className="flex size-9 items-center justify-center rounded-xl bg-orange-500 text-zinc-950 shadow-lg shadow-orange-950/30">
            <svg viewBox="0 0 24 24" fill="none" className="size-5" aria-hidden="true">
              <path
                d="m5 12.5 4.5 4L19 7"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className="text-sm font-semibold tracking-wide text-zinc-100">
            taskflow<span className="text-orange-400">.</span>
          </span>
        </Link>

        <div className="flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/80 px-3 py-1.5 text-xs text-zinc-400">
          <span
            className={`size-1.5 rounded-full ${
              apiStatus === "online"
                ? "bg-emerald-400"
                : apiStatus === "offline"
                  ? "bg-red-400"
                  : "animate-pulse bg-zinc-500"
            }`}
          />
          API {apiStatus}
        </div>
      </header>

      <section className="mx-auto mt-14 max-w-3xl sm:mt-20">
        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.24em] text-orange-400">
          Your personal workspace
        </p>
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-4xl font-semibold tracking-tight text-zinc-50 sm:text-5xl">
              Make room for
              <br />
              <span className="text-zinc-500">what matters.</span>
            </h1>
            <p className="mt-4 max-w-md text-sm leading-6 text-zinc-400">
              A quieter place to collect your thoughts and keep your next steps
              in focus.
            </p>
          </div>

          <div className="flex gap-6 border-l border-zinc-800 pl-5 text-sm">
            <div>
              <p className="text-2xl font-semibold tabular-nums text-zinc-100">
                {openCount}
              </p>
              <p className="mt-1 text-xs text-zinc-500">open</p>
            </div>
            <div>
              <p className="text-2xl font-semibold tabular-nums text-zinc-100">
                {completedCount}
              </p>
              <p className="mt-1 text-xs text-zinc-500">completed</p>
            </div>
          </div>
        </div>

        <div className="task-surface mt-10 overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/70 shadow-2xl shadow-black/20">
          <form
            onSubmit={addTodo}
            className="flex flex-col gap-3 border-b border-zinc-800 p-4 sm:flex-row sm:p-5"
          >
            <label htmlFor="new-task" className="sr-only">
              Add a task
            </label>
            <input
              id="new-task"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="What needs your attention?"
              maxLength={200}
              className="min-w-0 flex-1 rounded-xl border border-zinc-800 bg-zinc-950/70 px-4 py-3 text-sm text-zinc-100 outline-none transition placeholder:text-zinc-600 focus:border-orange-500/60 focus:ring-2 focus:ring-orange-500/10"
            />
            <button
              type="submit"
              disabled={!title.trim() || isAdding}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isAdding ? (
                <span className="size-4 animate-spin rounded-full border-2 border-zinc-950/30 border-t-zinc-950" />
              ) : (
                <span className="text-lg leading-none">+</span>
              )}
              Add task
            </button>
          </form>

          <div className="flex flex-col justify-between gap-3 border-b border-zinc-800 px-4 py-3 sm:flex-row sm:items-center sm:px-5">
            <div className="flex gap-1">
              {filters.map((filter) => (
                <button
                  key={filter.value}
                  type="button"
                  onClick={() => setActiveFilter(filter.value)}
                  aria-pressed={activeFilter === filter.value}
                  className={`rounded-lg px-3 py-2 text-xs font-medium transition ${
                    activeFilter === filter.value
                      ? "bg-zinc-800 text-zinc-100"
                      : "text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={refreshTodos}
              disabled={isRefreshing}
              className="inline-flex items-center justify-center gap-2 self-start rounded-lg px-3 py-2 text-xs text-zinc-500 transition hover:bg-zinc-800/70 hover:text-zinc-200 disabled:opacity-50 sm:self-auto"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className={`size-3.5 ${isRefreshing ? "animate-spin" : ""}`}
                aria-hidden="true"
              >
                <path
                  d="M20 7v5h-5M4 17v-5h5m-4-1a7 7 0 0 1 12-4l3 3M4 14l3 3a7 7 0 0 0 12-4"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Refresh
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="mx-4 mt-4 rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-300 sm:mx-5"
            >
              {error}
            </div>
          )}

          {isLoadingDetails && (
            <p className="px-5 py-3 text-xs text-zinc-500" role="status">
              Loading task details…
            </p>
          )}

          {selectedTodo && (
            <aside className="mx-4 mt-4 rounded-xl border border-orange-500/20 bg-orange-500/5 p-4 sm:mx-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-orange-300">
                    Task details
                  </p>
                  <p className="mt-2 text-sm font-medium text-zinc-100">
                    {selectedTodo.title}
                  </p>
                  <p className="mt-2 text-xs text-zinc-500">
                    Created {formatDate(selectedTodo.createdAt)} · Updated{" "}
                    {formatDate(selectedTodo.updatedAt)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedTodo(null)}
                  aria-label="Close task details"
                  className="rounded-md p-1 text-zinc-500 transition hover:bg-zinc-800 hover:text-zinc-200"
                >
                  <span aria-hidden="true">×</span>
                </button>
              </div>
            </aside>
          )}

          <ul className="divide-y divide-zinc-800/80">
            {visibleTodos.map((todo) => (
              <li
                key={todo.id}
                className="flex items-center justify-between gap-4 px-4 py-4 transition hover:bg-zinc-800/20 sm:px-5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={`flex size-5 shrink-0 items-center justify-center rounded-full border ${
                      todo.completed
                        ? "border-orange-500 bg-orange-500 text-zinc-950"
                        : "border-zinc-700"
                    }`}
                    aria-label={todo.completed ? "Completed" : "Open"}
                  >
                    {todo.completed && (
                      <svg
                        viewBox="0 0 16 16"
                        fill="none"
                        className="size-3"
                        aria-hidden="true"
                      >
                        <path
                          d="m3.5 8 3 3 6-6"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </span>
                  <div className="min-w-0">
                    <p
                      className={`truncate text-sm ${
                        todo.completed
                          ? "text-zinc-500 line-through"
                          : "text-zinc-200"
                      }`}
                    >
                      {todo.title}
                    </p>
                    <p className="mt-1 text-xs text-zinc-600">
                      Added {formatDate(todo.createdAt)}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => showDetails(todo)}
                    aria-expanded={selectedTodo?.id === todo.id}
                    className="rounded-lg px-3 py-2 text-xs font-medium text-zinc-500 transition hover:bg-zinc-800 hover:text-orange-300"
                  >
                    Details
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteTodo(todo)}
                    disabled={Boolean(deletingTodoId)}
                    className="rounded-lg px-3 py-2 text-xs font-medium text-zinc-500 transition hover:bg-red-500/10 hover:text-red-300 disabled:cursor-wait disabled:opacity-50"
                  >
                    {deletingTodoId === todo.id ? "Deleting…" : "Delete"}
                  </button>
                </div>
              </li>
            ))}
          </ul>

          {visibleTodos.length === 0 && (
            <div className="px-6 py-14 text-center">
              <span className="mx-auto flex size-11 items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-950 text-orange-400">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="size-5"
                  aria-hidden="true"
                >
                  <path
                    d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <p className="mt-4 text-sm font-medium text-zinc-300">
                {todos.length === 0
                  ? "Your list is clear."
                  : "Nothing in this view."}
              </p>
              <p className="mt-1 text-xs text-zinc-600">
                {todos.length === 0
                  ? "Add a task above to get started."
                  : "Choose another filter to see more tasks."}
              </p>
            </div>
          )}

          <footer className="flex items-center justify-between border-t border-zinc-800 px-4 py-3 text-xs text-zinc-600 sm:px-5">
            <span>
              {todos.length} {todos.length === 1 ? "task" : "tasks"} total
            </span>
            <span>One step at a time.</span>
          </footer>
        </div>
      </section>
    </main>
  );
}
