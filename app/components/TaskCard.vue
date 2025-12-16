<script setup>
const props = defineProps({
  id: { type: Number, required: true },
  columnId: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, default: '' }
})
const emit = defineEmits(['delete-task', 'drag-start', 'drop-on-task', 'drag-end'])

function onDragStart(event) {
  emit('drag-start', props.id)
  event.dataTransfer.effectAllowed = 'move'
}
function onDrop() { emit('drop-on-task', props.id) }
</script>

<template>
  <article
      class="rounded-xl bg-slate-800 p-3 border border-slate-700 cursor-grab active:cursor-grabbing hover:border-indigo-500 transition-all shadow-sm"
      draggable="true" @dragstart="onDragStart" @dragend="emit('drag-end')" @dragover.prevent @drop.stop="onDrop"
  >
    <h3 class="text-sm font-semibold text-slate-50">{{ title }}</h3>
    <p class="mt-1 text-[11px] text-slate-200">{{ description }}</p>
    <div class="mt-4 flex justify-end">
      <button
          @click.stop="emit('delete-task', { taskId: id, fromColumnId: columnId })"
          class="inline-flex items-center gap-1.5 rounded-md bg-red-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-red-500 shadow-sm transition-colors"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
        Verwijderen
      </button>
    </div>
  </article>
</template>