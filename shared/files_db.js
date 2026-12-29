/* Healing Mind - Shared IndexedDB File Database Helper
 * Stores real binary files (therapist reference files, audio notes, client homework submissions)
 * in browser IndexedDB ("HealingMindFilesDB") so files persist beyond localStorage size limits.
 */
(function () {
  const DB_NAME = 'HealingMindFilesDB';
  const DB_VERSION = 1;
  const STORE_NAME = 'files';
  const META_KEY = 'healingMindFilesMeta_v1';

  let dbPromise = null;

  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error('IndexedDB is not supported in this browser.'));
        return;
      }
      const req = window.indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };
      req.onsuccess = (e) => resolve(e.target.result);
      req.onerror = () => reject(req.error || new Error('Failed to open file database.'));
    });
    return dbPromise;
  }

  function loadMeta() {
    try {
      const parsed = JSON.parse(localStorage.getItem(META_KEY));
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveMeta(list) {
    try {
      localStorage.setItem(META_KEY, JSON.stringify(list));
    } catch (e) {}
  }

  async function saveFile({ id, blob, name, type, size, category, taskId, clientName, dateISO, uploadedBy }) {
    const fileId = id || ('file-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8));
    const meta = {
      id: fileId,
      name: name || 'attachment',
      type: type || (blob && blob.type) || 'application/octet-stream',
      size: size || (blob && blob.size) || 0,
      category: category || 'reference', // 'reference' | 'audio_note' | 'homework_submission'
      taskId: taskId || null,
      clientName: clientName || 'All Clients',
      dateISO: dateISO || null,
      uploadedBy: uploadedBy || 'User',
      uploadedAt: new Date().toISOString()
    };

    try {
      const db = await openDB();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put({ ...meta, blob });
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch (err) {
      console.warn('IndexedDB save fallback (metadata only):', err);
    }

    const list = loadMeta().filter(item => item.id !== fileId);
    list.unshift(meta);
    saveMeta(list);
    return meta;
  }

  async function getFile(id) {
    if (!id) return null;
    try {
      const db = await openDB();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).get(id);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
    } catch (err) {
      console.warn('IndexedDB read error:', err);
      return null;
    }
  }

  async function deleteFile(id) {
    if (!id) return;
    try {
      const db = await openDB();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch (err) {}
    saveMeta(loadMeta().filter(item => item.id !== id));
  }

  async function openOrDownloadFile(id) {
    const record = await getFile(id);
    if (!record || !record.blob) {
      alert('File binary is not available in local database.');
      return;
    }
    const url = URL.createObjectURL(record.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = record.name || 'file';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  async function listMetadata() {
    return loadMeta();
  }

  window.HealingMindFilesDB = {
    saveFile,
    getFile,
    deleteFile,
    openOrDownloadFile,
    listMetadata
  };
})();
