// import { ObjectId } from "mongodb";
// import { CreateTodoInput, Todo, UpdateTodoInput } from "../types/todo";
// import { getTodoCollection } from "./db";


// export async function fetchTodos(): Promise<Todo[]> {

//     try{

//     const collection = await getTodoCollection();

//     // const todos = await collection.find().sort({ createdAt: -1 }).toArray();
//     const todos = await collection
//   .aggregate([
//     {
//       $addFields: {
//         priorityWeight: {
//           $switch: {
//             branches: [
//               { case: { $eq: ["$priority", "low"] }, then: 1 },
//               { case: { $eq: ["$priority", "medium"] }, then: 2 },
//               { case: { $eq: ["$priority", "high"] }, then: 3 },
//             ],
//             default: 4,
//           },
//         },
//       },
//     },
//     {
//       $sort: {
//         priorityWeight: 1, // 1 for Low -> High (use -1 for High -> Low)
//         createdAt: -1,     // Keeps newest items first within the same priority
//       },
//     },
//     {
//       $project: {
//         priorityWeight: 0, // Removes the temporary field from the returned objects
//       },
//     },
//   ])
//   .toArray();


//     return todos.map(todo => ({
//         _id: todo._id.toString(),
//         title: todo.title,
//         completed: todo.completed,
//         priority: todo.priority,
//         createdAt: todo.createdAt || new Date().toISOString(),
//         updatedAt: todo.updatedAt || new Date().toISOString()
//     })); 

//     }catch(error){
//         console.error('Error fetching todos:', error);
//         return [];
//     }
// }


// export async function fetchTodoById(id : string) : Promise<Todo | null>{

//     try{

//         const collection = await getTodoCollection();

//         const todo = await collection.findOne({_id : new ObjectId(id)});

//         if(!todo){
//             return null;
//         }

//         return {
//             _id: todo._id.toString(),
//             title: todo.title,
//             completed: todo.completed,
//             priority: todo.priority,
//             createdAt: todo.createdAt || new Date().toISOString(),
//             updatedAt: todo.updatedAt || new Date().toISOString()
//         }

//     }catch(error){
//         console.error('Error fetching todo by id:', error);
//         return null;
//     }
// }


// export async function createTodo(todo : CreateTodoInput) : Promise<string  | null>{

//     try{
//         const collection = await getTodoCollection();

//         const result = await collection.insertOne(todo);

//         return result.insertedId.toString();
//     }catch(error){
//         console.error('Error creating todo:', error);
//         return null
//     }
// }

// export async function updateTodo(id : string, todo : UpdateTodoInput) : Promise<boolean>{
//     try{
//         // /{ title : "hamuda updated", completed : false} {title: "hamuda updated"} {completed : false}
//         const collection = await getTodoCollection();

//         const result = await collection.updateOne({_id : new ObjectId(id)}, {$set : todo});

//         return result.modifiedCount > 0;
//     }catch(error){
//         console.error('Error updating todo:', error);
//         return false;
//     }
// }


// export async function deleteTodo(id : string) : Promise<boolean>{
//     try{
//         const collection = await getTodoCollection();

//         const result = await collection.deleteOne({_id : new ObjectId(id)});

//         return result.deletedCount > 0;
//     }catch(error){
//         console.error('Error deleting todo:', error);
//         return false;
//     }

// }

// new todo.ts
import { ObjectId } from "mongodb";
import { CreateTodoInput, Todo, UpdateTodoInput } from "../types/todo";
import { getTodoCollection } from "./db";

interface TodoFilters {
  search?: string;
  status?: "all" | "completed" | "incomplete";
}

