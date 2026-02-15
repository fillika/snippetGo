export type ModalAction = {
    id: string;
    label: string;
    variant: 'primary' | 'secondary' | 'danger';
    handler?: () => void | Promise<void>;
}

export type ModalInstance = {
    id: string;
    title: string;
    message?: string;
    actions: ModalAction[];
    closeOnBackdropClick?: boolean;
    closeOnEscape?: boolean;
}

export type ModalState = {
    modalsStack: ModalInstance[];
}