// Audio takes. They are too big for localStorage, so they live in the browser's IndexedDB.
// If that is unavailable, takes last until the page is closed.

const inMemory = new Map();

const database = new Promise(resolve => {
  try {
    const request = indexedDB.open('cantore', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('takes');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => resolve(null);
  } catch {
    resolve(null);
  }
});

// Runs one action on the store. Gives undefined if it fails.
async function run(mode, action) {
  const db = await database;
  if (!db) return undefined;
  return new Promise(resolve => {
    try {
      const transaction = db.transaction('takes', mode);
      const request = action(transaction.objectStore('takes'));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onerror = transaction.onabort = () => resolve(undefined);
    } catch {
      resolve(undefined);
    }
  });
}

// Gives true if the take was stored permanently.
export async function saveTake(id, blob) {
  inMemory.set(id, blob);
  return (await run('readwrite', store => store.put(blob, id))) !== undefined;
}

export const getTake = async id => inMemory.get(id) || run('readonly', store => store.get(id));

export function deleteAllTakes() {
  inMemory.clear();
  return run('readwrite', store => store.clear());
}
