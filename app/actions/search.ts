"use server";

import { redirect } from "next/navigation";

export async function searchTodos(formData: FormData) {
  const search = formData.get("search")?.toString() || "";
  const status = formData.get("status")?.toString() || "all";

  const params = new URLSearchParams();

  if (search.trim()) {
    params.set("search", search.trim());
  }

  if (status !== "all") {
    params.set("status", status);
  }

  redirect(`/?${params.toString()}`);
}