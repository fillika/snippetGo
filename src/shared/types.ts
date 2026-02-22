export type ActiveSection = "snippets" | "about" | "settings";

export type Snippet = {
    key: string;
    name: string;
    content: string;
};

export type SnippetMap = Record<string, Snippet>;

export type SnippetsStorage = {
    ver: string;
    order: string[];
    data: SnippetMap;
    meta: {
        lastSyncAt: number;
        lastUpdAt: number;
    },
    lang: Langs;
};

export type Langs = "en" | "ru";