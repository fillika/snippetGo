export type ActiveSection = "snippets" | "other" | "settings";

export type Snippet = {
    name: string;
    content: string;
};

export type SnippetMap = Record<string, Snippet["content"]>;

export type SnippetsStorage = {
    ver: number;
    order: string[];
    data: SnippetMap;
    meta: {
        lastSyncAt: number;
        lastUpdAt: number;
    }
}