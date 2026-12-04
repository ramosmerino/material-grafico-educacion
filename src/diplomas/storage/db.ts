import type { Template } from '../types';

const DB_NAME = 'material-grafico-infantil';
const STORE = 'templates';

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: 'id' });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const req = fn(tx.objectStore(STORE));
    tx.oncomplete = () => { db.close(); resolve(req.result); };
    tx.onerror = tx.onabort = () => { db.close(); reject(tx.error); };
  });
}

export const listTemplates = async (): Promise<Template[]> =>
  (await run('readonly', (s) => s.getAll() as IDBRequest<Template[]>)).sort((a, b) => b.updatedAt - a.updatedAt);

export const saveTemplate = (t: Template) => run('readwrite', (s) => s.put(t));
export const deleteTemplate = (id: string) => run('readwrite', (s) => s.delete(id));
