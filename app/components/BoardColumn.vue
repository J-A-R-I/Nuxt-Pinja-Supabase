<script setup>
import { ref } from 'vue'
const props = defineProps({
  id: { type: String, required: true },
  title: { type: String, required: true },
  count: { type: Number, required: true },
  isActiveDrag: { type: Boolean, default: false }
})
const emit = defineEmits(['add-task', 'drop-task'])
const isDraggingOver = ref(false)
const newTaskTitle = ref('')
const newTaskDescription = ref('')

function onDragEnter() { if (props.isActiveDrag) isDraggingOver.value = true }
function onDragLeave(event) {
  if (event.currentTarget.contains(event.relatedTarget)) return
  isDraggingOver.value = false
}
function onDrop() {
  isDraggingOver.value = false
  emit('drop-task', props.id)
}
function handleSubmit() {
  if (!newTaskTitle.value.trim()) return
  emit('add-task', { columnId: props.id, title: newTaskTitle.value, description: newTaskDescription.value })
  newTaskTitle.value = ''; newTaskDescription.value = ''
}
</script>

<template>
  <section
      class="flex w-80 flex-col rounded-2xl bg-slate-900/95 border shadow-lg transition-colors"
      :class="[isDraggingOver && isActiveDrag ? 'border-indigo-500 bg-slate-800/80' : 'border-slate-800']"
      @dragover.prevent="onDragEnter" @dragleave="onDragLeave" @drop="onDrop"
  >
    <header class="flex items-center justify-between px-4 py-3 border-b border-slate-800">
      <h2 class="text-xs font-semibold uppercase text-slate-200">{{ title }}</h2>
      <span class="h-6 min-w-[1.5rem] flex items-center justify-center rounded-full bg-slate-800 text-xs text-slate-100">{{ count }}</span>
    </header>
    <div class="flex flex-1 flex-col gap-3 px-4 py-4 min-h-[150px]">
      <div class="flex flex-col gap-2 h-full">
        <slot />
        <div v-if="isDraggingOver && isActiveDrag" class="rounded-xl border-2 border-dashed border-indigo-500/50 bg-indigo-500/10 h-20 animate-pulse"></div>
      </div>
      <form class="mt-3 space-y-2 rounded-xl bg-slate-950/80 p-3" @submit.prevent="handleSubmit">
        <input v-model="newTaskTitle" type="text" placeholder="Titel" class="w-full rounded bg-slate-900 border-slate-700 text-xs text-white p-2 focus:ring-1 focus:ring-indigo-500 outline-none" />
        <textarea v-model="newTaskDescription" placeholder="Omschrijving" class="w-full rounded bg-slate-900 border-slate-700 text-xs text-white p-2 focus:ring-1 focus:ring-indigo-500 outline-none"></textarea>
        <button type="submit" class="w-full rounded bg-indigo-600 py-1.5 text-xs text-white font-bold hover:bg-indigo-500 transition-colors" :disabled="!newTaskTitle.trim()">Toevoegen</button>
      </form>
    </div>
  </section>
</template>