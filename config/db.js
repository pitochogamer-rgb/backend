import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, '../data');

const getFilePath = (table) => path.join(DATA_DIR, `${table}.json`);

export const readData = async (table) => {
    try {
        const filePath = getFilePath(table);
        const data = await fs.readFile(filePath, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error(`Erro ao ler ${table}:`, error);
        return [];
    }
};

export const writeData = async (table, data) => {
    try {
        const filePath = getFilePath(table);
        await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf8');
        return true;
    } catch (error) {
        console.error(`Erro ao escrever ${table}:`, error);
        return false;
    }
};

// Helper para simular IDs incrementais
export const getNextId = (data) => {
    if (data.length === 0) return 1;
    return Math.max(...data.map(item => item.id)) + 1;
};
