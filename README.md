# fun-games
<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>benim.fun - İnteraktif Mini Oyunlar</title>
  <style>
    :root {
      --bg: #f1f2f6;
      --card: #ffffff;
      --text: #222;
      --muted: #666;
      --accent: #2ecc71;
      --danger: #e74c3c;
      --primary: #3742fa;
    }

    * {
      box-sizing: border-box;
      -webkit-tap-highlight-color: transparent;
      user-select: none;
    }

    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      padding-bottom: 40px;
    }

    header {
      background: var(--card);
      padding: 20px;
      text-align: center;
      box-shadow: 0 2px 10px rgba(0,0,0,0.05);
      position: sticky;
      top: 0;
      z-index: 10;
    }

    header h1 {
      margin: 0;
      font-size: 28px;
      letter-spacing: -1px;
      cursor: pointer;
    }

    header p {
      margin: 4px 0 0;
      color: var(--muted);
      font-size: 14px;
    }

    .container {
      max-width: 960px;
      margin: 24px auto;
      padding: 0 16px;
    }

    /* Ana Menü Kartları */
    .grid-menu {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 18px;
    }

    .menu-card {
      background: var(--card);
      border-radius: 16px;
      padding: 28px 20px;
      text-align: center;
      box-shadow: 0 4px 12px rgba(0,0,0,0.05);
      cursor: pointer;
      transition: transform 0.15s ease;
    }

    .menu-card:active {
      transform: scale(0.97);
    }

    .menu-card .emoji {
      font-size: 48px;
      margin-bottom: 10px;
    }

    .menu-card h2 {
      margin: 0 0 8px;
      font-size: 22px;
    }

    .menu-card p {
      margin: 0;
      color: var(--muted);
      font-size: 14px;
    }

    /* Oyun Ekranları */
    .screen {
      display: none;
    }

    .screen.active {
      display: block;
    }

    .back-btn {
      background: var(--card);
      border: none;
      padding: 10px 18px;
      border-radius: 10px;
      font-size: 15px;
      font-weight: 600;
      cursor: pointer;
      margin-bottom: 16px;
      box-shadow: 0 2px 6px rgba(0,0,0,0.06);
    }

    /* Harcama Oyunu */
    .balance-bar {
      background: linear-gradient(135deg, #2ecc71, #27ae60);
      color: #fff;
      text-align: center;
      padding: 22px;
      border-radius: 14px;
      font-size: 32px;
      font-weight: 800;
      position: sticky;
      top: 90px;
      z-index: 9;
      box-shadow: 0 6px 16px rgba(46,204,113,0.25);
      margin-bottom: 20px;
    }

    .shop-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 14px;
    }

    .item-card {
      background: var(--card);
      border-radius: 14px;
      padding: 18px;
      text-align: center;
      box-shadow: 0 3px 10px rgba(0,0,0,0.04);
    }

    .item-emoji {
      font-size: 46px;
      margin-bottom: 6px;
    }

    .item-name {
      font-weight: 700;
      font-size: 17px;
      margin-bottom: 4px;
    }

    .item-price {
      color: #27ae60;
      font-weight: 700;
      margin-bottom: 12px;
      font-size: 15px;
    }

    .controls {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 6px;
      align-items: center;
    }

    .btn-sell, .btn-buy {
      border: none;
      padding: 10px;
      border-radius: 8px;
      font-weight: 700;
      font-size: 14px;
      cursor: pointer;
    }

    .btn-buy {
      background: var(--accent);
      color: #fff;
    }

    .btn-buy:disabled {
      background: #dfe4ea;
      color: #999;
    }

    .btn-sell {
      background: var(--danger);
      color: #fff;
    }

    .btn-sell:disabled {
      background: #f1f2f6;
      color: #aaa;
    }

    .item-qty {
      font-weight: 700;
      font-size: 16px;
    }

    /* Tıklama Oyunu */
    .clicker-box {
      background: var(--card);
      border-radius: 16px;
      padding: 36px 20px;
      text-align: center;
      box-shadow: 0 4px 12px rgba(0,0,0,0.05);
    }

    .tap-btn {
      width: 220px;
      height: 220px;
      border-radius: 50%;
      border: none;
      background: var(--primary);
      color: #fff;
      font-size: 28px;
      font-weight: 800;
      margin: 24px auto;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 10px 25px rgba(55,66,250,0.35);
      cursor: pointer;
      transition: transform 0.06s;
    }

    .tap-btn:active {
      transform: scale(0.92);
    }

    .stats {
      display: flex;
      justify-content: center;
      gap: 32px;
      font-size: 20px;
      font-weight: 700;
    }
  </style>
