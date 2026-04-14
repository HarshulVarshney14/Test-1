// -- indexeddb.ts (or at top of your file) --

/**
 * Retrieves the value for `whatsAppUserId` from IndexedDB.
 * @returns Promise<string|null> the stored ID, or null if not found.
 */
export default function getWhatsAppUserId(): Promise<string | null> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("MyAppDB", 1);

    request.onupgradeneeded = (event) => {
      // If the DB/schema doesn’t exist yet, create it
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains("settings")) {
        db.createObjectStore("settings", { keyPath: "key" });
      }
    };

    request.onsuccess = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      const tx = db.transaction("settings", "readonly");
      const store = tx.objectStore("settings");
      const getReq = store.get("whatsAppUserId");

      getReq.onsuccess = () => {
        const record = getReq.result as
          | { key: string; value: string }
          | undefined;
        resolve(record?.value ?? null);
        db.close();
      };

      getReq.onerror = () => {
        reject(getReq.error);
        db.close();
      };
    };

    request.onerror = (event) => {
      reject((event.target as any).error);
    };
  });
}
