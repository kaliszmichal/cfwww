(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  /* Języki: PL (treść w HTML) i EN (słownik poniżej) */
  var EN = {"skip": "Skip to content", "fn": "Name", "fe": "E-mail address", "fm": "Message", "fs": "Send message", "fsending": "Sending…", "fok": "Thanks! Your message has been sent.", "ferr": "Could not send the message. Please try again later.", "finv": "Please fill in your name, a valid e-mail address and a message.", "n1": "Areas", "n2": "Projects", "n3": "About", "n4": "Contact", "who": "<strong>Michał Kalisz<\/strong>GenAI developer and IT administrator", "h0": "I code.", "h1": "I secure.", "h2": "I automate with AI", "lead": "I combine hands-on infrastructure experience with language models, so that threat analysis and routine tasks take <mark class=\"hl on\">less time<\/mark>, while the decisions stay with people.", "btn": "See projects", "gh": "My GitHub", "t1": "What I do", "a1": "Programming", "a1p": "Tools that solve a specific problem: browser extensions, web apps, macros and scripts. I start with a <mark class=\"hl on\">small, working version<\/mark> and grow it together with its users.", "a2": "AI in cybersecurity", "a2p": "Language models are good at summarising alerts, reading logs and suggesting next steps. I treat them as an <mark class=\"hl on\">analyst's assistant<\/mark>: fast and patient, but always with its conclusions checked by a human.", "ct": "Event log (sample data)", "cn": "A simulation on made-up data: this is what a first-pass review looks like, after which the analyst makes the call.", "a3": "AI in everyday work", "a3p": "Reports, documents, spreadsheets, tickets: anything that repeats every week can be automated. That leaves more time for <mark class=\"hl on\">decisions, not clicking<\/mark>.", "tl1": "Python, JavaScript, VBA, Flask, SQLite", "tl2": "EDR, SIEM, MITRE ATT&amp;CK, language models", "tl3": "Automation, Excel, documentation, prompts", "t2": "Selected projects", "p3s": "A web application for analysing banking data.", "p3p": "My first full-stack project in Python: a Flask backend with SQLite, user roles, a REST API and an admin panel.", "p3l1": "Role-based access control", "p3l2": "REST API for fetching data", "p3l3": "Admin panel for managing users", "p4n": "<span class=\"pn\">Triage</span><span class=\"badge\">concept<\/span>", "p4s": "An AI assistant for first-pass analysis of EDR alerts.", "p4p": "A language model summarises the alert, maps it to MITRE ATT&amp;CK techniques and proposes next steps. The analyst sees the reasoning and approves the decision.", "p4l1": "Input: an alert and context from the EDR console", "p4l2": "Output: a summary, hypotheses and a checklist", "p4l3": "Rule: AI suggests, the human decides", "p4t": "Python, language models, MITRE ATT&amp;CK", "p5n": "<span class=\"pn\">PhishLens</span><span class=\"badge\">concept<\/span>", "p5s": "A classifier for suspicious e-mail messages.", "p5p": "It assesses headers, links and message content, then explains in plain language why something looks suspicious. The user should understand the threat, not just get a warning.", "p5l1": "Checking sender, domain and link address consistency", "p5l2": "A short explanation for the user", "p5l3": "Report to an analyst in one click", "p5t": "Python, natural language processing, e-mail", "p6n": "<span class=\"pn\">Admin's Notebook</span><span class=\"badge\">concept<\/span>", "p6s": "Drafts of documentation and tickets from raw notes.", "p6p": "Turns repair notes into a clear ticket, guide or report. The administrator edits finished text instead of writing it from scratch.", "p6l1": "Templates for typical incidents and changes", "p6l2": "Consistent language and document format", "p6l3": "Version history available", "p6t": "Automation, documentation, language models", "t3": "About me", "o1": "Day to day I administer IT infrastructure in a domain environment: Active Directory, Group Policy, workstation security, printers and file servers. After hours I write extensions, apps and macros that make work easier for me and others.", "o2": "I treat AI as a capable colleague. It is great at analysis and first drafts, but every result needs checking. That is why I build tools in which <mark class=\"hl on\">the human always has the last word<\/mark>.", "f1k": "Day to day", "f1v": "IT administration in a domain environment", "f2k": "After hours", "f2v": "Browser extensions, web apps and macros", "f3k": "Interests", "f3v": "Data encryption methods: Diffie-Hellman key exchange, AES-GCM, ChaCha20, elliptic curves and post-quantum cryptography; plus MITRE ATT&amp;CK, EDR and SIEM", "f5k": "Creative tools", "f5v": "Adobe Photoshop and audio editing software", "f4k": "Technologies", "f4v": "Python, JavaScript, VBA, Flask, SQLite, Active Directory, Claude Code", "t4": "Contact", "cb": "Got an idea or a problem to solve?", "cs": "Write to me using the form below.", "m0": "Login succeeded: svc-backup from 10.0.4.23", "m1": "Query for update.vendor-cdn.example", "m2": "powershell.exe -EncodedCommand JABzAD0ATgBl…", "m3": "Read \\\\nas\\finanse\\2026\\raporty", "m4": "Attachment faktura.iso from a new sender", "m5": "Screen-lock policy applied", "m6": "Outbound connection to 203.0.113.40:4444", "m7": "Login succeeded: j.nowak from 10.0.4.8", "m8": "Query for ntp.example.org", "w0": "An encoded command run right after a service account logged in.", "w1": "A disk image from a sender nobody has seen before. A typical phishing pattern.", "w2": "A rarely used port and a host outside the usual traffic.", "_title": "Michał Kalisz | developer, AI in cybersecurity", "_desc": "Michał Kalisz: programming, using AI in cybersecurity and automating everyday work. Portfolio and selected projects.", "_ogdesc": "Tools in which AI helps with the work and the human has the last word.", "_navlabel": "Page sections", "_mk": "Michał Kalisz, top of the page", "_top": "Back to top", "run": "Analyse logs", "clear": "Clear", "toLight": "Switch to light theme", "toDark": "Switch to dark theme", "sum": "{h} of {n} events need attention. The analyst decides how to respond."};
  var PL = {}, nodes = Array.prototype.slice.call(document.querySelectorAll('[data-i18n]'));
  nodes.forEach(function (n) { PL[n.dataset.i18n] = n.innerHTML; });
  PL._title = document.title;
  PL._desc = document.getElementById('mDesc').content;
  PL._ogdesc = document.getElementById('mOgD').content;
  PL._navlabel = 'Sekcje strony'; PL._mk = 'Michał Kalisz, początek strony'; PL._top = 'Wróć na górę strony';
  PL.run = 'Przeanalizuj logi'; PL.clear = 'Wyczyść';
  PL.toLight = 'Przełącz na jasny motyw'; PL.toDark = 'Przełącz na ciemny motyw';
  PL.sum = '{h} z {n} zdarzeń wymaga uwagi. Decyzję o reakcji podejmuje analityk.';
  PL.fsending = 'Wysyłanie…'; PL.fok = 'Dziękuję! Wiadomość została wysłana.';
  PL.ferr = 'Nie udało się wysłać wiadomości. Spróbuj ponownie później.';
  PL.finv = 'Uzupełnij imię, poprawny adres e-mail i treść wiadomości.';
  var lang = 'pl';
  function t(k) { return (lang === 'en' ? EN : PL)[k]; }
  var langBtns = Array.prototype.slice.call(document.querySelectorAll('.lang'));
  var langHooks = [];
  function applyLang(l, save) {
    lang = l;
    root.lang = l;
    nodes.forEach(function (n) {
      n.innerHTML = t(n.dataset.i18n);
      n.querySelectorAll('mark.hl').forEach(function (m) { m.classList.add('on'); });
    });
    document.title = t('_title');
    document.getElementById('mDesc').content = t('_desc');
    document.getElementById('mOgT').content = t('_title');
    document.getElementById('mOgD').content = t('_ogdesc');
    document.querySelector('.nav-links').setAttribute('aria-label', t('_navlabel'));
    document.querySelector('.mk').setAttribute('aria-label', t('_mk'));
    document.getElementById('toTop').setAttribute('aria-label', t('_top'));
    langBtns.forEach(function (b) {
      b.textContent = l === 'en' ? 'PL' : 'EN';
      b.lang = l === 'en' ? 'pl' : 'en';
      b.setAttribute('aria-label', l === 'en' ? 'Przełącz na polski' : 'Switch to English');
    });
    langHooks.forEach(function (f) { f(); });
    if (save) { try { localStorage.setItem('lang', l); } catch (e) {} }
  }
  langBtns.forEach(function (b) { b.addEventListener('click', function () { applyLang(lang === 'en' ? 'pl' : 'en', true); }); });

  /* Motyw: przełącznik zapamiętuje wybór w przeglądarce (jeśli jest dostępna) */
  var themeBtn = document.getElementById('theme');
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  function applyTheme(mode, save) {
    root.dataset.theme = mode;
    themeMeta.content = mode === 'dark' ? '#0f1319' : '#eef1f3';
    themeBtn.setAttribute('aria-label', t(mode === 'dark' ? 'toLight' : 'toDark'));
    if (save) { try { localStorage.setItem('theme', mode); } catch (e) {} }
  }
  langHooks.push(function () { applyTheme(root.dataset.theme, false); });
  applyTheme(root.dataset.theme, false);
  themeBtn.addEventListener('click', function () {
    applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true);
  });

  /* Nawigacja: cień po przewinięciu i podkreślenie bieżącej sekcji */
  var nav = document.getElementById('nav');
  var toTop = document.getElementById('toTop');
  function onScroll() {
    nav.classList.toggle('scrolled', window.scrollY > 8);
    toTop.classList.toggle('show', window.scrollY > 300);
  }
  toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  var links = Array.prototype.slice.call(document.querySelectorAll('.nav-links a'));
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) {
          a.toggleAttribute('aria-current', false);
          if (a.getAttribute('href') === '#' + e.target.id) a.setAttribute('aria-current', 'true');
        });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (s) { spy.observe(s); });
  }

  /* Zakreślacz rysuje się, gdy fraza wchodzi w pole widzenia */
  var marks = Array.prototype.slice.call(document.querySelectorAll('mark.hl'));
  if ('IntersectionObserver' in window && !reduce) {
    var hlObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        setTimeout(function () { el.classList.add('on'); }, Number(el.dataset.delay) || 0);
        hlObs.unobserve(el);
      });
    }, { rootMargin: '0px 0px -12% 0px' });
    marks.forEach(function (m) { hlObs.observe(m); });
  } else {
    marks.forEach(function (m) { m.classList.add('on'); });
  }

  /* Płynne wejście sekcji przy przewijaniu */
  if ('IntersectionObserver' in window && !reduce) {
    var rvObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        rvObs.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.sec-title, .area, .proj, .about .row > div, .contact .row > :not(.sec-title)').forEach(function (el) {
      el.classList.add('rv');
      rvObs.observe(el);
    });
  }

  /* Projekty: rozwijanie szczegółów */
  document.querySelectorAll('.proj-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.proj');
      var open = item.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
    });
  });

  /* Delikatny strumień zer i jedynek pod przyciskami */
  var bitsEl = document.getElementById('bits');
  if (bitsEl) {
    var digits = [];
    for (var k = 0; k < 32; k++) {
      var d = document.createElement('span');
      d.className = 'd';
      d.textContent = Math.random() < 0.5 ? '0' : '1';
      bitsEl.appendChild(d);
      digits.push(d);
    }
    if (!reduce) {
      setInterval(function () {
        if (document.hidden) return;
        for (var n = 0; n < 2; n++) {
          var el = digits[Math.floor(Math.random() * digits.length)];
          el.textContent = el.textContent === '0' ? '1' : '0';
          el.classList.add('f');
          setTimeout(function (e) { e.classList.remove('f'); }.bind(null, el), 260);
        }
      }, 1730);
    }
  }

  /* Bąbel: kulka z osobowością (mruga, podskakuje, patrzy za kursorem) */
  (function () {
    var blob = document.getElementById('blob');
    if (!blob) return;
    var face = document.getElementById('bFace'), say = document.getElementById('blobSay');
    var talk = {
      pl: ['Hej! Miło Cię widzieć.', 'Napisz do mnie ↓', 'Hop!', 'Mam dobry pomysł. Ty też?', 'Bugi się boją, ja nie.', 'Jeszcze raz?'],
      en: ['Hey! Nice to see you.', 'Write to me ↓', 'Hop!', 'I have a good idea. Do you?', 'Bugs are scared, I am not.', 'Again?']
    };
    var dizzy = { pl: 'Dość! Kręci mi się w głowie…', en: 'Enough! I am getting dizzy…' };
    var label = { pl: 'Kulka Bąbel. Kliknij, żeby ją rozbawić', en: 'Blob Bubble. Click to cheer it up' };
    var busy = false, clicks = 0, last = 0, say_t = 0, i = 0;
    function play(cls, ms) {
      blob.classList.remove(cls); void blob.offsetWidth; blob.classList.add(cls);
      setTimeout(function () { blob.classList.remove(cls); }, ms);
    }
    function speak(txt) {
      say.textContent = txt; say.classList.add('on');
      clearTimeout(say_t); say_t = setTimeout(function () { say.classList.remove('on'); }, 2200);
    }
    langHooks.push(function () { blob.setAttribute('aria-label', label[lang]); });
    blob.addEventListener('click', function () {
      var now = Date.now();
      clicks = now - last < 1500 ? clicks + 1 : 1; last = now;
      if (clicks >= 5) { clicks = 0; speak(dizzy[lang]); if (!reduce) play('spin', 1100); return; }
      speak(talk[lang][i++ % talk[lang].length]);
      if (!reduce) play('hop', 1150);
    });
    if (reduce) return;
    blob.classList.add('idle');
    /* Wzrok za kursorem (tylko myszka) */
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var r = blob.getBoundingClientRect();
      var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      var d = Math.max(1, Math.hypot(dx, dy)), k = Math.min(1, d / 300) * 3;
      face.style.transform = 'translate(' + (dx / d * k).toFixed(2) + 'px,' + (dy / d * k).toFixed(2) + 'px)';
    }, { passive: true });
    /* Samodzielne życie: mrugnięcie okiem i od czasu do czasu podskok */
    var vis = false;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { vis = en[0].isIntersecting; }).observe(blob);
    }
    function life(kind) {
      var delay = kind === 'wink' ? 3500 + Math.random() * 3500 : 7000 + Math.random() * 6000;
      setTimeout(function () {
        if (vis && !document.hidden && !blob.classList.contains('hop') && !blob.classList.contains('spin')) {
          play(kind, kind === 'wink' ? 900 : 1150);
        }
        life(kind);
      }, delay);
    }
    life('wink'); life('hop');
  })();

  /* Konsola: symulowana analiza logów, w której AI zakreśla podejrzane zdarzenia */
  var run = document.getElementById('run');
  var log = document.getElementById('log');
  var sum = document.getElementById('sum');
  var events = Array.prototype.slice.call(log.children);
  var busy = false, done = false, lastHits = 0;
  run.textContent = t('run');
  langHooks.push(function () {
    if (busy) return;
    run.textContent = t(done ? 'clear' : 'run');
    if (done) sum.textContent = t('sum').replace('{h}', lastHits).replace('{n}', events.length);
  });

  function resetConsole() {
    events.forEach(function (e) { e.classList.remove('now', 'hit', 'ok'); });
    sum.textContent = '';
    run.textContent = t('run');
    done = false;
  }

  run.addEventListener('click', async function () {
    if (busy) return;
    if (done) { resetConsole(); return; }
    busy = true;
    run.disabled = true;
    log.setAttribute('aria-busy', 'true');
    var step = reduce ? 0 : 340, hits = 0;
    for (var i = 0; i < events.length; i++) {
      var ev = events[i];
      ev.classList.add('now');
      if (step) await wait(step);
      ev.classList.remove('now');
      if (ev.dataset.flag) {
        ev.classList.add('hit');
        hits++;
        if (step) await wait(300);
      } else {
        ev.classList.add('ok');
      }
    }
    lastHits = hits;
    sum.textContent = t('sum').replace('{h}', hits).replace('{n}', events.length);
    run.textContent = t('clear');
    run.disabled = false;
    log.removeAttribute('aria-busy');
    busy = false;
    done = true;
  });
  /* Formularz kontaktowy: wysyłka do /api/contact (Worker + Cloudflare Email Routing) */
  var cform = document.getElementById('cform');
  var cfStatus = document.getElementById('cf-status');
  var cfSend = document.getElementById('cf-send');
  var cfKey = '';
  function setStatus(key, err) {
    cfKey = key;
    cfStatus.textContent = key ? t(key) : '';
    cfStatus.classList.toggle('err', !!err);
  }
  langHooks.push(function () { if (cfKey) cfStatus.textContent = t(cfKey); });
  cform.addEventListener('submit', async function (e) {
    e.preventDefault();
    var f = cform.elements;
    var bad = !f.name.value.trim() || !/^\S+@\S+\.\S{2,}$/.test(f.email.value.trim()) || f.message.value.trim().length < 5;
    ['name', 'email', 'message'].forEach(function (k) { f[k].removeAttribute('aria-invalid'); });
    if (bad) {
      if (!f.name.value.trim()) f.name.setAttribute('aria-invalid', 'true');
      if (!/^\S+@\S+\.\S{2,}$/.test(f.email.value.trim())) f.email.setAttribute('aria-invalid', 'true');
      if (f.message.value.trim().length < 5) f.message.setAttribute('aria-invalid', 'true');
      setStatus('finv', true);
      cform.querySelector('[aria-invalid]').focus();
      return;
    }
    cfSend.disabled = true;
    setStatus('fsending', false);
    try {
      var res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name: f.name.value, email: f.email.value, message: f.message.value, website: f.website.value })
      });
      var out = await res.json();
      if (!res.ok || !out.ok) throw new Error('send');
      cform.reset();
      setStatus('fok', false);
    } catch (err) {
      setStatus('ferr', true);
    }
    cfSend.disabled = false;
  });

  /* Po odświeżeniu (F5) zawsze wracamy na górę, do nagłówka; wejście z linku czy przycisk „wstecz” działają jak zwykle */
  try {
    var nav0 = performance.getEntriesByType('navigation')[0];
    if (nav0 && nav0.type === 'reload') {
      history.scrollRestoration = 'manual';
      if (location.hash) history.replaceState(null, '', location.pathname + location.search);
      var goTop = function () { window.scrollTo(0, 0); };
      goTop();
      window.addEventListener('load', goTop);
    }
  } catch (e) {}

  /* Język startowy: zapisany wybór, w drugiej kolejności język przeglądarki */
  var startLang = 'pl';
  try {
    var sl = localStorage.getItem('lang');
    if (sl === 'pl' || sl === 'en') startLang = sl;
    else if (!/^pl\b/i.test(navigator.language || 'pl')) startLang = 'en';
  } catch (e) {}
  if (startLang === 'en') applyLang('en', false);
})();
