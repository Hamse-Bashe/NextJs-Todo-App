'use server'

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createTodo } from "../lib/todo";

type FormState = {
  error: string;
}


export async function createTodoAction(prevState: FormState ,formData: FormData): Promise<FormState> {
  const title = formData.get('title') as string;
  const priority = formData.get('priority') as string;

  if (!title || title.trim().length === 0) {
    console.error('Title is required');
    return { error: "Title is required"};
  }

  if (title.length > 200) {
    console.error('Title must be less than 200 characters');
    return {error: 'Title must be less than 200 characters'};
  }

  const todoId = await createTodo({title: title.trim(),priority: priority, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString()});

  if (!todoId) {
    console.error('Failed to create todo');
    return {error: 'Failed to create todo'};
  }

  revalidatePath('/');
  redirect('/');
}
