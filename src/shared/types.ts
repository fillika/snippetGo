export type ActiveSection = "snippets" | "other" | "settings";

export type Snippet = {
    id: string;
    name: string;
    content: string;
};

export type SnippetMap = Record<string, Snippet>;

export type SnippetsStorage = {
    ver: number;
    order: string[];
    data: SnippetMap;
    meta: {
        lastSyncAt: number;
        lastUpdAt: number;
    }
}