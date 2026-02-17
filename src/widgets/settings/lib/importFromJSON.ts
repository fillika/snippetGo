export function importFromJson(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const json = JSON.parse(event.target?.result as string);
                resolve(json);
            } catch (error) {
                const errorMessage = error instanceof Error ? error.message : String(error);
                reject(new Error('Неверный формат JSON' + errorMessage));
            }
        };
        reader.onerror = () => {
            reject(new Error('Ошибка чтения файла: ' + reader.error));
        };
        reader.readAsText(file);
    });
}