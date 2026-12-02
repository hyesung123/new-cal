const HTML = `<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <meta name="mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="default" />
  <meta name="apple-mobile-web-app-title" content="moa 캘린더" />
  <meta name="theme-color" content="#ffffff" />
  <title>moa — 브랜드 행사 & 팝업 캘린더</title>
  <style>
    :root {
      --bg: #f6f7fb;
      --card: #ffffff;
      --text: #111827;
      --muted: #6b7280;
      --line: #e5e7eb;
      --accent: #4f46e5;
      --accent-soft: #eef2ff;
      --popup: #db2777;
      --popup-soft: #fdf2f8;
      --event: #059669;
      --event-soft: #ecfdf5;
    }
    * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Pretendard", "Apple SD Gothic Neo", sans-serif;
      background: var(--bg);
      color: var(--text);
      padding-bottom: env(safe-area-inset-bottom, 24px);
    }
    header {
      position: sticky;
      top: 0;
      z-index: 20;
      background: rgba(255, 255, 255, 0.92);
      backdrop-filter: blur(10px);
      border-bottom: 1px solid var(--line);
      padding: calc(env(safe-area-inset-top, 0px) + 14px) 16px 12px;
    }
    .header-top {
      max-width: 820px;
      margin: 0 auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .logo {
      font-weight: 800;
      font-size: 20px;
      letter-spacing: -0.03em;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .badge-view {
      font-size: 11px;
      font-weight: 600;
      color: var(--accent);
      background: var(--accent-soft);
      padding: 3px 8px;
      border-radius: 999px;
    }
    .updated {
      font-size: 12px;
      color: var(--muted);
      font-weight: 600;
    }
    main {
      max-width: 820px;
      margin: 0 auto;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .filters {
      display: flex;
      gap: 8px;
      overflow-x: auto;
      padding-bottom: 4px;
      scrollbar-width: none;
    }
    .filters::-webkit-scrollbar { display: none; }
    .chip {
      border: 1px solid var(--line);
      background: var(--card);
      color: var(--text);
      border-radius: 999px;
      padding: 7px 14px;
      font-size: 13px;
      font-weight: 600;
      white-space: nowrap;
      cursor: pointer;
    }
    .chip.active {
      background: var(--text);
      color: #fff;
      border-color: var(--text);
    }
    .card {
      background: var(--card);
      border: 1px solid var(--line);
      border-radius: 18px;
      padding: 16px;
      box-shadow: 0 2px 10px rgba(17, 24, 39, 0.03);
    }
    .cal-nav {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 14px;
    }
    .cal-title {
      font-size: 17px;
      font-weight: 700;
    }
    .nav-btns {
      display: flex;
      gap: 6px;
    }
    .icon-btn {
      border: 1px solid var(--line);
      background: #fff;
      border-radius: 10px;
      padding: 6px 11px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
    .weekdays, .days {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      text-align: center;
    }
    .weekdays div {
      font-size: 12px;
      font-weight: 600;
      color: var(--muted);
      padding-bottom: 8px;
    }
    .weekdays div:first-child { color: #ef4444; }
    .weekdays div:last-child { color: #3b82f6; }
    .day {
      min-height: 54px;
      padding: 6px 2px;
      border-radius: 12px;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      border: 1.5px solid transparent;
    }
    .day.muted { opacity: 0.32; }
    .day.selected {
      background: var(--accent-soft);
      border-color: var(--accent);
    }
    .day-num {
      font-size: 13px;
      font-weight: 600;
      width: 24px;
      height: 24px;
      line-height: 24px;
      border-radius: 999px;
    }
    .day.today .day-num {
      background: var(--text);
      color: #fff;
    }
    .dots {
      display: flex;
      gap: 3px;
      flex-wrap: wrap;
      justify-content: center;
      max-width: 34px;
    }
    .dot {
      width: 6px;
      height: 6px;
      border-radius: 999px;
      background: var(--event);
    }
    .dot.popup { background: var(--popup); }
    .section-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 12px;
      gap: 8px;
    }
    .section-title {
      font-size: 15px;
      font-weight: 700;
    }
    .event-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .event-item {
      border: 1px solid var(--line);
      border-radius: 14px;
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      text-decoration: none;
      color: inherit;
      background: #fff;
    }
    .event-meta {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px;
      font-size: 12px;
    }
    .tag {
      font-weight: 700;
      padding: 3px 8px;
      border-radius: 6px;
    }
    .tag.popup { background: var(--popup-soft); color: var(--popup); }
    .tag.event { background: var(--event-soft); color: var(--event); }
    .tag.discount { background: #fef3c7; color: #b45309; }
    .brand-name {
      font-weight: 700;
      color: var(--text);
    }
    .event-title {
      font-size: 15px;
      font-weight: 700;
      line-height: 1.4;
    }
    .event-sub {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 12px;
      color: var(--muted);
    }
    .link-hint {
      color: var(--accent);
      font-weight: 600;
    }
    .empty {
      text-align: center;
      padding: 28px 12px;
      color: var(--muted);
      font-size: 14px;
    }
  </style>
</head>
<body>
  <header>
    <div class="header-top">
      <div class="logo">moa <span class="badge-view">일정 캘린더</span></div>
      <div class="updated" id="updatedAt">불러오는 중...</div>
    </div>
  </header>

  <main>
    <div class="filters" id="brandFilters"></div>

    <section class="card">
      <div class="cal-nav">
        <div class="cal-title" id="calTitle"></div>
        <div class="nav-btns">
          <button class="icon-btn" id="prevMonth">이전</button>
          <button class="icon-btn" id="todayBtn">오늘</button>
          <button class="icon-btn" id="nextMonth">다음</button>
        </div>
      </div>
      <div class="weekdays">
        <div>일</div><div>월</div><div>화</div><div>수</div><div>목</div><div>금</div><div>토</div>
      </div>
      <div class="days" id="calDays"></div>
    </section>

    <section class="card">
      <div class="section-head">
        <div class="section-title" id="listTitle">다가오는 확정 일정</div>
        <div class="nav-btns">
          <button class="icon-btn" id="toggleAllPeriodBtn">전체 일정 보기</button>
          <button class="icon-btn" id="showAllBtn" style="display:none;">날짜 해제</button>
        </div>
      </div>
      <div class="event-list" id="eventList"></div>
    </section>
  </main>

  <script>
    const state = {
      brands: [],
      events: [],
      selectedBrand: "ALL",
      selectedDate: "",
      showPast: false,
      viewYear: new Date().getFullYear(),
      viewMonth: new Date().getMonth(),
    };

    function todayKey() {
      const now = new Date();
      return \`\${now.getFullYear()}-\${String(now.getMonth() + 1).padStart(2, "0")}-\${String(now.getDate()).padStart(2, "0")}\`;
    }

    function filteredEvents() {
      return state.events.filter(ev => state.selectedBrand === "ALL" || ev.brandName === state.selectedBrand);
    }

    function renderFilters() {
      const root = document.getElementById("brandFilters");
      const names = ["ALL", ...new Set(state.brands.map(b => b.name).filter(Boolean))];
      root.innerHTML = names.map(name => {
        const label = name === "ALL" ? \`전체 브랜드 (\${state.brands.length})\` : name;
        const active = state.selectedBrand === name ? "active" : "";
        return \`<button class="chip \${active}" data-brand="\${name.replace(/"/g, "&quot;")}">\${label}</button>\`;
      }).join("");
      root.querySelectorAll(".chip").forEach(btn => {
        btn.onclick = () => {
          state.selectedBrand = btn.dataset.brand;
          renderFilters();
          renderCalendar();
          renderEvents();
        };
      });
    }

    function renderCalendar() {
      const { viewYear: y, viewMonth: m } = state;
      document.getElementById("calTitle").textContent = \`\${y}년 \${m + 1}월\`;
      const firstDay = new Date(y, m, 1).getDay();
      const lastDate = new Date(y, m + 1, 0).getDate();
      const prevLast = new Date(y, m, 0).getDate();
      const events = filteredEvents();
      const byDate = new Map();
      for (const ev of events) {
        if (!byDate.has(ev.date)) byDate.set(ev.date, []);
        byDate.get(ev.date).push(ev);
      }

      const today = todayKey();
      const cells = [];
      for (let i = firstDay - 1; i >= 0; i--) {
        cells.push(\`<div class="day muted"><span class="day-num">\${prevLast - i}</span></div>\`);
      }
      for (let d = 1; d <= lastDate; d++) {
        const key = \`\${y}-\${String(m + 1).padStart(2, "0")}-\${String(d).padStart(2, "0")}\`;
        const list = byDate.get(key) || [];
        const dots = list.slice(0, 4).map(ev => \`<span class="dot \${ev.type === "popup" ? "popup" : ""}"></span>\`).join("");
        const cls = ["day", key === today ? "today" : "", key === state.selectedDate ? "selected" : ""].filter(Boolean).join(" ");
        cells.push(\`<div class="\${cls}" data-date="\
