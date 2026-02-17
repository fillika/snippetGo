import { saveSnippetToStorage } from "@/widgets/snippets/messages/saveSnippet";
import { createDefaultStorage } from "@/shared/lib/storage/snippets.storage";
import { Snippet, SnippetsStorage } from "@/shared/types";
import { defineStore } from "pinia";
import { deleteSnippet } from "../messages/deleteSnippet";
import { updateSnippetInStorage } from "../messages/updateSnippet";
import i18n from "@/entries/popup/i18n";

type ActiveSnippet = (Snippet & { id: string }) | null;

const { t } = i18n.global;

export const useSnippetsStore = defineStore("snippets", {
    state: () => ({
        storage: createDefaultStorage(),
        isCreatingNew: false,
        isEditingExisting: false,
        activeSnippet: null as ActiveSnippet,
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

                if (!this.isCreatingNew) {
                    this.isEditingExisting = !compareSnippets(this.activeSnippet, this.storage.data[this.activeSnippet.id]);
                }
            }
        },
        async saveSnippet(): Promise<{ success: boolean; message: string }> {
            if (!this.activeSnippet || !this.isNameUnique(this.activeSnippet.name)) {
                return {
                    success: false,
                    message: t('notifications.errors.nameNotUnique'),
                };
            }

            if (!this.isCreatingNew) {
                return {
                    success: false,
                    message: t('notifications.errors.wrongMethod'),
                };
            }

            try {
                await saveSnippetToStorage({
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
            let { name, id } = this.activeSnippet;
            if (name === "" || name.includes("/")) {
                return false;
            }
            if (this.isCreatingNew) {
                return this.isNameUnique(name);
            }
            if (!this.isEditingExisting) {
                return true;
            }
            if (this.isEditingExisting && name === this.storage.data[id].name) {
                return true;
            }
            return this.isNameUnique(name);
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

function compareSnippets(snippetA: Snippet, snippetB: Snippet): boolean {
    return snippetA.name === snippetB.name && snippetA.content === snippetB.content;
};