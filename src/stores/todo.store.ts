import { defineStore } from "pinia";
import { ref, computed } from "vue";
import { apolloClient } from "../apollo/client";
import { GET_TODOS, ADD_TODO, TOGGLE_TODO, DELETE_TODO } from "../graphql/todos";

export interface Todo {
  id: string;
  title: string;
  is_done: boolean;
  created_at: string;
}

export type FilterType = "all" | "active" | "done";

export const useTodoStore = defineStore("todo", () => {
  const todos = ref<Todo[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);
  const filter = ref<FilterType>("all");

  // Computed properties for filtering
  const activeTodos = computed(() => todos.value.filter((t) => !t.is_done));

  const doneTodos = computed(() => todos.value.filter((t) => t.is_done));

  const filteredTodos = computed(() => {
    switch (filter.value) {
      case "active":
        return activeTodos.value;
      case "done":
        return doneTodos.value;
      default:
        return todos.value;
    }
  });

  async function fetchTodos() {
    loading.value = true;

    try {
      const { data } = await apolloClient.query({
        query: GET_TODOS,
        fetchPolicy: "network-only",
      });

      todos.value = data.todos;
    } catch (err: any) {
      error.value = err.message;
    } finally {
      loading.value = false;
    }
  }

  async function addTodo(title: string) {
    // Optimistic update - add todo immediately
    const newTodo: Todo = {
      id: `temp-${Date.now()}`,
      title,
      is_done: false,
      created_at: new Date().toISOString(),
    };
    todos.value.unshift(newTodo);

    try {
      const { data } = await apolloClient.mutate({
        mutation: ADD_TODO,
        variables: { title },
      });

      // Replace temp todo with real one from server
      todos.value = todos.value.filter((t) => t.id !== newTodo.id);
      todos.value.unshift(data.insert_todos_one);
    } catch (err: any) {
      // Revert optimistic update on error
      todos.value = todos.value.filter((t) => t.id !== newTodo.id);
      error.value = err.message;
    }
  }

  async function toggleTodo(todo: Todo) {
    // Optimistic update - toggle immediately
    const originalState = todo.is_done;
    const newDoneState = !todo.is_done;

    // Update local state immediately
    todos.value = todos.value.map((t) => (t.id === todo.id ? { ...t, is_done: newDoneState } : t));

    try {
      await apolloClient.mutate({
        mutation: TOGGLE_TODO,
        variables: {
          id: todo.id,
          done: newDoneState,
        },
      });
    } catch (err: any) {
      // Revert optimistic update on error
      todos.value = todos.value.map((t) =>
        t.id === todo.id ? { ...t, is_done: originalState } : t,
      );
      error.value = err.message;
    }
  }

  async function deleteTodo(id: string) {
    // Optimistic update - delete immediately
    const deletedTodo = todos.value.find((t) => t.id === id);
    todos.value = todos.value.filter((t) => t.id !== id);

    try {
      await apolloClient.mutate({
        mutation: DELETE_TODO,
        variables: { id },
      });
    } catch (err: any) {
      // Revert optimistic update on error
      if (deletedTodo) {
        todos.value.push(deletedTodo);
      }
      error.value = err.message;
    }
  }

  function setFilter(newFilter: FilterType) {
    filter.value = newFilter;
  }

  return {
    todos,
    filteredTodos,
    activeTodos,
    doneTodos,
    filter,
    loading,
    error,
    fetchTodos,
    addTodo,
    toggleTodo,
    deleteTodo,
    setFilter,
  };
});
