import { saveSnippetToStorage } from "@/widgets/snippets/messages/saveSnippet";
import { createDefaultStorage } from "@/shared/lib/storage/snippets.storage";
import { Snippet, SnippetsStorage } from "@/shared/types";
import { defineStore } from "pinia";
import { deleteSnippet } from "../messages/deleteSnippet";

export const useSnippetsStore = defineStore("snippets", {
    state: () => ({
        storage: createDefaultStorage(),
        isCreatingNew: false,
        activeSnippet: null as Snippet | null,
    }),
    actions: {
        startNewSnippet() {
            this.isCreatingNew = true;
            this.activeSnippet = {
                id: crypto.randomUUID(),
                name: "new_cmd",
                content: "",
            };
        },
        editActiveSnippet(updates: Partial<Snippet>) {
            if (this.activeSnippet) {
                this.activeSnippet = {
                    ...this.activeSnippet,
                    ...updates,
                };
            }
        },
        async saveSnippet(): Promise<{ success: boolean; message: string }> {
            if (!this.activeSnippet || !this.isNameUnique(this.activeSnippet.name)) {
                return {
                    success: false,
                    message: "Название сниппета должно быть уникальным и не пустым",
                };
            }

            if (this.isCreatingNew) {
                try {
                    await saveSnippetToStorage(this.activeSnippet);
                    this.addSnippet();
                    this.isCreatingNew = false;
                    return {
                        success: true,
                        message: "Успешно сохранено",
                    };
                } catch (error) {
                    return {
                        success: false,
                        message: "Ошибка при сохранении сниппета:" + (error instanceof Error ? error.message : String(error)),
                    }
                }
            } else {
                // todo: update existing snippet
                return {
                    success: false,
                    message: "Редактирование существующих сниппетов пока не реализовано",
                }
            }
        },
        clearActiveSnippet() {
            this.activeSnippet = null;
            this.isCreatingNew = false;
        },
        selectSnippet(id: string) {
            const snippet = this.storage.data[id];
            if (snippet !== undefined) {
                this.activeSnippet = snippet;
            }
        },
        deselectSnippet() {
            this.activeSnippet = null;
        },
        addSnippet() {
            if (this.activeSnippet) {
                const { id } = this.activeSnippet;
                this.storage.data[id] = this.activeSnippet;
                if (!this.storage.order.includes(id)) {
                    this.storage.order.unshift(id);
                }
            }
        },
        async updateSnippet(name: string, content: string) {
            if (!this.activeSnippet) {
                return;
            }

            if (name === this.activeSnippet.name) {
                // this.storage.data[name] = content;
                // todo send update to storage to background
                return;
            }

            try {
                // await saveSnippetToStorage(this.activeSnippet);
                // this.addSnippet();
                return true;
            } catch (error) {
                console.error("Failed to save snippet:", error);
                return false;
            }
        },
        async deleteSnippet(id: string): Promise<{ success: boolean; message: string }> {
            try {
                await deleteSnippet(id);
                this.activeSnippet = null;
                return {
                    success: true,
                    message: "Сниппет успешно удалён",
                };
            } catch (error) {
                const message = "Ошибка при удалении сниппета:" + (error instanceof Error ? error.message : String(error));
                return {
                    success: false,
                    message,
                }
            }
        },
        setStorage(storage: SnippetsStorage) {
            this.storage = storage;
        },
        isNameValid(): boolean {
            let name = "";
            if (this.activeSnippet) {
                name = this.activeSnippet.name;
                if (name === "") {
                    return false;
                }
                return this.isNameUnique(name);
            }
            return true;
        },
        isNameUnique(name: string): boolean {
            const snippets = Object.values(this.storage.data)
            for (const snippet of snippets) {
                if (snippet.name === name) {
                    return false;
                }
            }
            return true;
        },
    }
});