</head>
<body>

  <header>
    <h1 onclick="showScreen('menu')">benim.fun</h1>
    <p>Küçük, garip ve eğlenceli interaktif deneyler</p>
  </header>

  <div class="container">
    <!-- ANA MENÜ -->
    <div id="menu" class="screen active">
      <div class="grid-menu">
        <div class="menu-card" onclick="showScreen('spend')">
          <div class="emoji">💸</div>
          <h2>100 Milyar TL Harca</h2>
          <p>Bu kadar paran olsaydı nasıl bitirirdin?</p>
        </div>

        <div class="menu-card" onclick="showScreen('clicker')">
          <div class="emoji">👆</div>
          <h2>10 Saniye Tıklama Testi</h2>
          <p>iPad ekranına 10 saniyede kaç kez basabilirsin?</p>
        </div>
      </div>
    </div>

    <!-- OYUN 1: HARCAMA SİMÜLATÖRÜ -->
    <div id="spend" class="screen">
      <button class="back-btn" onclick="showScreen('menu')">← Menüye Dön</button>
      <div class="balance-bar" id="balanceDisplay">100.000.000.000 ₺</div>
      <div class="shop-grid" id="shopGrid"></div>
    </div>

    <!-- OYUN 2: TIKLAMA TESTİ -->
    <div id="clicker" class="screen">
      <button class="back-btn" onclick="showScreen('menu')">← Menüye Dön</button>
      <div class="clicker-box">
        <div class="stats">
          <div>⏱ Süre: <span id="timeLeft">10.0</span>s</div>
          <div>🔥 Tıklama: <span id="tapCount">0</span></div>
        </div>
        <button class="tap-btn" id="tapBtn" onclick="handleTap()">DOKUN!</button>
        <p id="clickerResult" style="font-size: 18px; font-weight: 600; color: #555;">Başlamak için daireye dokun.</p>
        <button class="back-btn" style="margin-top: 10px;" onclick="resetClicker()">Sıfırla</button>
      </div>
    </div>
  </div>

  <script>
    // Ekran geçişi
    function showScreen(id) {
      document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
      document.getElementById(id).classList.add('active');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // --- OYUN 1: HARCAMA SİMÜLATÖRÜ ---
    let balance = 100000000000;
    const items = [
      { id: 1, name: "Simit & Çay", price: 50, emoji: "🥯", qty: 0 },
      { id: 2, name: "Oyun Konsolu", price: 25000, emoji: "🎮", qty: 0 },
      { id: 3, name: "Son Model Telefon", price: 95000, emoji: "📱", qty: 0 },
      { id: 4, name: "Spor Araba", price: 15000000, emoji: "🏎️", qty: 0 },
      { id: 5, name: "Boğazda Yalı", price: 450000000, emoji: "🏰", qty: 0 },
      { id: 6, name: "Özel Jet", price: 1800000000, emoji: "🛩️", qty: 0 },
      { id: 7, name: "Futbol Kulübü", price: 12000000000, emoji: "⚽", qty: 0 },
      { id: 8, name: "Özel Ada", price: 25000000000, emoji: "🏝️", qty: 0 }
    ];

    function formatTL(num) {
      return num.toLocaleString('tr-TR') + " ₺";
    }

    function renderShop() {
      document.getElementById('balanceDisplay').textContent = formatTL(balance);
      const grid = document.getElementById('shopGrid');
      grid.innerHTML = items.map(item => `
        <div class="item-card">
          <div class="item-emoji">${item.emoji}</div>
          <div class="item-name">${item.name}</div>
          <div class="item-price">${formatTL(item.price)}</div>
          <div class="controls">
            <button class="btn-sell" onclick="sellItem(${item.id})" ${item.qty === 0 ? 'disabled' : ''}>Sat</button>
            <div class="item-qty">${item.qty}</div>
            <button class="btn-buy" onclick="buyItem(${item.id})" ${balance < item.price ? 'disabled' : ''}>Al</button>
          </div>
        </div>
      `).join('');
    }

    function buyItem(id) {
      const item = items.find(i => i.id === id);
      if (balance >= item.price) {
        balance -= item.price;
        item.qty++;
        renderShop();
      }
    }

    function sellItem(id) {
      const item = items.find(i => i.id === id);
      if (item.qty > 0) {
        balance += item.price;
        item.qty--;
        renderShop();
      }
    }

    renderShop();

    // --- OYUN 2: TIKLAMA TESTİ ---
    let taps = 0;
    let timeRemaining = 10.0;
    let timer = null;
    let finished = false;

    function handleTap() {
      if (finished) return;
      if (!timer) {
        timer = setInterval(() => {
          timeRemaining -= 0.1;
          if (timeRemaining <= 0) {
            timeRemaining = 0;
            clearInterval(timer);
            timer = null;
            finished = true;
            const cps = (taps / 10).toFixed(1);
            document.getElementById('tapBtn').textContent = "BİTTİ!";
            document.getElementById('clickerResult').textContent = `Harika! Saniyede ${cps} tıklama yaptın.`;
          }
          document.getElementById('timeLeft').textContent = timeRemaining.toFixed(1);
        }, 100);
      }
      taps++;
      document.getElementById('tapCount').textContent = taps;
    }

    function resetClicker() {
      clearInterval(timer);
      timer = null;
      taps = 0;
      timeRemaining = 10.0;
      finished = false;
      document.getElementById('tapCount').textContent = "0";
      document.getElementById('timeLeft').textContent = "10.0";
      document.getElementById('tapBtn').textContent = "DOKUN!";
      document.getElementById('clickerResult').textContent = "Başlamak için daireye dokun.";
    }
  </script>
</body>
</html>
