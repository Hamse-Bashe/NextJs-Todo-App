export type Todo = {
  _id: string;
  title: string;
  priority: string;
  completed: boolean;
  createdAt: string;
  updatedAt?: string;
};

export type CreateTodoInput = {
  title: string;
  priority: string;
  createdAt: string;
  updatedAt: string;
  completed?: boolean;
};

export type UpdateTodoInput = {
  title?: string;
  priority?: string;
  completed?: boolean;
};
