(function () {
  /* ---------- animated counters ---------- */
  const counters = document.querySelectorAll('[data-count]');
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, end = +el.dataset.count, t0 = performance.now();
    (function step(t) { const p = Math.min(1, (t - t0) / 1400); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + (el.dataset.suffix || ''); if (p < 1) requestAnimationFrame(step); })(t0);
    io.unobserve(el);
  }), { threshold: 0.6 });
  counters.forEach(c => io.observe(c));

  const cards = [...document.querySelectorAll('.pc-grid .pc')];

  /* ---------- project case-study modal ---------- */
  const CASE = {
 "rightally.io": {
  "problem": "US real-estate brokerages needed one SaaS to run revenue-share programs with multi-tier commission and override rules.",
  "built": [
   "Commission engine for custom splits, tiers, caps, overrides and bonuses, with automated Stripe payouts",
   "Agent and brokerage dashboards for commissions, referrals, downlines and network income, with role-based access",
   "Audit logs for rule changes and payouts",
   "Multi-office organisation of agents by team, role and region"
  ]
 },
 "automation.zamzy.in": {
  "problem": "Businesses lose leads because nobody follows up fast enough.",
  "built": [
   "Lead ingestion from Meta Ads, Google Ads, landing pages and webhooks, with phone cleansing and daily send limits",
   "Personalised WhatsApp messages and branded HTML emails with delivery tracking",
   "Gemini AI voice calls (Twilio, Exotel) that ask screening questions and sync scores, transcripts and recordings",
   "Every message generated from one central AI prompt, plus a visual flow builder with delays and qualification questions"
  ]
 },
 "aitrade.zamzy.in": {
  "problem": "Option traders want quick, data-backed signals for Indian indices.",
  "built": [
   "AI option signals for NIFTY, BANKNIFTY and SENSEX from live Angel One SmartAPI data and Gemini analysis",
   "Natural-language strategy studio that turns plain-English strategies into signals with entry, stop-loss and targets",
   "Cron-based scans, live tracking of active signals and alerts near stop-loss",
   "Paper trading with an execution journal, live P&L and a position-sizing guard"
  ]
 },
 "stockmexa.com": {
  "problem": "Traders running several broker accounts need every order mirrored instantly and safely.",
  "built": [
   "Copy trading that mirrors master orders to child accounts on Angel One, Zerodha, Dhan and Upstox",
   "Parallel order dispatch with lot multipliers, margin checks, daily loss limits and a one-click kill switch",
   "HMAC-signed TradingView and Telegram webhooks, with per-account static proxies",
   "AES-256-GCM encrypted broker credentials, a consolidated P&L dashboard and Razorpay billing"
  ]
 },
 "credifix.in": {
  "problem": "Loan seekers need clear guidance and a fast callback on property, home, personal, business and car loans.",
  "built": [
   "Service pages for every loan type, EMI calculators and partner bank/NBFC listings",
   "Enquiry capture with WhatsApp OTP verification and fast callback handling",
   "Perfex CRM pipeline with Meta Lead Ads capture and automated WhatsApp and email follow-ups",
   "SEO and Google Tag Manager tracking"
  ]
 },
 "nooryak.com": {
  "problem": "An AI-powered web, app and marketing agency needed a site that turns visitors into consultations.",
  "built": [
   "Service, portfolio and industry pages",
   "Consultation requests, enquiry forms, WhatsApp and click-to-call links",
   "Showcase of the agency's SaaS products and client work",
   "Deployment on the production server with GitHub version control and an SEO-friendly structure"
  ]
 },
 "launchshop.in": {
  "problem": "Indian sellers want their own online store without any technical setup.",
  "built": [
   "Store builder with themed storefronts, catalog, cart, orders and bulk product upload",
   "Admin panel with inventory, order tracking, sales reports, staff accounts and mail notifications",
   "Razorpay and PhonePe payments with GST billing, coupons and shipping",
   "Multi-store SaaS hosting with a subdomain per store and custom domain mapping"
  ]
 },
 "tehub.in": {
  "problem": "The Expert Hub, a Chennai software agency, needed a site for its web, mobile, SaaS, DevOps and automation services.",
  "built": [
   "Solution pages for CRM apps, IVR automation, billing/POS software and WhatsApp/Telegram integrations",
   "A Node.js + Socket.io communication gateway and a React monitoring dashboard",
   "Laravel backend on MySQL with real-time notifications"
  ]
 },
 "aid-vision.vercel.app": {
  "problem": "Researchers at NIT Trichy needed fast image annotation and object counting.",
  "built": [
   "React + Vite platform for real-time annotation and object counting",
   "Preloaded TensorFlow.js model for in-browser inference without server round-trips",
   "React Router, Tailwind CSS and Framer Motion UI",
   "Led a 3-member team across the 2-month project"
  ]
 },
 "theexperthub.in": {
  "problem": "A service business needed a fast, mobile-first multi-page web app.",
  "built": [
   "Mobile-first React UI with reusable components",
   "Node.js/Express REST APIs and MongoDB schemas for listings and users",
   "Tailwind CSS styling",
   "GitHub CI/CD pipeline deploying to Vercel"
  ]
 }
};
  const modal = document.createElement('div');
  modal.className = 'pm-overlay'; modal.innerHTML = '<div class="pm" role="dialog" aria-modal="true"><button class="pm-close" aria-label="Close">✕</button><div class="pm-content"></div></div>';
  document.body.appendChild(modal);
  const content = modal.querySelector('.pm-content');
  const close = () => { modal.classList.remove('open'); document.body.style.overflow = ''; };
  modal.addEventListener('click', e => { if (e.target === modal || e.target.closest('.pm-close')) close(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  cards.forEach(card => card.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    const url = card.href, dom = url.replace(/^https?:\/\//, '').replace(/\/$/, '');
    const c = CASE[dom] || { problem: '', built: [] };
    const img = card.querySelector('.pc-visual img');
    content.innerHTML = `
      <div class="pm-shot">${img ? `<img src="${img.src}" alt="">` : ''}</div>
      <div class="pm-info">
        <span class="pm-tag">${card.querySelector('.pc-tag')?.textContent || ''}</span>
        <h3>${card.querySelector('.pc-title')?.childNodes[0].textContent.trim() || ''}</h3>
        <p class="pm-desc">${card.querySelector('.pc-desc')?.textContent || ''}</p>
        ${c.problem ? `<h4>The problem</h4><p>${c.problem}</p>` : ''}
        ${c.built.length ? `<h4>What I built</h4><ul>${c.built.map(b => `<li>${b}</li>`).join('')}</ul>` : ''}
        <h4>Tech</h4><div class="pm-stack">${[...card.querySelectorAll('.pc-ico')].map(i => `<span>${i.dataset.name}</span>`).join('')}</div>
        <a class="pm-visit" href="${url}" target="_blank" rel="noopener">Visit ${dom} ↗</a>
      </div>`;
    modal.classList.add('open'); document.body.style.overflow = 'hidden';
  }));

  /* ---------- GitHub contribution chart (real data, themed) ---------- */
  const chart = document.getElementById('ghChart');
  if (chart) {
    const co = new IntersectionObserver(async es => {
      if (!es[0].isIntersecting) return; co.disconnect();
      try {
        const r = await fetch('https://github-contributions-api.jogruber.de/v4/samirahamath?y=last');
        const d = await r.json(); const days = d.contributions || [];
        if (!days.length) return;
        const total = d.total ? Object.values(d.total).reduce((a, b) => a + b, 0) : days.reduce((a, x) => a + x.count, 0);
        const first = new Date(days[0].date).getDay();
        let cells = '';
        for (let i = 0; i < first; i++) cells += '<i class="gh-empty"></i>';
        days.forEach(x => { cells += `<i class="l${x.level}" title="${x.count} contribution${x.count === 1 ? '' : 's'} on ${x.date}"></i>`; });
        const months = []; let last = -1;
        days.forEach((x, k) => { const m = new Date(x.date).getMonth(); if (m !== last && new Date(x.date).getDate() <= 7) { months.push(`<span style="grid-column:${Math.floor((k + first) / 7) + 1}">${new Date(x.date).toLocaleString('en', { month: 'short' })}</span>`); last = m; } });
        chart.innerHTML = `<div class="gh-months">${months.join('')}</div><div class="gh-grid">${cells}</div>`;
        const t = document.getElementById('ghTotal'); if (t) t.textContent = `${total} contributions in the last year`;
      } catch (e) { /* keep the image fallback */ }
    });
    co.observe(chart);
  }

  /* ---------- contact form → opens Gmail compose ---------- */
  const form = document.getElementById('contactForm');
  if (form) form.addEventListener('submit', e => {
    e.preventDefault();
    const st = form.querySelector('.cf-status'), fd = new FormData(form);
    if (fd.get('_honey')) return;
    const name = (fd.get('name') || '').trim(), email = (fd.get('email') || '').trim(), msg = (fd.get('message') || '').trim();
    if (!name || !/^\S+@\S+\.\S+$/.test(email) || !msg) { st.textContent = 'Please fill in your name, a valid email and a message.'; st.className = 'cf-status err'; return; }
    const subject = (fd.get('_subject') || '').trim() || `Portfolio enquiry from ${name}`;
    const body = `Hi Sameer,\n\n${msg}\n\n— ${name}\n${email}`;
    const to = 'samir52790@gmail.com';
    const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${to}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const w = window.open(gmail, '_blank', 'noopener');
    if (!w) location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    st.innerHTML = 'Gmail opened in a new tab — just press <b>Send</b> there. Not using Gmail? <a href="mailto:' + to + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body) + '">Open your email app</a>.';
    st.className = 'cf-status ok';
  });
})();
