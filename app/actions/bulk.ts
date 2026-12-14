"use server";

import { revalidatePath } from "next/cache";
import {
  bulkDeleteTodos as deleteMany,
  bulkUpdateTodos as updateMany,
} from "../lib/todo";

export async function bulkDelete(ids: string[]) {
  if (!Array.isArray(ids) || ids.length === 0) return;

  await deleteMany(ids);
  revalidatePath("/");
}

export async function bulkComplete(
  ids: string[],
  completed: boolean
) {
  if (!Array.isArray(ids) || ids.length === 0) return;

  await updateMany(ids, completed);
  revalidatePath("/");
}