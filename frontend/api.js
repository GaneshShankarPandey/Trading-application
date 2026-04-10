const API = 'http://localhost:8080';

// Theme toggle
function toggleTheme() {
    const html = document.documentElement;
    const isDark = html.getAttribute('data-theme') === 'dark';
    html.setAttribute('data-theme', isDark ? 'light' : 'dark');
    document.querySelector('.theme-toggle').textContent = isDark ? '☀️ Light' : '🌙 Dark';
}

// Format currency
function fmt(n) { return '$' + parseFloat(n).toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2}); }

// Load balance
async function loadBalance() {
    const res = await fetch(`${API}/balance`);
    const data = await res.json();
    const els = document.querySelectorAll('#balance');
    els.forEach(el => el.textContent = fmt(data.balance));
}

// Add money
async function addMoney() {
    const amount = parseFloat(document.getElementById('add-amount').value);
    if (!amount || amount <= 0) return;
    await fetch(`${API}/balance/add`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({amount})
    });
    loadBalance();
    document.getElementById('add-amount').value = '';
}

// Fetch all trades
async function fetchTrades() {
    const res = await fetch(`${API}/trades`);
    return await res.json();
}

// Submit trade
async function submitTrade() {
    const symbol = document.getElementById('symbol').value.toUpperCase();
    const type = document.getElementById('type').value;
    const quantity = parseFloat(document.getElementById('quantity').value);
    const price = parseFloat(document.getElementById('price').value);
    const msg = document.getElementById('trade-msg');

    if (!symbol || !quantity || !price) {
        msg.style.color = 'var(--red)';
        msg.textContent = '⚠️ Please fill all fields.';
        return;
    }

    const res = await fetch(`${API}/trades`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
            symbol, type, quantity, price,
            timestamp: new Date().toISOString().split('T')[0]
        })
    });

    if (res.ok) {
        msg.style.color = 'var(--green)';
        msg.textContent = `✅ ${type.toUpperCase()} ${quantity} ${symbol} @ ${fmt(price)}`;
        loadBalance();
        loadRecentTrades();
        loadPortfolioChart();
    } else {
        const err = await res.json();
        msg.style.color = 'var(--red)';
        msg.textContent = `❌ ${err.error}`;
    }
}

// Cost preview
function setupCostPreview() {
    const qty = document.getElementById('quantity');
    const price = document.getElementById('price');
    const preview = document.getElementById('trade-cost');
    if (!qty || !price || !preview) return;
    const update = () => {
        const cost = parseFloat(qty.value) * parseFloat(price.value);
        preview.textContent = cost > 0 ? `Total cost: ${fmt(cost)}` : '';
    };
    qty.addEventListener('input', update);
    price.addEventListener('input', update);
}

// Load recent trades (for trades page)
async function loadRecentTrades() {
    const trades = await fetchTrades();
    const div = document.getElementById('trades-list');
    if (!div) return;
    if (trades.length === 0) { div.innerHTML = '<p style="color:var(--text2)">No trades yet.</p>'; return; }
    div.innerHTML = trades.slice(0, 5).map(t => `
        <div class="trade-card">
            <div>
                <span class="symbol">${t.symbol}</span>
                <span class="type-${t.type}"> ${t.type.toUpperCase()}</span>
            </div>
            <div class="details">Qty: ${t.quantity} | ${fmt(t.price)}</div>
            <div class="details">${t.timestamp}</div>
        </div>
    `).join('');
}

// Portfolio donut chart
async function loadPortfolioChart() {
    const trades = await fetchTrades();
    const canvas = document.getElementById('portfolioChart');
    if (!canvas) return;
    const symbols = {};
    trades.forEach(t => {
        if (t.type === 'buy') symbols[t.symbol] = (symbols[t.symbol] || 0) + (t.quantity * t.price);
    });
    const labels = Object.keys(symbols);
    const values = Object.values(symbols);
    if (window._portfolioChart) window._portfolioChart.destroy();
    window._portfolioChart = new Chart(canvas, {
        type: 'doughnut',
        data: {
            labels,
            datasets: [{ data: values, backgroundColor: ['#4a9eff','#00d4aa','#ff6b6b','#f7c948','#a78bfa'] }]
        },
        options: { plugins: { legend: { labels: { color: '#e0e0e0' } } } }
    });
}

