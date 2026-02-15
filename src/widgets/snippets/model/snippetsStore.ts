import { saveSnippetToStorage } from "@/entries/content/messages/saveSnippet";
import { createDefaultStorage } from "@/shared/lib/storage/snippets.storage";
import { Snippet, SnippetsStorage } from "@/shared/types";
import { defineStore } from "pinia";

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
                name: "new_cdm",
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
                    this.addSnippet(this.activeSnippet.name, this.activeSnippet.content);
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
        selectSnippet(name: string) {
            const content = this.storage.data[name];
            if (content !== undefined) {
                this.activeSnippet = { name, content };
            }
        },
        deselectSnippet() {
            this.activeSnippet = null;
        },
        addSnippet(name: string, content: string) {
            this.storage.data[name] = content;
            if (!this.storage.order.includes(name)) {
                this.storage.order.push(name);
            }
        },
        async updateSnippet(name: string, content: string) {
            if (!this.activeSnippet) {
                return;
            }

            if (name === this.activeSnippet.name) {
                this.storage.data[name] = content;
                // todo send update to storage to background
                return;
            }

            try {
                await saveSnippetToStorage(this.activeSnippet);
                this.deleteSnippet(this.activeSnippet.name); // todo: send update to storage to background
                this.addSnippet(this.activeSnippet.name, this.activeSnippet.content);
                return true;
            } catch (error) {
                console.error("Failed to save snippet:", error);
                return false;
            }
        },
        deleteSnippet(name: string) {
            delete this.storage.data[name];
            const index = this.storage.order.indexOf(name);
            if (index !== -1) {
                // todo send delete to storage to background
                this.storage.order.splice(index, 1);
                this.activeSnippet = null;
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
            return !this.storage.data.hasOwnProperty(name);
        },
    }
});