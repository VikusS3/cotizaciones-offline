async function renderQuotes() {
  const quotes = await db.quotes.toArray();
  const list = document.getElementById("list");
  list.innerHTML = "";
  quotes.forEach((q) => {
    const li = document.createElement("li");
    li.textContent = `${q.customer_name} - $${q.total} (v${q.version})`;
    list.appendChild(li);
  });
}

document.getElementById("quoteForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const customer = document.getElementById("customer").value;
  const total = parseFloat(document.getElementById("total").value);
  const now = new Date().toISOString();
  const quote = {
    id: uuidv4(),
    customer_name: customer,
    total,
    deleted: 0,
    version: 1,
    last_modified: now,
    created_at: now,
    updated_at: now,
  };

  await db.quotes.put(quote);
  if (navigator.onLine) {
    await fetch("http://localhost/cotizaciones-offline/backend/api.php", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(quote),
    });
  } else {
    await db.outbox.add({
      type: "put",
      entity: "quotes",
      entityId: quote.id,
      payload: quote,
      createdAt: Date.now(),
    });
  }

  renderQuotes();
});

renderQuotes();
trySync();
