<script setup>
import { storeToRefs } from 'pinia'
import { ref, onMounted } from 'vue'
import { useBoardStore } from '~/stores/board'

const boardStore = useBoardStore()
const { columns, loading, error } = storeToRefs(boardStore)
const draggedTaskId = ref(null)
const isDragging = ref(false)

onMounted(() => { boardStore.fetchTasks() })

const handleDragStart = (id) => { draggedTaskId.value = id; isDragging.value = true }
const handleDragEnd = () => { draggedTaskId.value = null; isDragging.value = false }
const handleDropColumn = (colId) => { if (draggedTaskId.value) boardStore.moveTask(draggedTaskId.value, colId); handleDragEnd() }
const handleDropTask = (targetId, colId) => { if (draggedTaskId.value && draggedTaskId.value !== targetId) boardStore.moveTask(draggedTaskId.value, colId, targetId); handleDragEnd() }
</script>

<template>
  <div class="p-6 space-y-6">
    <header class="flex justify-between items-center">
      <div class="space-y-1">
        <h1 class="text-3xl font-bold text-white tracking-tight">Kanban Board</h1>
        <p class="text-sm text-slate-400">Sleep taken om de status of volgorde te wijzigen.</p>
      </div>
      <button @click="boardStore.resetBoard" class="border border-slate-600 bg-slate-800 px-4 py-2 rounded text-white text-sm hover:bg-slate-700 transition-colors">Reset Board</button>
    </header>

    <div v-if="loading" class="text-slate-400 text-center py-20">Taken laden...</div>

    <section v-else class="flex gap-6 overflow-x-auto pb-4 items-start min-h-[600px]">
      <BoardColumn
          v-for="column in columns"
          :key="column.id"
          :id="column.id"
          :title="column.title"
          :count="column.tasks.length"
          :is-active-drag="isDragging"
          @add-task="boardStore.addTaskToColumn"
          @drop-task="handleDropColumn"
      >
        <TaskCard
            v-for="task in column.tasks"
            :key="task.id"
            v-bind="task"
            :column-id="column.id"
            @drag-start="handleDragStart"
            @drag-end="handleDragEnd"
            @drop-on-task="(targetId) => handleDropTask(targetId, column.id)"
            @delete-task="boardStore.deleteTask"
        />
      </BoardColumn>
    </section>
  </div>
</template>