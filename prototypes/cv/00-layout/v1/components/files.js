(() => {
  function withFile(mode, operation) {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('cv-editorial-attachments', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('files');
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const db = request.result;
        const transaction = db.transaction('files', mode);
        const result = operation(transaction.objectStore('files'));
        transaction.oncomplete = () => { db.close(); resolve(result.result); };
        transaction.onabort = () => { db.close(); reject(transaction.error); };
      };
    });
  }
  window.CVFiles = {
    save: (id, file) => withFile('readwrite', store => store.put(file, id)),
    read: id => withFile('readonly', store => store.get(id)),
    remove: id => withFile('readwrite', store => store.delete(id)),
  };
})();
