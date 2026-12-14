// import Image from "next/image";
// import Link from "next/link";
// import { fetchTodos } from "./lib/todo";
// import { deleteTodo } from "./actions/delete";
// import { toggleTodo } from "./actions/toggle";
// import Search from "./ui/search";

// export default async function Home() {
//   const todos = await fetchTodos();
//   const time = new Date().toDateString();


  

//   return (
//     <main className="max-w-4xl ml-96 mt-10 p-6">
//       <div className="bg-white rounded-lg shadow-md p-6">
//         <h1 className="text-3xl font-bold text-gray-800 mb-2">📝 Todo App</h1>
//         <p className="text-sm text-gray-500 mb-4">Last updated: {time}</p>

//         <div className="mb-6">
//           <Link
//             href="/new"
//             className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
//           >
//             + Add New Todo
//           </Link>
//         </div>

//         <div className="mb-6">
//           <Search placeholder="Search todo..."/>
//         </div>

//         {todos.length === 0 ? (
//           <div className="text-center py-8">
//             <p className="text-gray-500 text-lg">No todos yet!</p>
//             <p className="text-gray-400 text-sm mt-2">
//               Create your first todo to get started.
//             </p>
//           </div>
//         ) : (
//           <div className="space-y-3">
//             {todos.map((todo) => (
//               <div
//                 key={todo._id}
//                 className="flex items-center justify-between bg-gray-50 border border-gray-200 rounded-lg p-4"
//               >
//                 <div className="flex items-center space-x-3">
//                   <form action={toggleTodo.bind(null, todo._id)}>
//                     <button
//                       type="submit"
//                       className="text-2xl hover:scale-110 transition-transform"
//                       title={
//                         todo.completed
//                           ? "Mark as incomplete"
//                           : "Mark as complete"
//                       }
//                     >
//                       {todo.completed ? "✅" : "⬜"}
//                     </button>
//                   </form>

//                   <span
//                     className={`flex-1 text-lg capitalize ${todo.completed ? "line-through text-gray-500" : "text-gray-800"}`}
//                   >
//                     {todo.title}
                    
//                   </span>
                  
//                 </div>

//                 <div>
//                   <span className="py-1 px-2 text-sm rounded-full bg-gray-200 capitalize">{todo.priority}</span>
//                 </div>
               

//                 <div className="flex items-center space-x-2">
//                   <Link
//                     href={`/edit/${todo._id}`}
//                     className="p-2 text-blue-600 hover:bg-blue-100 rounded-md transition-colors"
//                     title="Edit todo"
//                   >
//                     ✏️
//                   </Link>

//                   <form action={deleteTodo.bind(null, todo._id)}>
//                     <button
//                       type="submit"
//                       className="p-2 text-red-600 hover:bg-red-100 rounded-md transition-colors"
//                       title="Delete todo"
//                     >
//                       🗑️
//                     </button>
//                   </form>
//                 </div>
//               </div>
//             ))}
//           </div>
//         )}
//       </div>
//     </main>
//   );
// }

// new page.tsx
import Link from "next/link";
import { fetchTodos } from "./lib/todo";
import BulkActions from "./ui/bulk-actions";
import { searchTodos } from "./actions/search";

interface HomeProps {
  searchParams: Promise<{
    search?: string;
    status?: string;
  }>;
}


export default async function Home({ searchParams }: HomeProps) {
  const params = await searchParams;

  const search = params.search || "";
  const status =
    params.status === "completed" ||
    params.status === "incomplete"
      ? params.status
      : "all";

  const todos = await fetchTodos({ search, status });

  return (
    <main className="max-w-4xl ml-96 mt-10 p-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          📝 Todo App
        </h1>

        <div className="mb-6">
          <Link
            href="/new"
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            + Add New Todo
          </Link>
        </div>

        {/* SEARCH AND FILTER */}
        <form
          action={searchTodos}
          className="flex flex-wrap gap-3 mb-6"
        >
          <input
            type="text"
            name="search"
            defaultValue={search}
            placeholder="Search todo..."
            className="flex-1 min-w-40 border border-gray-300 rounded-md px-4 py-2"
          />

          <select
            name="status"
            defaultValue={status}
            className="border border-gray-300 rounded-md px-3 py-2"
          >
            <option value="all">All Todos</option>
            <option value="completed">Completed</option>
            <option value="incomplete">Incomplete</option>
          </select>

          <button
            type="submit"
            className="px-5 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Search
          </button>
        </form>

        {/* TODO RESULTS */}
        {todos.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500 text-lg">
              No todos found!
            </p>
            <p className="text-gray-400 text-sm mt-2">
              Try another search or filter.
            </p>
          </div>
        ) : (
          <BulkActions todos={todos} />
        )}
      </div>
    </main>
  );
}

