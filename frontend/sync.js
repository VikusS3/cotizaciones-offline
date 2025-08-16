async function trySync() {
  if (!navigator.onLine) return;

  // 1) Pull
  const lastSync =
    (await db.meta.get("lastSync"))?.value || "1970-01-01T00:00:00Z";
  const res = await fetch(
    `http://localhost/cotizaciones-offline/backend/api.php?updated_since=${encodeURIComponent(
      lastSync
    )}`
  );
  const { data, serverTime } = await res.json();
  for (const q of data) {
    const local = await db.quotes.get(q.id);
    if (!local || new Date(q.last_modified) > new Date(local.last_modified)) {
      await db.quotes.put(q);
    }
  }
  await db.meta.put({ key: "lastSync", value: serverTime });

  // 2) Push
  const ops = await db.outbox.orderBy("createdAt").toArray();
  for (const op of ops) {
    try {
      const r = await fetch(
        "http://localhost/cotizaciones-offline/backend/api.php",
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(op.payload),
        }
      );
      if (r.status === 409) {
        const serverCopy = await r.json();
        await db.quotes.put(serverCopy);
        await db.outbox.delete(op._pk);
        continue;
      }
      const saved = await r.json();
      await db.quotes.put(saved);
      await db.outbox.delete(op._pk);
    } catch (err) {
      console.error("Error sync", err);
    }
  }
}
window.addEventListener("online", trySync);
