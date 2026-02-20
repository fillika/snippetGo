import { MessageType } from "@/shared/types/messages";
import { SnippetsStorage } from "@/shared/types";
import { ContentController } from "../ContentController";

export function createMessageHandler(controller: ContentController) {
    return (message: { type: MessageType; payload: SnippetsStorage }): void => {
        switch (message.type) {
            case MessageType.STORAGE_UPDATED:
                controller.updateStorage(message.payload);
                break;
        }
    };
}
