import { defineStore } from "pinia";
import { useSupabase } from "~/composables/useSupabase";

function createInitialColumns() {
    return [
        { id: "todo", title: "To do", tasks: [] },
        { id: "doing", title: "Doing", tasks: [] },
        { id: "done", title: "Done", tasks: [] }
    ];
}

export const useBoardStore = defineStore("board", {
    state: () => ({
        columns: createInitialColumns(),
        loading: false,
        error: null
    }),
    actions: {
        async fetchTasks() {
            const supabase = useSupabase();
            if (!supabase) return;
            this.loading = true;
            try {
                const { data, error } = await supabase
                    .from("tasks")
                    .select("*")
                    .order("position", { ascending: true });
                if (error) throw error;
                this.columns = createInitialColumns();
                if (data) {
                    data.forEach((task) => {
                        const column = this.columns.find((col) => col.id === task.column_id);
                        if (column) {
                            column.tasks.push({
                                id: task.id,
                                title: task.title,
                                description: task.description || "",
                                position: task.position
                            });
                        }
                    });
                }
            } catch (err) {
                this.error = err.message;
            } finally {
                this.loading = false;
            }
        },
        async addTaskToColumn(payload) {
            const { columnId, title, description } = payload;
            const supabase = useSupabase();
            const column = this.columns.find(c => c.id === columnId);
            const newPosition = column ? column.tasks.length : 0;
            try {
                const { data, error } = await supabase
                    .from("tasks")
                    .insert({ title, description, column_id: columnId, position: newPosition })
                    .select().single();
                if (error) throw error;
                if (column && data) column.tasks.push({ ...data });
            } catch (err) { this.error = err.message; }
        },
        async moveTask(draggedTaskId, targetColumnId, targetTaskId = null) {
            const supabase = useSupabase();
            let draggedTask = null;
            let sourceColumn = null;
            for (const col of this.columns) {
                const found = col.tasks.find(t => t.id === draggedTaskId);
                if (found) { draggedTask = found; sourceColumn = col; break; }
            }
            if (!draggedTask) return;

            const sourceIndex = sourceColumn.tasks.indexOf(draggedTask);
            sourceColumn.tasks.splice(sourceIndex, 1);

            const targetColumn = this.columns.find(col => col.id === targetColumnId);
            if (targetTaskId) {
                const targetIndex = targetColumn.tasks.findIndex(t => t.id === targetTaskId);
                targetColumn.tasks.splice(targetIndex, 0, draggedTask);
            } else {
                targetColumn.tasks.push(draggedTask);
            }

            if (supabase) {
                const updates = targetColumn.tasks.map((task, index) => {
                    return supabase.from('tasks').update({ position: index, column_id: targetColumnId }).eq('id', task.id);
                });
                await Promise.all(updates);
            }
        },
        async deleteTask(payload) {
            const { taskId, fromColumnId } = payload;
            const supabase = useSupabase();
            try {
                await supabase.from("tasks").delete().eq("id", taskId);
                const column = this.columns.find(c => c.id === fromColumnId);
                if (column) {
                    const idx = column.tasks.findIndex(t => t.id === taskId);
                    column.tasks.splice(idx, 1);
                }
            } catch (err) { this.error = err.message; }
        },
        async resetBoard() {
            const supabase = useSupabase();
            if (!supabase) return;
            try {
                const { error } = await supabase.from("tasks").delete().neq("id", 0);
                if (error) throw error;
                this.columns = createInitialColumns();
            } catch (err) {
                this.error = err.message;
            }
        }
    }
});