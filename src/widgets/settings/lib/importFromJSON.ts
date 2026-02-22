export function importFromJson(file: File): Promise<{ data: string | null; error?: string }> {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const json = JSON.parse(event.target?.result as string);
                resolve({ data: json });
            } catch (error) {
                resolve({ data: null, error: 'import.invalidJson' });
            }
        };
        reader.onerror = () => {
            resolve({ data: null, error: 'import.fileReadError' });
        };
        reader.readAsText(file);
    });
}