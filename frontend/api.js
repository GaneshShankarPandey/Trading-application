const API = 'http://localhost:8080';

async function fetchTrades() {
    const res = await fetch(`${API}/trades`);
    const trades = await res.json();
    const div = document.getElementById('trades-list');
    if (trades.length === 0) {
        div.innerHTML = '<p>No trades yet.</p>';
        return;
    }
    div.innerHTML = trades.map(t => `
        <div class="trade-card">
            <strong>${t.symbol}</strong> — ${t.type.toUpperCase()}
            <br>Qty: ${t.quantity} | Price: $${t.price}
            <br><small>${t.timestamp}</small>
        </div>
    `).join('');
}

async function submitTrade() {
    const trade = {
        symbol: document.getElementById('symbol').value,
        type: document.getElementById('type').value,
        quantity: parseFloat(document.getElementById('quantity').value),
        price: parseFloat(document.getElementById('price').value),
        timestamp: new Date().toISOString().split('T')[0]
    };
    await fetch(`${API}/trades`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(trade)
    });
    fetchTrades();
}

fetchTrades();