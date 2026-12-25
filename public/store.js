// Stickers live in this browser only.
const open = new Promise((resolve, reject) => {
  const request = indexedDB.open('sticker-calendar', 1);
  request.onupgradeneeded = () => request.result.createObjectStore('stickers', { keyPath: 'id' });
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});

async function run(mode, action) {
  const db = await open;
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('stickers', mode);
    const request = action(transaction.objectStore('stickers'));
    transaction.oncomplete = () => resolve(request.result);
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
}

export const allStickers = () => run('readonly', (s) => s.getAll());
export const saveSticker = (sticker) => run('readwrite', (s) => s.put(sticker));
export const removeSticker = (id) => run('readwrite', (s) => s.delete(id));
