import { Toast } from "@/shared/types/toast";
import { defineStore } from "pinia";

export const useToastsStore = defineStore("toasts", {
    state: ()  => ({
        stack: [] as Toast[],
    }),
    actions: {
        add(toast: Omit<Toast, "id">) {
            const result = {
                ...toast, 
                id: crypto.randomUUID(),
            };

            this.stack.push(result);
        },
        remove(id: string) {
            const idx = this.stack.findIndex(el => el.id === id);
            if (idx) {
                this.stack.splice(idx, 1);
            }
        },
        clearAll() {
            this.stack = [];
        }
    }
});