// Price chart
function showChart(symbol) {
    document.querySelectorAll('.btn-sm').forEach(b => b.classList.remove('active-btn'));
    event.target.classList.add('active-btn');
    const canvas = document.getElementById('priceChart');
    if (!canvas) return;
    const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
    const base = {AAPL:170, GOOGL:140, TSLA:200, MSFT:380}[symbol] || 150;
    const prices = days.map((_, i) => +(base + (Math.random()-0.5)*20).toFixed(2));
    if (window._priceChart) window._priceChart.destroy();
    window._priceChart = new Chart(canvas, {
        type: 'line',
        data: {
            labels: days,
            datasets: [{
                label: symbol,
                data: prices,
                borderColor: '#4a9eff',
                backgroundColor: 'rgba(74,158,255,0.1)',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            plugins: { legend: { labels: { color: '#e0e0e0' } } },
            scales: {
                x: { ticks: { color: '#a0a0b0' }, grid: { color: '#1a1a2e' } },
                y: { ticks: { color: '#a0a0b0' }, grid: { color: '#1a1a2e' } }
            }
        }
    });
}

// Dashboard charts
async function loadDashboard() {
    const trades = await fetchTrades();
    const total = document.getElementById('total-trades');
    const buys = document.getElementById('buy-count');
    const sells = document.getElementById('sell-count');
    if (total) total.textContent = trades.length;
    if (buys) buys.textContent = trades.filter(t => t.type === 'buy').length;
    if (sells) sells.textContent = trades.filter(t => t.type === 'sell').length;

    // Growth chart
    const growthCanvas = document.getElementById('growthChart');
    if (growthCanvas) {
        const labels = trades.slice().reverse().map(t => t.timestamp);
        let running = 10000;
        const values = trades.slice().reverse().map(t => {
            running += t.type === 'sell' ? t.quantity * t.price : -(t.quantity * t.price);
            return +running.toFixed(2);
        });
        if (window._growthChart) window._growthChart.destroy();
        window._growthChart = new Chart(growthCanvas, {
            type: 'line',
            data: {
                labels,
                datasets: [{
                    label: 'Portfolio Value',
                    data: values,
                    borderColor: '#00d4aa',
                    backgroundColor: 'rgba(0,212,170,0.1)',
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                plugins: { legend: { labels: { color: '#e0e0e0' } } },
                scales: {
                    x: { ticks: { color: '#a0a0b0' }, grid: { color: '#1a1a2e' } },
                    y: { ticks: { color: '#a0a0b0' }, grid: { color: '#1a1a2e' } }
                }
            }
        });
    }

    // Donut chart
    const donutCanvas = document.getElementById('donutChart');
    if (donutCanvas) {
        const buyCount = trades.filter(t => t.type === 'buy').length;
        const sellCount = trades.filter(t => t.type === 'sell').length;
        if (window._donutChart) window._donutChart.destroy();
        window._donutChart = new Chart(donutCanvas, {
            type: 'doughnut',
            data: {
                labels: ['Buy', 'Sell'],
                datasets: [{ data: [buyCount, sellCount], backgroundColor: ['#00d4aa', '#ff6b6b'] }]
            },
            options: { plugins: { legend: { labels: { color: '#e0e0e0' } } } }
        });
    }

    // Recent trades on dashboard
    const div = document.getElementById('trades-list');
    if (div) {
        if (trades.length === 0) { div.innerHTML = '<p style="color:var(--text2)">No trades yet.</p>'; return; }
        div.innerHTML = trades.slice(0, 5).map(t => `
            <div class="trade-card">
                <div><span class="symbol">${t.symbol}</span> <span class="type-${t.type}">${t.type.toUpperCase()}</span></div>
                <div class="details">Qty: ${t.quantity} | ${fmt(t.price)}</div>
                <div class="details">${t.timestamp}</div>
            </div>
        `).join('');
    }
}

// History page
let allTrades = [];
async function loadHistory() {
    const tbody = document.getElementById('history-body');
    if (!tbody) return;
    allTrades = await fetchTrades();
    renderHistory(allTrades);
}

function filterTrades(type) {
    document.querySelectorAll('.btn-sm').forEach(b => b.classList.remove('active-btn'));
    event.target.classList.add('active-btn');
    renderHistory(type === 'all' ? allTrades : allTrades.filter(t => t.type === type));
}

function renderHistory(trades) {
    const tbody = document.getElementById('history-body');
    if (!tbody) return;
    if (trades.length === 0) { tbody.innerHTML = '<tr><td colspan="7" style="color:var(--text2);text-align:center">No trades found.</td></tr>'; return; }
    tbody.innerHTML = trades.map((t, i) => `
        <tr>
            <td>${i + 1}</td>
            <td><strong>${t.symbol}</strong></td>
            <td><span class="badge-${t.type}">${t.type.toUpperCase()}</span></td>
            <td>${t.quantity}</td>
            <td>${fmt(t.price)}</td>
            <td>${fmt(t.quantity * t.price)}</td>
            <td>${t.timestamp}</td>
        </tr>
    `).join('');
}

// Init
loadBalance();
setupCostPreview();
loadRecentTrades();
loadPortfolioChart();
showChart && document.getElementById('priceChart') && showChart('AAPL');
loadDashboard();
loadHistory();