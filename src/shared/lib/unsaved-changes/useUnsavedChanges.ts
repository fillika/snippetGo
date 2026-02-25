import { useSnippetsStore } from '@/widgets/snippets/model/snippetsStore';
import { useModalStore } from '@/shared/ui/modal/modal.store';
import { useI18n } from 'vue-i18n';

export function useUnsavedChanges() {
    const snippetsStore = useSnippetsStore();
    const modalStore = useModalStore();
    const { t } = useI18n();

    const hasUnsavedChanges = () =>
        snippetsStore.activeSnippet &&
        (snippetsStore.isCreatingNew || snippetsStore.isEditingExisting);

    const confirmAndExecute = (action: () => void) => {
        if (hasUnsavedChanges()) {
            modalStore.open({
                title: t('confirmations.unsavedChanges.title'),
                message: t('confirmations.unsavedChanges.message'),
                actions: [
                    {
                        label: t('confirmations.actions.cancel'),
                        handler: () => modalStore.close(),
                        variant: 'secondary',
                    },
                    {
                        label: t('confirmations.actions.confirm'),
                        handler: () => {
                            modalStore.close();
                            action();
                        },
                        variant: 'danger',
                    },
                ],
            });
        } else {
            action();
        }
    };

    return { hasUnsavedChanges, confirmAndExecute };
}
