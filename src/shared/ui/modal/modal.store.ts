import { defineStore } from "pinia";
import { ModalInstance } from "@/shared/types/modal";

export const useModalStore = defineStore("modal", {
    state: () => ({
        stask: [] as ModalInstance[],
    }),
    getters: {
        topModal(state): ModalInstance | null {
            if (state.stask.length === 0) {
                return null;
            }
            return state.stask[state.stask.length - 1];
        },
        isOpen(state): boolean {
            return state.stask.length > 0;
        },
    },
    actions: {
        open(modal: Omit<ModalInstance, "id">) {
            const instance: ModalInstance = {
                ...modal,
                id: crypto.randomUUID(),
            }

            this.stask.push(instance);
        },
        close() {
            if (this.stask.length === 0) {
                return;
            }
            this.stask.pop();
        },
        closeById(id: string) {
            this.stask = this.stask.filter((m) => m.id !== id);
        },
        clear() {
            this.stask = [];
        }
    }
});