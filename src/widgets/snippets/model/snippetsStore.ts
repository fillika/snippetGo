import { saveSnippetToStorage } from "@/widgets/snippets/messages/saveSnippet";
import { createDefaultStorage } from "@/shared/lib/storage/snippets.storage";
import { Snippet, SnippetsStorage } from "@/shared/types";
import { defineStore } from "pinia";
import { deleteSnippet } from "../messages/deleteSnippet";
import { updateSnippetInStorage } from "../messages/updateSnippet";
import i18n from "@/entries/popup/i18n";
import { validateStorageSize } from "@/shared/lib/storage/storage.utils";

type ActiveSnippet = (Snippet & { id: string }) | null;

const { t } = i18n.global;

export const useSnippetsStore = defineStore("snippets", {
    state: () => ({
        storage: createDefaultStorage(),
        isCreatingNew: false,
        isEditingExisting: false,
        activeSnippet: null as ActiveSnippet,
        searchQuery: "",
    }),
    getters: {
        filteredOrder: (state) => {
            if (!state.searchQuery.trim()) {
                return state.storage.order;
            }
            const query = state.searchQuery.toLowerCase();
            return state.storage.order.filter((id: string) => {
                const snippet = state.storage.data[id];
                return (
                    snippet.name.toLowerCase().includes(query) ||
                    snippet.key.toLowerCase().includes(query)
                );
            });
        },
        hasUnsavedChanges: (state) => state.activeSnippet && (state.isCreatingNew || state.isEditingExisting),
    },
    actions: {
        startNewSnippet() {
            this.isCreatingNew = true;
            this.activeSnippet = {
                id: crypto.randomUUID(),
                key: "new_cmd",
                name: "",
                content: "",
            };
        },
        editActiveSnippet(updates: Partial<Snippet>) {
            if (this.activeSnippet) {
                this.activeSnippet = {
                    ...this.activeSnippet,
                    ...updates,
                };

                if (!this.isCreatingNew) {
                    this.isEditingExisting = !compareSnippets(this.activeSnippet, this.storage.data[this.activeSnippet.id]);
                }
            }
        },
        async saveSnippet(): Promise<{ success: boolean; message: string }> {
            if (!this.activeSnippet || !this.isKeyUnique(this.activeSnippet.key)) {
                return {
                    success: false,
                    message: t('notifications.errors.keyNotUnique'),
                };
            }

            if (!this.isCreatingNew) {
                return {
                    success: false,
                    message: t('notifications.errors.wrongMethod'),
                };
            }

            const tempStorage = {
                ...this.storage,
                data: {
                    ...this.storage.data,
                    [this.activeSnippet.id]: {
                        key: this.activeSnippet.key,
                        name: this.activeSnippet.name,
                        content: this.activeSnippet.content,
                    },
                },
            };

            const sizeValidation = validateStorageSize(tempStorage);
            if (!sizeValidation.valid) {
                return {
                    success: false,
                    message: t('notifications.errors.storageSizeExceededOnSave'),
                };
            }

            try {
                await saveSnippetToStorage({
                    key: this.activeSnippet.key,
                    name: this.activeSnippet.name,
                    content: this.activeSnippet.content,
                });
                this.isCreatingNew = false;
                this.selectSnippet(this.activeSnippet.id);
                return {
                    success: true,
                    message: t('notifications.success.saved'),
                };
            } catch (error) {
                const errMsg = error instanceof Error ? error.message : String(error);
                return {
                    success: false,
                    message: t('notifications.errors.saveFailed') + ": " + errMsg,
                }
            }
        },
        clearActiveSnippet() {
            this.activeSnippet = null;
            this.isCreatingNew = false;
            this.isEditingExisting = false;
        },
        selectSnippet(id: string) {
            const snippet = this.storage.data[id];
            if (snippet !== undefined) {
                this.activeSnippet = { id, ...snippet };
            }
        },
        async updateSnippet() {
            if (!this.activeSnippet) {
                return {
                    success: false,
                    message: t('notifications.errors.noActiveSnippet'),
                };
            }

            const tempStorage = {
                ...this.storage,
                data: {
                    ...this.storage.data,
                    [this.activeSnippet.id]: {
                        key: this.activeSnippet.key,
                        name: this.activeSnippet.name,
                        content: this.activeSnippet.content,
                    },
                },
            };

            const sizeValidation = validateStorageSize(tempStorage);
            if (!sizeValidation.valid) {
                return {
                    success: false,
                    message: t('notifications.errors.storageSizeExceededOnSave'),
                };
            }

            try {
                await updateSnippetInStorage(this.activeSnippet);
                this.isEditingExisting = false;
                return {
                    success: true,
                    message: t('notifications.success.updated'),
                };
            } catch (error) {
                const errMsg = error instanceof Error ? error.message : String(error);
                return {
                    success: false,
                    message: t('notifications.errors.updateFailed') + ": " + errMsg,
                };
            }
        },
        async deleteSnippet(id: string): Promise<{ success: boolean; message: string }> {
            try {
                await deleteSnippet(id);
                this.activeSnippet = null;
                return {
                    success: true,
                    message: t('notifications.success.deleted'),
                };
            } catch (error) {
                const errMsg = error instanceof Error ? error.message : String(error);
                return {
                    success: false,
                    message: t('notifications.errors.deleteFailed') + ": " + errMsg,
                }
            }
        },
        setStorage(storage: SnippetsStorage) {
            this.storage = storage;
        },
        isSnippetValid(): boolean {
            if (!this.activeSnippet) {
                return false;
            }
            let { key, id } = this.activeSnippet;
            if (key === "" || /[\/\\\s]/.test(key)) {
                return false;
            }
            if (this.isCreatingNew) {
                return this.isKeyUnique(key);
            }
            if (!this.isEditingExisting) {
                return true;
            }
            if (this.isEditingExisting && key === this.storage.data[id].key) {
                return true;
            }
            return this.isKeyUnique(key);
        },
        canSaveChanges(): boolean {
            if (!this.activeSnippet) {
                return false;
            }
            if (this.isCreatingNew) {
                return this.isSnippetValid();
            }
            return this.isSnippetValid() && this.isEditingExisting;
        },
        isKeyUnique(key: string): boolean {
            const snippets = Object.values(this.storage.data)
            for (const snippet of snippets) {
                if (snippet.key === key) {
                    return false;
                }
            }
            return true;
        },
        setSearchQuery(query: string) {
            this.searchQuery = query;
        },
    }
});

function compareSnippets(snippetA: Snippet, snippetB: Snippet): boolean {
    return snippetA.key === snippetB.key && snippetA.name === snippetB.name && snippetA.content === snippetB.content;
};