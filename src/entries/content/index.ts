import { ContentController } from "./ContentController";
import { createMessageHandler } from "./handlers/messages";
import { getStorage } from "./messages/getStorage";

const controller = new ContentController();

document.addEventListener("keydown", controller.handleKeydown);

chrome.runtime.onMessage.addListener(createMessageHandler(controller));

getStorage()
    .then((storage) => {
        controller.initialize(storage);
    })
    .catch((error) => {
        console.error("Failed to get storage:", error);
    });
