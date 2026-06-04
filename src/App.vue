<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useTodoStore } from './stores/todo.store'
import type { FilterType } from './stores/todo.store'

const store = useTodoStore()
const title = ref('')
const tabs: FilterType[] = ['all', 'active', 'done']

onMounted(async () => {
  await store.fetchTodos()
})

async function addTodo() {
  if (!title.value.trim()) return

  await store.addTodo(title.value)
  title.value = ''
}
</script>

<template>
  <div class="container">
    <div class="card">
      <h1>Todo App</h1>

      <div class="add-section">
        <input
          v-model="title"
          placeholder="What needs to be done?"
          @keyup.enter="addTodo"
        />

        <button @click="addTodo">
          Add
        </button>
      </div>

      <div class="tabs">
        <button
          v-for="tab in tabs"
          :key="tab"
          @click="store.setFilter(tab)"
          :class="['tab', { active: store.filter === tab }]"
        >
          <span v-if="tab === 'all'">All ({{ store.todos.length }})</span>
          <span v-else-if="tab === 'active'">Active ({{ store.activeTodos.length }})</span>
          <span v-else>Done ({{ store.doneTodos.length }})</span>
        </button>
      </div>

      <div v-if="store.loading" class="loading">
        Loading...
      </div>

      <div v-if="!store.loading && store.filteredTodos.length === 0" class="empty">
        <span v-if="store.todos.length === 0">No todos yet</span>
        <span v-else>No {{ store.filter === 'active' ? 'active' : store.filter === 'done' ? 'completed' : '' }} todos</span>
      </div>

      <ul v-else class="todo-list">
        <li
          v-for="todo in store.filteredTodos"
          :key="todo.id"
          class="todo-item"
        >
          <div class="todo-left">
            <input
              type="checkbox"
              :checked="todo.is_done"
              @change="store.toggleTodo(todo)"
            />

            <span
              :class="{ completed: todo.is_done }"
            >
              {{ todo.title }}
            </span>
          </div>

          <button
            class="delete-btn"
            @click="store.deleteTodo(todo.id)"
          >
            Delete
          </button>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.container {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: start;
  padding-top: 60px;
  background: #f4f6f9;
}

.card {
  width: 100%;
  max-width: 700px;
  background: white;
  padding: 30px;
  border-radius: 16px;
  box-shadow:
    0 10px 25px rgba(0,0,0,0.08);
}

h1 {
  text-align: center;
  margin-bottom: 24px;
}

.add-section {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

.add-section input {
  flex: 1;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 10px;
  font-size: 15px;
}

.add-section button {
  padding: 12px 20px;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  background: #2563eb;
  color: white;
  font-weight: 600;
}

.add-section button:hover {
  opacity: 0.9;
}

.todo-list {
  list-style: none;
  padding: 0;
}

.todo-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px;
  margin-bottom: 10px;
  border: 1px solid #eee;
  border-radius: 10px;
}

.todo-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.completed {
  text-decoration: line-through;
  color: gray;
}

.delete-btn {
  background: #ef4444;
  color: white;
  border: none;
  padding: 8px 14px;
  border-radius: 8px;
  cursor: pointer;
}

.delete-btn:hover {
  opacity: 0.9;
}

.tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 20px;
  border-bottom: 2px solid #f0f0f0;
}

.tab {
  padding: 12px 16px;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  color: #666;
  border-bottom: 3px solid transparent;
  transition: all 0.2s;
  margin-bottom: -2px;
}

.tab:hover {
  color: #333;
}

.tab.active {
  color: #2563eb;
  border-bottom-color: #2563eb;
}

.loading,
.empty {
  text-align: center;
  padding: 20px;
  color: #666;
}
</style>