// Escape special regex characters so search works as literal text.
function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// FETCH TODOS WITH SEARCH AND FILTER
export async function fetchTodos(
  filters: TodoFilters = {}
): Promise<Todo[]> {
  try {
    const collection = await getTodoCollection();

    const query: Record<string, any> = {};

    // Search by title using MongoDB $regex
    if (filters.search?.trim()) {
      query.title = {
        $regex: escapeRegex(filters.search.trim()),
        $options: "i",
      };
    }

    // Filter by completion status
    if (filters.status === "completed") {
      query.completed = true;
    } else if (filters.status === "incomplete") {
      query.completed = false;
    }

    const todos = await collection
      .find(query)
      .sort({ createdAt: -1 })
      .toArray();

    return todos.map((todo) => ({
      _id: todo._id.toString(),
      title: todo.title,
      completed: todo.completed,
      priority: todo.priority,
      createdAt: todo.createdAt?.toISOString?.() ?? todo.createdAt,
      updatedAt: todo.updatedAt?.toISOString?.() ?? todo.updatedAt,
    })) as Todo[];
  } catch (error) {
    console.error("Error fetching todos:", error);
    return [];
  }
}

// FETCH SINGLE TODO
export async function fetchTodoById(
  id: string
): Promise<Todo | null> {
  try {
    if (!ObjectId.isValid(id)) return null;

    const collection = await getTodoCollection();
    const todo = await collection.findOne({ _id: new ObjectId(id) });

    if (!todo) return null;

    return {
      _id: todo._id.toString(),
      title: todo.title,
      completed: todo.completed,
      priority: todo.priority,
      createdAt: todo.createdAt?.toISOString?.() ?? todo.createdAt,
      updatedAt: todo.updatedAt?.toISOString?.() ?? todo.updatedAt,
    } as Todo;
  } catch (error) {
    console.error("Error fetching todo:", error);
    return null;
  }
}

// CREATE TODO
export async function createTodo(
  todo: CreateTodoInput
): Promise<string | null> {
  try {
    const collection = await getTodoCollection();

    const now = new Date();

    const result = await collection.insertOne({
      ...todo,
      createdAt: now,
      updatedAt: now,
    });

    return result.insertedId.toString();
  } catch (error) {
    console.error("Error creating todo:", error);
    return null;
  }
}

// UPDATE TODO
export async function updateTodo(
  id: string,
  todo: UpdateTodoInput
): Promise<boolean> {
  try {
    if (!ObjectId.isValid(id)) return false;

    const collection = await getTodoCollection();

    const result = await collection.updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          ...todo,
          updatedAt: new Date(),
        },
      }
    );

    return result.matchedCount > 0;
  } catch (error) {
    console.error("Error updating todo:", error);
    return false;
  }
}

// DELETE SINGLE TODO
export async function deleteTodo(id: string): Promise<boolean> {
  try {
    if (!ObjectId.isValid(id)) return false;

    const collection = await getTodoCollection();

    const result = await collection.deleteOne({
      _id: new ObjectId(id),
    });

    return result.deletedCount > 0;
  } catch (error) {
    console.error("Error deleting todo:", error);
    return false;
  }
}

// BULK DELETE
export async function bulkDeleteTodos(ids: string[]): Promise<boolean> {
  try {
    const validIds = ids
      .filter((id) => ObjectId.isValid(id))
      .map((id) => new ObjectId(id));

    if (validIds.length === 0) return false;

    const collection = await getTodoCollection();

    const result = await collection.deleteMany({
      _id: { $in: validIds },
    });

    return result.deletedCount > 0;
  } catch (error) {
    console.error("Error bulk deleting:", error);
    return false;
  }
}

// BULK COMPLETE / INCOMPLETE
export async function bulkUpdateTodos(
  ids: string[],
  completed: boolean
): Promise<boolean> {
  try {
    const validIds = ids
      .filter((id) => ObjectId.isValid(id))
      .map((id) => new ObjectId(id));

    if (validIds.length === 0) return false;

    const collection = await getTodoCollection();

    const result = await collection.updateMany(
      { _id: { $in: validIds } },
      {
        $set: {
          completed,
          updatedAt: new Date(),
        },
      }
    );

    return result.matchedCount > 0;
  } catch (error) {
    console.error("Error bulk updating:", error);
    return false;
  }
}