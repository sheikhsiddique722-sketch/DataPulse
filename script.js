  // ===== HEATMAP =====
  const heatmap = document.getElementById('heatmap');
  const days = ['MON','TUE','WED','THU','FRI','SAT','SUN'];
  function intensity(day, hour) {
    let base = 0;
    if (hour < 6) base = 0.05 + Math.random()*0.1;
    else if (hour < 9) base = 0.15 + Math.random()*0.15;
    else if (hour < 12) base = 0.4 + Math.random()*0.2;
    else if (hour < 17) base = 0.65 + Math.random()*0.25;
    else if (hour < 21) base = 0.45 + Math.random()*0.2;
    else base = 0.15 + Math.random()*0.15;
    if (day === 5 || day === 6) base *= 0.55;
    if (day === 1 && hour === 14) base = 1;
    return Math.min(1, base);
  }
  function colorFor(v) {
    if (v < 0.15) return 'rgba(0,229,209,0.05)';
    if (v < 0.35) return 'rgba(0,229,209,0.18)';
    if (v < 0.55) return 'rgba(0,229,209,0.35)';
    if (v < 0.78) return 'rgba(0,229,209,0.6)';
    return 'rgba(0,229,209,0.9)';
  }
  if (heatmap) {
    days.forEach((d, di) => {
      const label = document.createElement('div');
      label.className = 'heat-label';
      label.textContent = d;
      heatmap.appendChild(label);
      for (let h = 0; h < 24; h++) {
        const cell = document.createElement('div');
        cell.className = 'heat-cell';
        const v = intensity(di, h);
        cell.style.background = colorFor(v);
        cell.title = `${d} ${String(h).padStart(2,'0')}:00 — ${Math.round(v*100)}%`;
        heatmap.appendChild(cell);
      }
    });
  }

  // ===== CLOCK =====
  function pad(n) { return String(n).padStart(2,'0'); }
  function updateClock() {
    const now = new Date();
    const u = now.toISOString().substring(11, 19);
    document.querySelectorAll('.live-badge').forEach(b => {
      if (b.textContent.includes('UTC')) b.innerHTML = '<div class="dot"></div> LIVE · UTC ' + u;
    });
  }
  setInterval(updateClock, 1000);

  // ===== LIVE STREAM TICKER =====
  const streamMessages = [
    { tag: 'DEAL', tagClass: '', msg: 'New subscription · Cobalt Systems', src: 'stripe', val: '+$8,900', type: 'deal' },
    { tag: 'USER', tagClass: '', msg: 'PLG signup · referral channel', src: 'organic', val: 'cohort-E', type: 'user' },
    { tag: 'SYS',  tagClass: '', msg: 'Forecast updated · revenue model', src: 'pulse-ai', val: 'v2.4.2', type: 'sys' },
    { tag: 'DEAL', tagClass: '', msg: 'Renewal · Aperture Labs', src: 'stripe', val: '+$31,200', type: 'deal' },
    { tag: 'SLA',  tagClass: 'warn', msg: 'Queue depth elevated · ingest-worker', src: 'us-east-1', val: '12k msgs', type: 'sla' },
    { tag: 'ALERT',tagClass: 'err',  msg: 'Anomaly · checkout latency p95', src: 'pulse-ai', val: 'conf 87%', type: 'alert' },
    { tag: 'DEAL', tagClass: '', msg: 'Enterprise expansion · Vespera Inc.', src: 'salesforce', val: '+$94,000', type: 'deal' },
    { tag: 'USER', tagClass: '', msg: 'Onboarding complete · Nexus Corp', src: 'internal', val: 'tier-2', type: 'user' },
  ];

  function addStreamRow(containerId, m, maxRows) {
    const stream = document.getElementById(containerId);
    if (!stream) return;
    const now = new Date();
    const t = `${pad(now.getUTCHours())}:${pad(now.getUTCMinutes())}:${pad(now.getUTCSeconds())}`;
    const row = document.createElement('div');
    row.className = 'stream-row';
    row.dataset.type = m.type || '';
    row.style.opacity = '0';
    row.style.transition = 'opacity 0.4s';
    row.innerHTML = `<span class="stream-time">${t}</span><span class="stream-msg"><span class="tag ${m.tagClass}">${m.tag}</span>${m.msg}</span><span class="stream-source">${m.src}</span><span class="stream-value">${m.val}</span>`;
    stream.insertBefore(row, stream.firstChild);
    requestAnimationFrame(() => row.style.opacity = '1');
    if (stream.children.length > maxRows) stream.removeChild(stream.lastChild);
    applyStreamFilter();
  }

  function tick() {
    const m = streamMessages[Math.floor(Math.random() * streamMessages.length)];
    addStreamRow('stream', m, 8);
    addStreamRow('stream-full', m, 30);
  }
  setInterval(tick, 4500);

  // ===== SPA ROUTER =====
  function navigate(page) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    const target = document.getElementById('page-' + page);
    if (target) target.classList.add('active');

    document.querySelectorAll('.nav a').forEach(a => a.classList.toggle('active', a.dataset.page === page));
    document.querySelectorAll('.sidebar-item').forEach(item => item.classList.toggle('active', item.dataset.page === page));
  }

  document.querySelectorAll('.nav a[data-page]').forEach(a => {
    a.addEventListener('click', e => { e.preventDefault(); navigate(a.dataset.page); });
  });
  document.querySelectorAll('.sidebar-item[data-page]').forEach(item => {
    item.addEventListener('click', () => navigate(item.dataset.page));
  });

  // ===== CHIP GROUPS (radio toggle) =====
  document.addEventListener('click', e => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    const group = chip.dataset.group;
    if (group) {
      chip.closest('.card-actions, .card, .page')
        .querySelectorAll(`.chip[data-group="${group}"]`)
        .forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
    } else {
      const parent = chip.closest('.card-actions');
      if (parent) {
        parent.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
      }
    }
  });

  // ===== STREAM FILTER =====
  let currentStreamFilter = 'all';
  document.getElementById('streamFilterChips')?.addEventListener('click', e => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    currentStreamFilter = chip.dataset.filter || 'all';
    applyStreamFilter();
  });
  function applyStreamFilter() {
    document.querySelectorAll('#stream-full .stream-row').forEach(row => {
      const type = row.dataset.type || '';
      row.style.display = (currentStreamFilter === 'all' || type === currentStreamFilter) ? '' : 'none';
    });
  }

  // ===== TIME RANGE DROPDOWN =====
  const rangeBtn = document.getElementById('rangeBtn');
  const rangeMenu = document.getElementById('rangeMenu');
  rangeBtn?.addEventListener('click', e => { e.stopPropagation(); rangeMenu.classList.toggle('open'); });
  rangeMenu?.querySelectorAll('.dropdown-item').forEach(item => {
    item.addEventListener('click', () => {
      rangeMenu.querySelectorAll('.dropdown-item').forEach(i => i.classList.remove('active'));
      item.classList.add('active');
      const svgEl = rangeBtn.querySelector('svg');
      const textNode = Array.from(rangeBtn.childNodes).find(n => n.nodeType === 3 && n.textContent.trim());
      if (textNode) textNode.textContent = ' ' + item.textContent;
      rangeMenu.classList.remove('open');
      showToast(`Range set to: ${item.textContent}`, 'success');
    });
  });

  // ===== NEW REPORT MODAL =====
  document.getElementById('newReportBtn')?.addEventListener('click', () => openModal('reportOverlay'));
  document.getElementById('newReportBtn2')?.addEventListener('click', () => openModal('reportOverlay'));

  function openModal(id) { document.getElementById(id).classList.add('open'); }
  function closeModal(id) { document.getElementById(id).classList.remove('open'); }

  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', e => { if (e.target === overlay) overlay.classList.remove('open'); });
  });

  // ===== SEARCH =====
  const searchItems = [
    { icon: '▤', label: 'Overview', sub: 'Dashboard · live', page: 'overview' },
    { icon: '⟳', label: 'Event Streams', sub: 'Live production events', page: 'streams' },
    { icon: '◉', label: 'Cohorts', sub: '12 active cohorts', page: 'cohorts' },
    { icon: '⊕', label: 'Intelligence Models', sub: '8 active ML models', page: 'models' },
    { icon: '☰', label: 'Reports', sub: '12 reports · 8 scheduled', page: 'reports' },
    { icon: '⌘', label: 'Integrations', sub: '6 connected sources', page: 'integrations' },
    { icon: '$', label: 'Revenue Breakdown', sub: 'MRR · ARR · by tier', page: 'revenue' },
    { icon: '◈', label: 'Forecasts', sub: 'MRR · Churn · Net ARR', page: 'forecasts' },
    { icon: '⚠', label: 'Anomalies', sub: '3 active anomalies', page: 'anomalies' },
    { icon: '✦', label: 'Pulse AI', sub: 'Ask your data anything', page: 'pulse-ai' },
  ];

  function renderSearch(query) {
    const results = document.getElementById('searchResults');
    const q = query.toLowerCase();
    const filtered = q ? searchItems.filter(i => i.label.toLowerCase().includes(q) || i.sub.toLowerCase().includes(q)) : searchItems;
    results.innerHTML = filtered.map(item => `
      <div class="search-result-item" data-page="${item.page}">
        <div class="search-result-icon">${item.icon}</div>
        <div><div class="search-result-label">${item.label}</div><div class="search-result-sub">${item.sub}</div></div>
      </div>`).join('') || '<div style="padding:20px;text-align:center;color:var(--text-low);font-size:13px">No results found</div>';

    results.querySelectorAll('.search-result-item').forEach(el => {
      el.addEventListener('click', () => {
        closeModal('searchOverlay');
        navigate(el.dataset.page);
      });
    });
  }

  document.getElementById('searchBar')?.addEventListener('click', () => {
    openModal('searchOverlay');
    setTimeout(() => { document.getElementById('searchInput')?.focus(); renderSearch(''); }, 50);
  });

  document.getElementById('searchInput')?.addEventListener('input', e => renderSearch(e.target.value));

  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      openModal('searchOverlay');
      setTimeout(() => { document.getElementById('searchInput').focus(); renderSearch(''); }, 50);
    }
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open'));
      document.querySelectorAll('.dropdown-menu.open, .notif-panel.open').forEach(d => d.classList.remove('open'));
    }
  });

  // ===== NOTIFICATIONS =====
  document.getElementById('notifBtn')?.addEventListener('click', e => {
    e.stopPropagation();
    document.getElementById('notifPanel').classList.toggle('open');
    document.getElementById('notifBtn').querySelector('.dot')?.remove();
  });

  // ===== SETTINGS =====
  document.getElementById('settingsBtn')?.addEventListener('click', () => showToast('Settings panel coming soon', 'info'));

  // ===== ANOMALY FILTER =====
  document.querySelectorAll('#page-anomalies .card-actions .chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const filter = chip.textContent.trim().toLowerCase();
      document.querySelectorAll('.anomaly-row').forEach(row => {
        const badge = row.querySelector('.badge-status');
        if (!badge) return;
        if (filter === 'all') { row.style.display = ''; return; }
        if (filter === 'active') { row.style.display = badge.classList.contains('error') || badge.classList.contains('warn') ? '' : 'none'; }
        if (filter === 'resolved') { row.style.display = badge.classList.contains('idle') ? '' : 'none'; }
      });
    });
  });

  // ===== CLOSE DROPDOWNS ON OUTSIDE CLICK =====
  document.addEventListener('click', () => {
    rangeMenu?.classList.remove('open');
    document.getElementById('notifPanel')?.classList.remove('open');
  });

  // ===== INSIGHT CLICK =====
  document.querySelectorAll('.insight').forEach(ins => {
    ins.addEventListener('click', () => {
      const tag = ins.querySelector('.insight-tag')?.textContent || 'Insight';
      showToast(`Opening detail: ${tag.trim()}`, 'info');
    });
  });

  // ===== FUNNEL STEP CLICK =====
  document.querySelectorAll('.funnel-step').forEach(step => {
    step.addEventListener('click', () => {
      const name = step.querySelector('.funnel-name')?.textContent || 'Step';
      showToast(`Drilling into: ${name}`, 'info');
    });
  });

  // ===== KPI CLICK =====
  document.querySelectorAll('.kpi').forEach(kpi => {
    kpi.addEventListener('click', () => {
      const label = kpi.querySelector('.kpi-label span')?.textContent || 'Metric';
      showToast(`Opening detail for: ${label}`, 'info');
    });
  });

  // ===== CHAT (Pulse AI) =====
  const chatResponses = [
    'Analysing your streams now… Based on current data, I can see a clear pattern forming. Let me break this down with specific numbers from your live feeds.',
    'Great question. Looking at the last 24 hours across all 247 streams, here\'s what stands out: the signal is statistically significant at p < 0.01 with 91% confidence.',
    'I\'ve cross-referenced this against your historical baseline. The current trajectory is <strong style="color:var(--plasma)">14.3% above</strong> the 30-day moving average — a strong positive signal.',
    'Interesting pattern. I\'m detecting a correlation between EMEA expansion deals and this metric. The relationship has strengthened over the last 7 days.',
    'Based on your pipeline data and current conversion rates, my model projects this will resolve within the next <strong style="color:var(--plasma)">2–4 hours</strong> without intervention.',
  ];

  function sendChat(message) {
    const input = document.getElementById('chatInput');
    const messages = document.getElementById('chatMessages');
    const text = message || input?.value?.trim();
    if (!text) return;
    if (input) input.value = '';

    const now = new Date();
    const timeStr = `${pad(now.getUTCHours())}:${pad(now.getUTCMinutes())} UTC`;

    const userBubble = document.createElement('div');
    userBubble.className = 'chat-bubble user';
    userBubble.innerHTML = `<div class="sender">You · just now</div>${text}`;
    messages.appendChild(userBubble);

    const typingBubble = document.createElement('div');
    typingBubble.className = 'chat-bubble ai';
    typingBubble.innerHTML = '<div class="sender">Pulse AI</div><span style="color:var(--text-low)">Thinking…</span>';
    messages.appendChild(typingBubble);
    messages.scrollTop = messages.scrollHeight;

    setTimeout(() => {
      const reply = chatResponses[Math.floor(Math.random() * chatResponses.length)];
      typingBubble.innerHTML = `<div class="sender">Pulse AI · ${timeStr}</div>${reply}`;
      messages.scrollTop = messages.scrollHeight;
    }, 1200);
  }

  document.getElementById('chatSend')?.addEventListener('click', () => sendChat());
  document.getElementById('chatInput')?.addEventListener('keydown', e => { if (e.key === 'Enter') sendChat(); });

  // ===== TOAST =====
  function showToast(msg, type = 'info') {
    const icons = { success: '✓', warn: '⚠', error: '✕', info: '→' };
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<div class="toast-icon">${icons[type] || '→'}</div><div class="toast-msg">${msg}</div>`;
    container.appendChild(toast);
    requestAnimationFrame(() => { requestAnimationFrame(() => toast.classList.add('show')); });
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 400);
    }, 3000);
  }
