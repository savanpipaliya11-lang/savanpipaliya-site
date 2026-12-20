{
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // clickjacking guard: if another website puts this page inside a frame, break out of it
  try { if (window.top !== window.self) void window.top.location.hostname; }
  catch (e) { try { window.top.location = window.location.href; } catch (e2) { document.documentElement.hidden = true; } }
  const WA = '917698929177';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // nav: solid on scroll, mobile menu
  const nav = $('#nav');
  const onScroll = () => nav && nav.classList.toggle('is-solid', scrollY > 30 || !!document.querySelector('.menu.open'));
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const burger = $('#burger'), menu = $('#menu');
  if (burger && menu) {
    burger.addEventListener('click', () => {
      const open = menu.classList.toggle('open');
      burger.setAttribute('aria-expanded', String(open));
      nav.classList.add('is-solid');
    });
    const close = () => { menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); onScroll(); };
    $$('a', menu).forEach((a) => a.addEventListener('click', close));
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('open')) { close(); burger.focus(); } });
    addEventListener('click', (e) => { if (menu.classList.contains('open') && !nav.contains(e.target)) close(); });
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
        form.elements.who.value ? `Category: ${form.elements.who.value}.` : '',
        form.elements.note.value.trim() ? `About my project: ${form.elements.note.value.trim()}` : ''
      ].filter(Boolean).join('\n');
      const url = `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
      const w = window.open(url, '_blank');
      if (w) { w.opener = null; msg.textContent = 'WhatsApp opened in a new tab with your message. Press send there.'; }
      else { msg.textContent = 'Your browser blocked the new tab. '; const a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Open WhatsApp with your message'; msg.append(a); }
    });
  }

  // reveal on scroll
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('[data-r]').forEach((el) => io.observe(el));
  const y = $('#year'); if (y) y.textContent = new Date().getFullYear();
}
