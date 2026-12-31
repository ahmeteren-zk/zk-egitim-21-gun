/* Ana sunumda N: sunum ekranını açar (hoca/ekran.html). Bu dosya yoksa sunum eskisi gibi çalışır.
   Hoca adresindeki pencere ana sunumu içinde gösterir; orada bu dosya susar. Shift+N önceki konuşmacı penceresidir. */
(function () {
  if (window.top !== window || /[?&](sunucu|gomulu)(=|&|$)/.test(location.search) || !document.currentScript) return;
  const ekran = new URL('ekran.html', document.currentScript.src).href;
  const marka = (window.ZK_DESTE || {}).marka || 'zk-sunum';
  let hoca = null, hocaZ = 0, rakam = '', sayac = 0;

  function hocaya(m) { m.zk = marka; try { if (hoca && !hoca.closed) hoca.postMessage(m, '*'); } catch { /* pencere kapanmış */ } }
  function acik() { return !!hoca && !hoca.closed && Date.now() - hocaZ < 4500; }
  function ekranMi(w) { try { return w === hoca || w.location.pathname === new URL(ekran).pathname; } catch { return false; } }
  function bildir() { hocaya({ tip: 'perde', tam: !!document.fullscreenElement, arkada: document.visibilityState === 'hidden' }); }
  window.addEventListener('message', function (o) {
    const m = o.data; if (!m || m.zk !== marka || m.tip !== 'merhaba' || !o.source || o.source === window || !ekranMi(o.source)) return;
    hoca = o.source; hocaZ = Date.now(); bildir();
  });

  /* İkinci ekran varsa sunum izleyicinin ekranında tam ekran olur, kurgu konuşmacının kendi ekranında açılır. */
  function ac() {
    if (hoca && !hoca.closed) { try { hoca.focus(); } catch { /* pencere kapanmış */ } return; }
    const s = window.zkSunum && window.zkSunum.hazir ? window.zkSunum.durum() : null, adres = ekran + (s && s.no ? '#' + s.no + '.' + (s.adim || 0) : '');
    function pencere(e) { hoca = window.open(adres, 'zk-hoca', e ? 'left=' + e.availLeft + ',top=' + e.availTop + ',width=' + e.availWidth + ',height=' + e.availHeight : 'width=' + Math.min(1440, screen.availWidth) + ',height=' + Math.min(860, screen.availHeight)); }
    if (!(screen.isExtended && window.getScreenDetails)) { pencere(); return; }
    window.getScreenDetails().then(function (g) {
      const benim = g.screens.filter(function (x) { return x.isInternal; })[0] || g.screens.filter(function (x) { return x.isPrimary; })[0] || g.screens[0], izleyici = g.screens.filter(function (x) { return x !== benim; })[0];
      if (!izleyici || (document.fullscreenElement && g.currentScreen === izleyici)) { pencere(benim); return; }
      return document.documentElement.requestFullscreen({ screen: izleyici }).then(function () { pencere(benim); }, function () { pencere(benim); });
    }, function () { pencere(); });
  }
  function numarayaGit() {
    const n = parseInt(rakam, 10); rakam = ''; hocaya({ tip: 'tus', k: 'rakam', t: '' });
    const i = window.zkSunum.slaytlar.findIndex(function (s) { return s.no === n; });
    if (i >= 0) window.postMessage({ zk: marka, tip: 'komut', k: { ad: 'git', i: i, a: 0 }, id: Date.now() + '-' + (++sayac) + '-n' }, '*');
  }
  /* Ekran açıkken liste, bölüm ve numara yalnız orada görünür; izleyici yalnız slaytı görür. */
  function tus(k) {
    if (/^[0-9]$/.test(k)) { rakam = (rakam + k).replace(/^0+/, '').slice(0, 4); hocaya({ tip: 'tus', k: 'rakam', t: rakam }); return true; }
    if (rakam) {
      if (k === 'Enter') { numarayaGit(); return true; }
      rakam = k === 'Backspace' ? rakam.slice(0, -1) : ''; hocaya({ tip: 'tus', k: 'rakam', t: rakam }); if (k === 'Backspace' || k === 'Escape') return true;
    }
    if (/^[gGmM?]$/.test(k)) { hocaya({ tip: 'tus', k: k }); try { hoca.focus(); } catch { /* pencere kapanmış */ } return true; }
    return false;
  }
  window.addEventListener('keydown', function (o) {
    if (o.ctrlKey || o.altKey || o.metaKey) return;
    const n = /^[nN]$/.test(o.key) && !o.shiftKey; if (!n && !acik()) { rakam = ''; return; }
    if (n ? (o.repeat || ac(), true) : (o.repeat && /^[gGmM?]$/.test(o.key)) || tus(o.key)) { o.preventDefault(); o.stopImmediatePropagation(); }
  }, true);
  setInterval(bildir, 1500); document.addEventListener('fullscreenchange', bildir); document.addEventListener('visibilitychange', bildir);
})();
