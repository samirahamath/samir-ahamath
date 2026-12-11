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

  /* ---------- project filters ---------- */
  const cards = [...document.querySelectorAll('.pc-grid .pc')];
  document.querySelectorAll('.pf-btn').forEach(btn => btn.addEventListener('click', () => {
    document.querySelectorAll('.pf-btn').forEach(b => b.classList.toggle('active', b === btn));
    const f = btn.dataset.f;
    cards.forEach(c => {
      const show = f === 'all' || (c.dataset.cat || '').split(' ').includes(f);
      c.classList.toggle('pc-hide', !show);
    });
    document.querySelector('.pc-grid').classList.toggle('filtered', f !== 'all');
  }));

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

  /* ---------- GitHub repos ---------- */
  const repoBox = document.getElementById('ghRepos');
  if (repoBox) {
    const ro = new IntersectionObserver(async es => {
      if (!es[0].isIntersecting) return; ro.disconnect();
      try {
        const r = await fetch('https://api.github.com/users/samirahamath/repos?sort=updated&per_page=12');
        const list = (await r.json()).filter(x => !x.fork).slice(0, 6);
        repoBox.innerHTML = list.map(x => `<a class="gh-repo" href="${x.html_url}" target="_blank" rel="noopener"><b>${x.name}</b><p>${(x.description || 'No description').replace(/</g, '&lt;')}</p><span>${x.language ? '● ' + x.language : ''}${x.stargazers_count ? ' · ★ ' + x.stargazers_count : ''}</span></a>`).join('');
      } catch (e) { repoBox.remove(); }
    });
    ro.observe(repoBox);
  }

  /* ---------- contact form (FormSubmit) ---------- */
  const form = document.getElementById('contactForm');
  if (form) form.addEventListener('submit', async e => {
    e.preventDefault();
    const st = form.querySelector('.cf-status'), btn = form.querySelector('.cf-send');
    const fd = new FormData(form);
    if (fd.get('_honey')) return;
    if (!fd.get('name') || !/^\S+@\S+\.\S+$/.test(fd.get('email') || '') || !fd.get('message')) { st.textContent = 'Please fill in your name, a valid email and a message.'; st.className = 'cf-status err'; return; }
    btn.disabled = true; st.textContent = 'Sending…'; st.className = 'cf-status';
    const data = Object.fromEntries(fd); delete data._honey;
    data._subject = data._subject || 'New message from your portfolio'; data._template = 'table'; data._captcha = 'false';
    try {
      const r = await fetch('https://formsubmit.co/ajax/samir52790@gmail.com', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
      if (!r.ok) throw 0;
      form.reset(); st.textContent = 'Thanks! Your message was sent — I\'ll reply by email.'; st.className = 'cf-status ok';
    } catch (err) {
      st.innerHTML = 'Couldn\'t send right now. Please email <a href="mailto:samir52790@gmail.com">samir52790@gmail.com</a>.'; st.className = 'cf-status err';
    }
    btn.disabled = false;
  });
})();
