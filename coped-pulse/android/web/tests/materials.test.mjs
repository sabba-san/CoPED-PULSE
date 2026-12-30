// Run from coped-pulse/: node --test android/web/tests/materials.test.mjs
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { MAX_MATERIAL_BYTES, materialError } from '../src/data/fileStore.js';

const files = new Map(); // what is on the phone's disk
let localStorageFull = false;
let store;
let vite;

/** Just enough IndexedDB for one `files` store. */
const fakeIndexedDb = {
  open() {
    const request = {};
    const objectStore = {
      put: (blob, id) => void files.set(id, blob),
      delete: (id) => void files.delete(id),
      get: (id) => ({ result: files.get(id) }),
    };
    request.result = {
      close() {},
      transaction() {
        const tx = { objectStore: () => objectStore };
        setTimeout(() => tx.oncomplete());
        return tx;
      },
    };
    setTimeout(() => request.onsuccess());
    return request;
  },
};

before(async () => {
  const saved = new Map();
  globalThis.localStorage = {
    getItem: (key) => saved.get(key) ?? null,
    removeItem: (key) => saved.delete(key),
    setItem(key, value) {
      if (localStorageFull) throw new Error('QuotaExceededError');
      saved.set(key, value);
    },
  };
  globalThis.indexedDB = fakeIndexedDb;
  vite = await createServer({
    root: fileURLToPath(new URL('..', import.meta.url)),
    server: { middlewareMode: true, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
    appType: 'custom',
    logLevel: 'error',
  });
  store = await vite.ssrLoadModule('/src/data/courseStore.js');
});

after(() => vite?.close());

const moduleOf = (courseId, index = 0) => store.getCourseById(courseId).syllabusModules[index];
const names = (mod) => (mod.materials || []).map((m) => m.fileName);
const pdf = (name = 'Nota.pdf') => new File(['%PDF'], name, { type: 'application/pdf' });

test('accepts only PDF, Word and PowerPoint files up to 15 MB', () => {
  for (const name of ['a.pdf', 'a.DOC', 'a.docx', 'a.ppt', 'Nota Bab 1.PPTX']) assert.equal(materialError({ name, size: 10 }), null, name);
  for (const name of ['a.exe', 'a.apk', 'a.pdf.zip', 'pdf', 'a.txt', 'a.jpg']) assert.equal(materialError({ name, size: 10 }), 'type', name);
  assert.equal(materialError({ name: 'a.pdf', size: MAX_MATERIAL_BYTES }), null);
  assert.equal(materialError({ name: 'a.pdf', size: MAX_MATERIAL_BYTES + 1 }), 'size');
  assert.equal(materialError({ name: 'a.pdf', size: 0 }), 'empty');
});

test('an uploaded file stays when the module is edited, and its file goes when it is deleted', async () => {
  const { id } = moduleOf('web-16');
  assert.equal(await store.uploadMaterial('web-16', id, pdf()), null);
  assert.equal(await store.uploadMaterial('web-16', id, pdf('Slaid.pptx')), null);
  store.updateModule('web-16', id, store.moduleToForm(moduleOf('web-16')));
  assert.deepEqual(names(moduleOf('web-16')), ['Nota.pdf', 'Slaid.pptx']);
  assert.equal(files.size, 2);

  store.deleteMaterial('web-16', id, moduleOf('web-16').materials[0].id);
  await new Promise((done) => setTimeout(done, 20));
  assert.deepEqual(names(moduleOf('web-16')), ['Slaid.pptx']);
  assert.equal(files.size, 1);
});

test('deleting a module or a course deletes only its own files', async () => {
  await store.uploadMaterial('web-16', moduleOf('web-16', 1).id, pdf('Bab 2.pdf'));
  await store.uploadMaterial('web-19', moduleOf('web-19').id, pdf('Tahun.pdf'));
  assert.equal(files.size, 3);
  store.deleteModule('web-16', moduleOf('web-16').id);
  await new Promise((done) => setTimeout(done, 20));
  assert.equal(files.size, 2);
  store.deleteCourse('web-16');
  await new Promise((done) => setTimeout(done, 20));
  assert.deepEqual([...files.keys()], moduleOf('web-19').materials.map((m) => m.id));
});

test('a failed upload leaves nothing behind', async () => {
  const { id, materials } = moduleOf('web-19');
  const before = files.size;
  assert.equal(await store.uploadMaterial('web-19', id, pdf('virus.exe')), 'type');

  localStorageFull = true;
  assert.equal(await store.uploadMaterial('web-19', id, pdf('Penuh.pdf')), 'storage');
  localStorageFull = false;

  const unreadable = { name: 'Rosak.pdf', size: 9, type: '', arrayBuffer: () => Promise.reject(new Error('gone')) };
  assert.equal(await store.uploadMaterial('web-19', id, unreadable), 'storage');

  await new Promise((done) => setTimeout(done, 20));
  assert.deepEqual(moduleOf('web-19').materials, materials);
  assert.equal(files.size, before);
});
