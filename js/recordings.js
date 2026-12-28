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

// Stored as plain bytes, because iPhones can fail to play back a stored Blob.
// Gives true if the take was stored permanently.
export async function saveTake(id, blob) {
  inMemory.set(id, blob);
  try {
    const bytes = await blob.arrayBuffer();
    return (await run('readwrite', store => store.put({ bytes, type: blob.type }, id))) !== undefined;
  } catch {
    return false;
  }
}

export async function getTake(id) {
  if (inMemory.has(id)) return inMemory.get(id);
  const saved = await run('readonly', store => store.get(id));
  // Takes saved by the first version are already Blobs.
  if (!saved || saved instanceof Blob) return saved;
  return new Blob([saved.bytes], { type: saved.type });
}

export function deleteAllTakes() {
  inMemory.clear();
  return run('readwrite', store => store.clear());
}
