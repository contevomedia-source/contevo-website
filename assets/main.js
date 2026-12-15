// Contevo – kleine Animationen, kein Tracking, keine externen Skripte
(() => {
  // Ueberschrift Wort fuer Wort mit Blur rein (wie die Untertitel in den Videos)
  document.querySelectorAll('[data-words]').forEach((h) => {
    let i = 0;
    const wrap = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) return frag.appendChild(document.createTextNode(part));
            const s = document.createElement('span');
            s.className = 'w';
            s.style.animationDelay = `${0.15 + i++ * 0.09}s`;
            s.textContent = part;
            frag.appendChild(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.classList.contains('serif')) {
          n.classList.add('w');
          n.style.animationDelay = `${0.15 + i++ * 0.09}s`;
        } else if (n.nodeType === 1) wrap(n);
      });
    };
    wrap(h);
  });

  // Scroll-Reveal
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), {threshold: 0.15, rootMargin: '0px 0px -40px 0px'});
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

  // Navigation bekommt beim Scrollen Glas-Hintergrund
  const nav = document.getElementById('nav');
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 30);
  onScroll();
  window.addEventListener('scroll', onScroll, {passive: true});

  // Goldenes Licht folgt der Maus auf den Karten
  document.querySelectorAll('.card').forEach((c) => c.addEventListener('pointermove', (e) => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', `${e.clientX - r.left}px`);
    c.style.setProperty('--my', `${e.clientY - r.top}px`);
  }));

  // Ton im Hero-Video an/aus
  const v = document.getElementById('heroVid');
  const b = document.getElementById('soundBtn');
  if (v && b) b.addEventListener('click', () => {
    v.muted = !v.muted;
    if (!v.muted) { v.currentTime = 0; v.play(); }
    document.getElementById('icoOff').style.display = v.muted ? '' : 'none';
    document.getElementById('icoOn').style.display = v.muted ? 'none' : '';
  });

  // Referenz-Video erst beim Reinscrollen laden + abspielen
  const rv = document.querySelector('#referenz video');
  if (rv) new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) rv.play().catch(() => {}); else rv.pause();
  }), {threshold: 0.4}).observe(rv);

  const y = document.getElementById('yr');
  if (y) y.textContent = new Date().getFullYear();
})();

// Demo-Formular (Web3Forms) – Absenden ohne Seitenwechsel
(function () {
  var f = document.getElementById('demo-form'); if (!f) return;
  var msg = document.getElementById('form-msg');
  function show(t, ok) { msg.hidden = false; msg.textContent = t; msg.style.color = ok ? '#e2be6c' : '#ff8a80'; }
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!f.checkValidity()) { show('Bitte Name, gültige E-Mail und das Datenschutz-Häkchen ausfüllen.', false); return; }
    var btn = f.querySelector('button'); btn.disabled = true; btn.textContent = 'Wird gesendet …';
    fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Accept': 'application/json' }, body: new FormData(f) })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d.success) { f.querySelectorAll('input,textarea,label,button').forEach(function (el) { if (el.type !== 'hidden') el.style.display = 'none'; });
          show('Danke! Wir melden uns innerhalb von 24 Stunden per Mail bei dir.', true); }
        else { throw new Error(); }
      })
      .catch(function () { btn.disabled = false; btn.textContent = 'Kostenloses Demo anfragen';
        show('Das hat leider nicht geklappt. Schreib uns direkt an info@contevo-media.de.', false); });
  });
})();