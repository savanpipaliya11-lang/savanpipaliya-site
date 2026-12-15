{
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const WA = '917698929177';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // nav: solid on scroll, mobile menu
  const nav = $('#nav');
  const onScroll = () => nav && nav.classList.toggle('is-solid', scrollY > 30);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const burger = $('#burger'), menu = $('#menu');
  if (burger && menu) {
    burger.addEventListener('click', () => {
      const open = menu.classList.toggle('open');
      burger.setAttribute('aria-expanded', String(open));
      nav.classList.add('is-solid');
    });
    $$('a', menu).forEach((a) => a.addEventListener('click', () => { menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }));
  }

  // hero reel: captions word by word
  const cap = $('#cap');
  if (cap) {
    const lines = [[['Every'], ['cut']], [['starts'], ['on the']], [['real', 1], ['word', 1]], [['made'], ['for']], [['your', 1], ['brand', 1]]];
    const bar = $('#bar'), tc = $('#tc'), pauseBtn = $('#pause');
    let i = 0, t = 0, running = !reduce, timer = null;
    const draw = () => {
      cap.replaceChildren();
      lines[i].forEach(([w, k], n) => {
        const s = document.createElement('span');
        if (k) { const e = document.createElement('em'); e.textContent = w; s.append(e); } else s.textContent = w;
        if (n) cap.append(' ');
        cap.append(s);
      });
      bar.style.width = ((i + 1) / lines.length * 100) + '%';
      t += 0.9; const sec = Math.floor(t), f = Math.floor((t - sec) * 30);
      tc.textContent = `00:${String(sec).padStart(2, '0')}:${String(f).padStart(2, '0')}`;
    };
    const tick = () => { i = (i + 1) % lines.length; if (!i) t = 0; draw(); };
    const start = () => { if (!timer) timer = setInterval(tick, 900); };
    const stop = () => { clearInterval(timer); timer = null; };
    const sync = () => { pauseBtn.textContent = running ? 'Pause' : 'Play'; running ? start() : stop(); };
    pauseBtn.addEventListener('click', () => { running = !running; sync(); });
    draw(); sync();
    new IntersectionObserver(([e]) => { if (!e.isIntersecting) stop(); else if (running) start(); }).observe(cap);
  }

  // rails
  $$('[data-rail]').forEach((wrap) => {
    const rail = $('.rail', wrap.parentElement) || $('.rail');
    const step = () => (rail.querySelector('li')?.offsetWidth || 260) + 20;
    $('[data-prev]', wrap)?.addEventListener('click', () => rail.scrollBy({ left: -step() * 2, behavior: reduce ? 'auto' : 'smooth' }));
    $('[data-next]', wrap)?.addEventListener('click', () => rail.scrollBy({ left: step() * 2, behavior: reduce ? 'auto' : 'smooth' }));
    rail.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); rail.scrollBy({ left: step() }); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); rail.scrollBy({ left: -step() }); }
    });
  });

  // copy email
  $$('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
    const out = $(b.dataset.out || '#copy-msg');
    try { await navigator.clipboard.writeText(b.dataset.copy); if (out) out.textContent = 'Email copied.'; }
    catch (e) { if (out) out.textContent = 'Copy did not work here. The address is ' + b.dataset.copy + '.'; }
  }));

  // contact form: builds a WhatsApp message (no data stored anywhere)
  const form = $('#brief');
  if (form) {
    const msg = $('#form-msg');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.elements.name, biz = form.elements.business;
      if (!name.value.trim()) { name.setAttribute('aria-invalid', 'true'); msg.textContent = 'Please write your name.'; name.focus(); return; }
      name.removeAttribute('aria-invalid');
      const services = $$('input[name="svc"]:checked', form).map((x) => x.value);
      const text = [
        `Hi Savan, I'm ${name.value.trim()}${biz.value.trim() ? ' from ' + biz.value.trim() : ''}.`,
        services.length ? `I'm interested in: ${services.join(', ')}.` : '',
        form.elements.who.value ? `I am: ${form.elements.who.value}.` : '',
        form.elements.note.value.trim() ? `About my project: ${form.elements.note.value.trim()}` : ''
      ].filter(Boolean).join('\n');
      const url = `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
      const w = window.open(url, '_blank', 'noopener');
      msg.textContent = w ? 'WhatsApp opened with your message. Press send there.' : '';
      if (!w) { const a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Open WhatsApp with your message'; msg.append(a); }
    });
  }

  // reveal on scroll
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('[data-r]').forEach((el) => io.observe(el));
  const y = $('#year'); if (y) y.textContent = new Date().getFullYear();
}
