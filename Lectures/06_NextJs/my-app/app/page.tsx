import { Suspense } from "react";
import { TodoDashboard, type Todo } from "./components/TodoDashboard";
import { prisma } from "@/lib/db";

export default function Home() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto min-h-screen w-full max-w-3xl px-5 pt-20 text-sm text-zinc-500 sm:px-8">
          Loading your workspace…
        </main>
      }
    >
      <TodoDashboardData />
    </Suspense>
  );
}

async function TodoDashboardData() {
  let todos: Todo[] = [];
  let loadError: string | null = null;

  try {
    const records = await prisma.todo.findMany({
      orderBy: { createdAt: "desc" },
    });

    todos = records.map((todo) => ({
      ...todo,
      createdAt: todo.createdAt.toISOString(),
      updatedAt: todo.updatedAt.toISOString(),
    }));
  } catch (error) {
    console.error("Failed to load todos for the dashboard", error);
    loadError = "Your tasks could not be loaded. Try refreshing in a moment.";
  }

  return <TodoDashboard initialTodos={todos} initialError={loadError} />;
}
