/** Course materials live in IndexedDB: localStorage is far too small for a 15 MB file. */
export const MAX_MATERIAL_BYTES = 15 * 1024 * 1024;
export const MATERIAL_ACCEPT = '.pdf,.doc,.docx,.ppt,.pptx';
const CHUNK_BYTES = 1024 * 1024;

function openDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('coped_pulse_files', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('files');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/** Runs one request and resolves only when the data is really on disk. */
async function run(mode, action) {
  const db = await openDb();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction('files', mode);
      const request = action(tx.objectStore('files'));
      tx.oncomplete = () => resolve(request?.result);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

/** @returns {'type'|'size'|'empty'|null} why this file is refused */
export function materialError({ name, size }) {
  if (!/\.(pdf|docx?|pptx?)$/i.test(name)) return 'type';
  if (size > MAX_MATERIAL_BYTES) return 'size';
  return size ? null : 'empty';
}

/** Reads the whole file first, so a file that can't be read is never saved half-way. */
export async function saveFile(id, file) {
  const blob = new Blob([await file.arrayBuffer()], { type: file.type });
  await run('readwrite', (files) => files.put(blob, id));
}

/** Best effort: a file left behind only takes space, so it must not stop the delete. */
export async function deleteFiles(ids) {
  if (!ids.length || typeof indexedDB === 'undefined') return;
  await run('readwrite', (files) => ids.forEach((id) => files.delete(id))).catch(() => {});
}

function toBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1]);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

/** @returns {Promise<'missing'|'noApp'|null>} why the file did not open */
export async function openMaterial({ id, fileName }) {
  const blob = await run('readonly', (files) => files.get(id)).catch(() => null);
  if (!blob) return 'missing';

  const native = window.CopedNative;
  if (typeof native?.openMaterial === 'function') {
    try {
      for (let at = 0; at < blob.size; at += CHUNK_BYTES) {
        if (!native.writeMaterial(fileName, await toBase64(blob.slice(at, at + CHUNK_BYTES)), at === 0)) return 'missing';
      }
    } catch {
      return 'missing';
    }
    return native.openMaterial(fileName) ? null : 'noApp';
  }

  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
  return null;
}
