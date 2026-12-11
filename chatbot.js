(function () {
  const EMAIL = 'samir52790@gmail.com';
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  // ---------- markup ----------
  const fab = document.createElement('button');
  fab.className = 'cb-fab'; fab.setAttribute('aria-label', 'Chat with Sameer\'s AI assistant');
  fab.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="4"/><path d="M12 7V3"/><circle cx="12" cy="3" r="1"/><circle cx="8.5" cy="13" r="1.3" fill="currentColor"/><circle cx="15.5" cy="13" r="1.3" fill="currentColor"/><path d="M9 17h6"/></svg><span class="cb-ping"></span>';
  const panel = document.createElement('div');
  panel.className = 'cb-panel'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'AI assistant');
  panel.innerHTML = `
    <div class="cb-head">
      <div class="cb-avatar">&lt;/&gt;</div>
      <div><strong>Sameer's AI Assistant</strong><span><i></i> Online · replies instantly</span></div>
      <button class="cb-close" aria-label="Close">✕</button>
    </div>
    <div class="cb-body"></div>
    <div class="cb-chips"></div>
    <form class="cb-input"><input type="text" placeholder="Ask about my work, skills, projects…" maxlength="500" /><button type="submit" aria-label="Send">➤</button></form>`;
  document.body.append(panel, fab);
  const body = panel.querySelector('.cb-body'), chips = panel.querySelector('.cb-chips');
  const form = panel.querySelector('form'), input = form.querySelector('input');

  // ---------- drag ----------
  const pos = store.get('cb-pos');
  if (pos) { fab.style.left = pos.x + 'px'; fab.style.top = pos.y + 'px'; fab.style.right = 'auto'; fab.style.bottom = 'auto'; }
  let drag = null, moved = false;
  fab.addEventListener('pointerdown', e => { drag = { dx: e.clientX - fab.offsetLeft, dy: e.clientY - fab.offsetTop }; moved = false; fab.setPointerCapture(e.pointerId); });
  fab.addEventListener('pointermove', e => {
    if (!drag) return;
    const x = Math.max(8, Math.min(innerWidth - fab.offsetWidth - 8, e.clientX - drag.dx));
    const y = Math.max(8, Math.min(innerHeight - fab.offsetHeight - 8, e.clientY - drag.dy));
    if (Math.abs(x - fab.offsetLeft) + Math.abs(y - fab.offsetTop) > 3) moved = true;
    Object.assign(fab.style, { left: x + 'px', top: y + 'px', right: 'auto', bottom: 'auto' });
    if (panel.classList.contains('open')) place();
  });
  fab.addEventListener('pointerup', () => { if (drag && moved) store.set('cb-pos', { x: fab.offsetLeft, y: fab.offsetTop }); drag = null; });
  fab.addEventListener('click', () => { if (moved) return; toggle(); });
  panel.querySelector('.cb-close').onclick = () => toggle(false);
  addEventListener('resize', () => panel.classList.contains('open') && place());

  function place() {
    if (innerWidth < 600) { panel.style.cssText = ''; return; }
    const r = fab.getBoundingClientRect(), pw = panel.offsetWidth, ph = panel.offsetHeight;
    let left = r.left + r.width - pw, top = r.top - ph - 14;
    if (left < 8) left = Math.min(r.left, innerWidth - pw - 8);
    if (top < 8) top = Math.min(r.bottom + 14, innerHeight - ph - 8);
    panel.style.left = left + 'px'; panel.style.top = top + 'px';
  }
  function toggle(force) {
    const open = force ?? !panel.classList.contains('open');
    panel.classList.toggle('open', open); fab.classList.toggle('active', open);
    if (open) { place(); if (!body.children.length) greet(); setTimeout(() => input.focus(), 150); }
  }

  // ---------- messages ----------
  const history = [];
  function esc(s) { return s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
  function fmt(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(https?:\/\/[^\s)]+|\b[a-z0-9-]+\.(?:in|com|io)\b)/gi, m => `<a href="${m.startsWith('http') ? m : 'https://' + m}" target="_blank" rel="noopener">${m}</a>`).replace(/\n/g, '<br>'); }
  function add(role, text, html) {
    const d = document.createElement('div'); d.className = 'cb-msg ' + role;
    d.innerHTML = html || fmt(text); body.appendChild(d); body.scrollTop = body.scrollHeight; return d;
  }
  function typing() { const d = add('bot', '', '<span class="cb-dots"><i></i><i></i><i></i></span>'); return d; }
  function setChips(list) {
    chips.innerHTML = '';
    list.forEach(([label, fn]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.onclick = fn; chips.appendChild(b); });
  }
  const mainChips = () => setChips([
    ['📅 Schedule a meeting', startMeeting],
    ['🚀 Your projects', () => ask('What projects have you built?')],
    ['🧠 Tech stack', () => ask('What is your tech stack?')],
    ['💼 Hire Sameer', () => ask('Can I hire you for a project?')],
    ['✉️ Contact', () => ask('How can I contact you?')]
  ]);
  function greet() {
    add('bot', "Hi! 👋 I'm Sameer's AI assistant. Ask me anything about his work, projects and skills — or book a meeting with him.");
    mainChips();
  }

  // ---------- offline knowledge (used when the AI is unavailable) ----------
  const KB = [
    [/project|built|work|portfolio|product/, "Some of Sameer's work:\n• **RightAlly** — AI-first MLM brokerage SaaS (rightally.io)\n• **Zamzy Automation** — lead follow-ups over WhatsApp, email & AI calls (automation.zamzy.in)\n• **AITrade** — AI option signals for NIFTY/BANKNIFTY/SENSEX (aitrade.zamzy.in)\n• **StockMexa** — multi-account copy trading (stockmexa.com)\n• **Credifix**, **LaunchShop**, **Nooryak**, **TEHUB**, Aid Vision, Expert Hub"],
    [/stack|skill|tech|language|framework/, "Sameer works mainly with the **MERN stack** (MongoDB, Express, React, Node) and **PHP** (Laravel, CodeIgniter, MySQL), plus TypeScript, Next.js and Tailwind. On the AI side: Gemini, OpenAI, AI voice calls/IVR and WhatsApp Business API. Fintech: Stripe, Razorpay, Angel One, Zerodha, Dhan, Upstox."],
    [/hire|freelance|available|job|work with|project for|cost|price|quote/, "Yes — Sameer is open to freelance projects, collaborations and full-time roles. Pricing depends on scope, so the best next step is a quick call. Tap **📅 Schedule a meeting** and he'll get back to you."],
    [/contact|email|mail|reach|phone|linkedin|github/, `You can reach Sameer at **${EMAIL}**, on LinkedIn (linkedin.com/in/sameer-ahamath-1b61b525b) or GitHub (github.com/samirahamath). Or tap **📅 Schedule a meeting** right here.`],
    [/zamzy|founder|company|startup/, "Sameer is the **Founder of Zamzy** (Hyderabad), building SaaS tools for automation, AI trading and lending, and **Co-Founder of Credifix**, a loan-against-property and mortgage advisory platform."],
    [/experience|mcs|nit|intern|career/, "Experience: Founder, Zamzy (2026–now) · Co-Founder, Credifix (2026–now) · Frontend Developer at MCS (2025) — MLM e-commerce app with Stripe & Brevo · Intern at NIT Trichy (2024) — Aid Vision with React + TensorFlow.js."],
    [/study|education|degree|college/, "Sameer is pursuing an **M.Sc. in IT** at Bharathidasan University (2025–2027) and holds a **B.Sc. IT** from Jamal Mohamed College, Trichy."],
    [/meet|call|schedule|book|appointment/, "__MEET__"],
    [/^(hi|hello|hey|hai)\b/, "Hey! 👋 What would you like to know about Sameer — his projects, skills, or would you like to book a meeting?"]
  ];
  function offline(q) {
    const s = q.toLowerCase();
    for (const [re, a] of KB) if (re.test(s)) return a;
    return `I can tell you about Sameer's projects, skills, experience or help you book a meeting. For anything else, email him at **${EMAIL}**.`;
  }

  let aiDown = false;
  async function ask(q) {
    add('user', q); history.push({ role: 'user', text: q });
    if (/\b(meet|meeting|schedule|book a call|appointment)\b/i.test(q)) return startMeeting();
    const t = typing();
    let text = '';
    if (!aiDown) {
      try {
        const r = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: history }) });
        if (r.ok) text = (await r.json()).text || ''; else if (r.status === 503 || r.status === 404) aiDown = true;
      } catch (e) { aiDown = true; }
    }
    if (!text) { await new Promise(r => setTimeout(r, 450)); text = offline(q); }
    t.remove();
    if (text === '__MEET__') return startMeeting();
    add('bot', text); history.push({ role: 'model', text });
    mainChips();
  }

  // ---------- meeting flow ----------
  let meeting = null;
  const steps = [
    ['name', "Great, let's set up a meeting with Sameer. 😊 What's your **name**?"],
    ['email', "Thanks! What's your **email** so he can confirm?"],
    ['when', "When works for you? (e.g. *Mon 3 PM IST* or *tomorrow evening*)"],
    ['topic', "Last one — what would you like to discuss?"]
  ];
  function startMeeting() {
    meeting = { i: 0, data: {} };
    add('bot', steps[0][1]); setChips([['✕ Cancel', cancelMeeting]]); input.focus();
  }
  function cancelMeeting() { meeting = null; add('bot', 'No problem — meeting cancelled. Anything else I can help with?'); mainChips(); }
  function meetingAnswer(v) {
    const key = steps[meeting.i][0];
    if (key === 'email' && !/^\S+@\S+\.\S+$/.test(v)) { add('bot', "Hmm, that doesn't look like an email. Could you check it?"); return; }
    meeting.data[key] = v; meeting.i++;
    if (meeting.i < steps.length) { add('bot', steps[meeting.i][1]); return; }
    const d = meeting.data; meeting = null;
    const subject = `Meeting request from ${d.name}`;
    const text = `Hi Sameer,\n\nI'd like to schedule a meeting.\n\nName: ${d.name}\nEmail: ${d.email}\nPreferred time: ${d.when}\nTopic: ${d.topic}\n\n(Sent from your portfolio assistant)`;
    const mail = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
    const gcal = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent('Meeting with Sameer Ahamath')}&details=${encodeURIComponent('Topic: ' + d.topic + '\nPreferred: ' + d.when)}&add=${encodeURIComponent(EMAIL)}`;
    add('bot', '', `Here's your request 👇<div class="cb-card"><b>${esc(d.name)}</b> · ${esc(d.email)}<br>🕒 ${esc(d.when)}<br>💬 ${esc(d.topic)}</div>
      <div class="cb-actions"><a class="cb-btn" href="${mail}">✉️ Send to Sameer</a><a class="cb-btn ghost" href="${gcal}" target="_blank" rel="noopener">📅 Add to Google Calendar</a></div>
      <small>Tap <b>Send to Sameer</b> to email the request — Sameer will get back to you to confirm.</small>`);
    mainChips();
  }

  form.addEventListener('submit', e => {
    e.preventDefault(); const v = input.value.trim(); if (!v) return; input.value = '';
    if (meeting) { add('user', v); meetingAnswer(v); } else ask(v);
  });
})();
