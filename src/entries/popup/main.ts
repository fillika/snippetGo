import { createApp } from "vue";
import { createPinia } from "pinia";
import App from "./App.vue";
import "./style.css";
import { MessageType } from "@/shared/types/messages";
import { useSnippetsStore } from "@/widgets/snippets/model/snippetsStore";
import i18n from "./i18n";

createApp(App)
    .use(createPinia())
    .use(i18n)
    .mount("#app");

const store = useSnippetsStore();

chrome.runtime.onMessage.addListener((message: { type: MessageType, payload: any }) => {
    switch (message.type) {
        case MessageType.STORAGE_UPDATED:
            store.setStorage(message.payload);
            break;
    }
});