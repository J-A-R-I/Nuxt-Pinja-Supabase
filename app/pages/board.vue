<script setup>
import { storeToRefs } from 'pinia'
import { ref, onMounted } from 'vue'
import Swal from 'sweetalert2'
import { useBoardStore } from '~/stores/board'
import BoardColumn from '~/components/BoardColumn.vue'
import TaskCard from '~/components/TaskCard.vue'

const boardStore = useBoardStore()
const { columns, loading, error } = storeToRefs(boardStore)
const draggedTaskId = ref(null)
const isDragging = ref(false)

onMounted(() => { boardStore.fetchTasks() })

const handleDragStart = (id) => { draggedTaskId.value = id; isDragging.value = true }
const handleDragEnd = () => { draggedTaskId.value = null; isDragging.value = false }
const handleDropColumn = (colId) => { if (draggedTaskId.value) boardStore.moveTask(draggedTaskId.value, colId); handleDragEnd() }
const handleDropTask = (targetId, colId) => { if (draggedTaskId.value && draggedTaskId.value !== targetId) boardStore.moveTask(draggedTaskId.value, colId, targetId); handleDragEnd() }

const confirmReset = () => {
  Swal.fire({
    title: 'Weet je het zeker?',
    text: "Dit verwijdert ALLE taken! Typ 'RESET' om te bevestigen.",
    icon: 'warning', // Start met uitroepteken
    input: 'text',
    inputPlaceholder: 'Typ RESET...',
    background: '#1e293b',
    color: '#f8fafc',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    cancelButtonColor: '#3085d6',
    confirmButtonText: 'Ja, verwijder alles!',
    cancelButtonText: 'Annuleren',
    preConfirm: (inputValue) => {
      if (inputValue !== 'RESET') {
        Swal.update({ icon: 'error' }) // Kruisje bij fout
        Swal.showValidationMessage('❌ Fout! Je moet exact het woord RESET typen.')
      }
    }
  }).then((result) => {
    if (result.isConfirmed) {
      boardStore.resetBoard()

      let timerInterval;
      Swal.fire({
        title: 'Gereset!',
        html: 'het bord word leeg gemaakt<br>klaar in <b></b> seconden.',
        timer: 5000, // Verdwijnt na 5 seconden
        timerProgressBar: true,
        icon: 'success', // Vinkje bij succes
        background: '#1e293b',
        color: '#f8fafc',
        didOpen: () => {
          Swal.showLoading();
          const timer = Swal.getPopup().querySelector("b");
          timerInterval = setInterval(() => {
            if(timer) {
              const seconds = Math.ceil(Swal.getTimerLeft() / 1000);
              timer.textContent = seconds;
            }
          }, 100);
        },
        willClose: () => {
          clearInterval(timerInterval);
        }
      });
    }
  })
}
</script>

<template>
  <div class="p-6 space-y-6">
    <header class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
      <div class="space-y-1">
        <h1 class="text-3xl font-bold text-white tracking-tight">Kanban Board</h1>
        <p class="text-sm text-slate-400">Sleep taken om de status of volgorde te wijzigen.</p>
      </div>
      <button
          @click="confirmReset"
          class="border border-slate-600 bg-slate-800 px-4 py-2 rounded text-white text-sm hover:bg-slate-700 transition-colors"
          :disabled="loading"
      >
        {{ loading ? 'Laden...' : 'Board resetten' }}
      </button>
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