"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { bulkDelete, bulkComplete } from "../actions/bulk";
import { toggleTodo } from "../actions/toggle";
import { deleteTodo } from "../actions/delete";
import { Todo } from "../types/todo";

interface Props {
  todos: Todo[];
}

function relativeTime(date: string | Date) {
  const seconds = Math.floor(
    (Date.now() - new Date(date).getTime()) / 1000
  );

  if (!Number.isFinite(seconds)) return "Unknown time";
  if (seconds < 60) return "just now";

  const intervals = [
    { seconds: 31536000, label: "year" },
    { seconds: 2592000, label: "month" },
    { seconds: 604800, label: "week" },
    { seconds: 86400, label: "day" },
    { seconds: 3600, label: "hour" },
    { seconds: 60, label: "minute" },
  ];

  for (const interval of intervals) {
    const count = Math.floor(seconds / interval.seconds);

    if (count >= 1) {
      return `${count} ${interval.label}${count > 1 ? "s" : ""} ago`;
    }
  }

  return "just now";
}

export default function BulkActions({ todos }: Props) {
  const [selected, setSelected] = useState<string[]>([]);
  const [isPending, startTransition] = useTransition();

  const allSelected =
    todos.length > 0 &&
    todos.every((todo) => selected.includes(todo._id));

  function toggleSelection(id: string) {
    setSelected((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  }

  function selectAll() {
    setSelected(
      allSelected ? [] : todos.map((todo) => todo._id)
    );
  }

  function handleDelete() {
    if (!selected.length) return;

    const confirmed = window.confirm(
      `Delete ${selected.length} selected todos?`
    );

    if (!confirmed) return;

    const ids = [...selected];

    startTransition(async () => {
      await bulkDelete(ids);
      setSelected([]);
    });
  }

  function handleComplete(completed: boolean) {
    if (!selected.length) return;

    const ids = [...selected];

    startTransition(async () => {
      await bulkComplete(ids, completed);
      setSelected([]);
    });
  }

  return (
    <div>
      {/* BULK CONTROLS */}
      <div className="flex flex-wrap items-center gap-3 mb-5 p-3 bg-gray-100 rounded-lg">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={allSelected}
            onChange={selectAll}
            disabled={todos.length === 0}
          />
          Select All
        </label>

        <span className="text-sm text-gray-600">
          {selected.length} selected
        </span>

        <button
          type="button"
          onClick={() => handleComplete(true)}
          disabled={!selected.length || isPending}
          className="px-3 py-2 text-sm bg-green-600 text-white rounded-full disabled:opacity-40"
        >
          Mark Complete
        </button>

        <button
          type="button"
          onClick={() => handleComplete(false)}
          disabled={!selected.length || isPending}
          className="px-3 py-2 text-sm bg-yellow-600 text-white rounded-full disabled:opacity-40"
        >
          Mark Incomplete
        </button>

        <button
          type="button"
          onClick={handleDelete}
          disabled={!selected.length || isPending}
          className="px-3 py-2 text-sm bg-red-600 text-white rounded-full disabled:opacity-40"
        >
          Delete Selected
        </button>

        {isPending && (
          <span className="text-sm text-gray-500">
            Processing...
          </span>
        )}
      </div>

      {/* TODO LIST */}
      <div className="space-y-3">
        {todos.map((todo) => (
          <div
            key={todo._id}
            className="flex flex-wrap items-center justify-between gap-3 bg-gray-50 border border-gray-200 rounded-lg p-4"
          >
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={selected.includes(todo._id)}
                onChange={() => toggleSelection(todo._id)}
                aria-label={`Select ${todo.title}`}
              />

              <form action={toggleTodo.bind(null, todo._id)}>
                <button
                  type="submit"
                  className="text-2xl"
                  title={
                    todo.completed
                      ? "Mark incomplete"
                      : "Mark complete"
                  }
                >
                  {todo.completed ? "✅" : "⬜"}
                </button>
              </form>

              <div>
                <span
                  className={`text-lg capitalize ${
                    todo.completed
                      ? "line-through text-gray-500"
                      : "text-gray-800"
                  }`}
                >
                  {todo.title}
                </span>

                <div className="flex flex-wrap gap-3 mt-1 text-xs text-gray-500">
                  <span>
                    Created {relativeTime(todo.createdAt)}
                  </span>

                  {todo.updatedAt &&
                    new Date(todo.updatedAt).getTime() >
                      new Date(todo.createdAt).getTime() + 1000 && (
                      <span>
                        Updated {relativeTime(todo.updatedAt)}
                      </span>
                    )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="py-1 px-2 text-sm rounded-full bg-gray-200 capitalize">
                {todo.priority}
              </span>

              <Link
                href={`/edit/${todo._id}`}
                className="p-2 text-blue-600 hover:bg-blue-100 rounded-md"
                title="Edit todo"
              >
                ✏️
              </Link>

              <form action={deleteTodo.bind(null, todo._id)}>
                <button
                  type="submit"
                  className="p-2 text-red-600 hover:bg-red-100 rounded-md"
                  title="Delete todo"
                >
                  🗑️
                </button>
              </form>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}