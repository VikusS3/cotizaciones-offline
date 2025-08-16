// Inicializamos IndexedDB con Dexie
const db = new Dexie("cotizacionesDB");

db.version(1).stores({
  quotes: "id, last_modified, version, deleted",
  outbox: "++_pk, type, entity, entityId, payload, createdAt",
  meta: "key",
});
