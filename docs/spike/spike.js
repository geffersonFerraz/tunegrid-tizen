/* TuneGrid spike (descartável): o YouTube IFrame API toca dentro de um app Tizen empacotado? ES5 para Tizen 3. */
(function () {
  'use strict';
  var GRADE_URL = 'https://tunegrid.app/grade.json';
  var logEl = document.getElementById('log');
  var stage = document.getElementById('stage');
  var nowEl = document.getElementById('now');
  var grade = null, chIdx = 0, player = null, muted = false, mode = 0, apiLoaded = {};

  function log(msg, cls) {
    var d = document.createElement('div');
    var t = new Date();
    d.textContent = pad(t.getHours()) + ':' + pad(t.getMinutes()) + ':' + pad(t.getSeconds()) + ' ' + msg;
    if (cls) d.className = cls;
    logEl.insertBefore(d, logEl.firstChild);
    while (logEl.childNodes.length > 40) logEl.removeChild(logEl.lastChild);
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  window.onerror = function (m, src, line) { log('window.onerror: ' + m + ' @' + src + ':' + line, 'err'); };
  window.addEventListener('message', function (e) {
    var s = typeof e.data === 'string' ? e.data : JSON.stringify(e.data);
    if (s && s.indexOf('infoDelivery') < 0) log('postMessage de ' + e.origin + ': ' + s.slice(0, 160));
  });

  log('location.href = ' + location.href);
  log('origin = ' + location.origin);
  log('UA = ' + navigator.userAgent);

  // ---- Grade (porta de resolveLiveSlot do tunegrid.app/assets/app.js, sem failedVideoIds) ----
  function matchesDay(dias, date) {
    if (!dias || dias === 'todos' || dias === 'all') return true;
    var d = date.getDay();
    var key = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'][d];
    if (Object.prototype.toString.call(dias) === '[object Array]') return dias.indexOf(key) >= 0 || dias.indexOf('todos') >= 0;
    if (dias === 'seg-sex') return d >= 1 && d <= 5;
    if (dias === 'sab-dom') return d === 0 || d === 6;
    return dias.split(',').map(function (s) { return s.trim(); }).indexOf(key) >= 0;
  }
  function toMin(hhmm, isEnd) {
    if (!hhmm) return 0;
    if (isEnd && (hhmm === '24:00' || hhmm === '23:59')) return 1440;
    var p = hhmm.split(':');
    return (+p[0] || 0) * 60 + (+p[1] || 0);
  }
  function dayOfYear(date) {
    return Math.floor((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - Date.UTC(date.getFullYear(), 0, 0)) / 86400000);
  }
  function liveSlot(canal, now) {
    var nowSecs = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
    var nowMins = Math.floor(nowSecs / 60);
    var blocks = (canal.gradeSemanal || []).filter(function (b) { return matchesDay(b.dias, now); })
      .sort(function (a, b) { return toMin(a.inicio) - toMin(b.inicio); });
    if (!blocks.length && canal.fallbackProgramaId) blocks.push({ inicio: '00:00', fim: '24:00', programaId: canal.fallbackProgramaId });
    var idx = -1;
    for (var i = 0; i < blocks.length; i++) {
      if (nowMins >= toMin(blocks[i].inicio) && nowMins < toMin(blocks[i].fim, true)) { idx = i; break; }
    }
    var block = idx >= 0 ? blocks[idx] : null;
    var prog = grade.programas[block ? block.programaId : canal.fallbackProgramaId];
    if (!prog || !prog.episodios || !prog.episodios.length) return null;
    var pool = prog.episodios;
    var elapsed = Math.max(0, nowSecs - (block ? toMin(block.inicio) * 60 : 0));
    var total = pool.reduce(function (a, ep) { return a + Math.max(1, ep.duracao || 600); }, 0);
    var start = (dayOfYear(now) + Math.max(0, idx)) % pool.length;
    var cursor = elapsed % total;
    for (var s = 0; s < pool.length; s++) {
      var ep = pool[(start + s) % pool.length];
      var dur = Math.max(1, ep.duracao || 600);
      if (cursor < dur) return { programa: prog, episodio: ep, startSeconds: Math.floor(cursor) };
      cursor -= dur;
    }
    return { programa: prog, episodio: pool[start], startSeconds: 0 };
  }
  function current() {
    var canal = grade.canais[chIdx];
    var slot = liveSlot(canal, new Date());
    nowEl.textContent = 'CH ' + canal.numero + ' · ' + canal.nome + ' — ' +
      (slot ? slot.programa.nome + ' / ' + slot.episodio.titulo + ' (+' + slot.startSeconds + 's) id=' + slot.episodio.id : 'sem slot');
    return slot;
  }

  // ---- Testes de reprodução ----
  function clearStage() {
    if (player && player.destroy) { try { player.destroy(); } catch (e) { log('destroy: ' + e, 'warn'); } }
    player = null;
    stage.innerHTML = '';
  }
  function loadApi(cb) {
    if (window.YT && window.YT.Player) return cb();
    if (apiLoaded.pending) { apiLoaded.cbs.push(cb); return; }
    apiLoaded.pending = true; apiLoaded.cbs = [cb];
    window.onYouTubeIframeAPIReady = function () {
      log('onYouTubeIframeAPIReady', 'ok');
      apiLoaded.cbs.forEach(function (f) { f(); });
    };
    var s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.onerror = function () { log('falha ao carregar iframe_api', 'err'); };
    document.head.appendChild(s);
    log('carregando https://www.youtube.com/iframe_api…');
  }
  var ERR = { 2: 'parâmetro inválido', 5: 'erro HTML5', 100: 'vídeo removido/privado', 101: 'embed proibido pelo dono',
    150: 'embed proibido pelo dono', 152: 'embed bloqueado (origem/referer?)', 153: 'falta referer/identidade do app' };
  var STATE = { '-1': 'unstarted', 0: 'ended', 1: 'PLAYING', 2: 'paused', 3: 'buffering', 5: 'cued' };

  function testApi(host, fakeReferrer) {
    var slot = current(); if (!slot) return;
    clearStage(); mode = fakeReferrer ? 6 : (host ? 2 : 1);
    log('TESTE ' + mode + ': YT.Player host=' + (host || 'padrão') + (fakeReferrer ? ' +origin/widget_referrer' : '') + ' video=' + slot.episodio.id + ' start=' + slot.startSeconds);
    loadApi(function () {
      var div = document.createElement('div'); div.id = 'yt'; stage.appendChild(div);
      var opts = {
        width: 1280, height: 720, videoId: slot.episodio.id,
        playerVars: { autoplay: 1, controls: 0, disablekb: 1, rel: 0, playsinline: 1, iv_load_policy: 3, start: slot.startSeconds },
        events: {
          onReady: function (e) {
            log('onReady', 'ok');
            if (muted) e.target.mute();
            e.target.playVideo();
            try { log('iframe src = ' + e.target.getIframe().src.slice(0, 200)); } catch (x) {}
          },
          onStateChange: function (e) { log('state = ' + (STATE[e.data] || e.data), e.data === 1 ? 'ok' : null); },
          onError: function (e) { log('onError ' + e.data + ' — ' + (ERR[e.data] || '?'), 'err'); }
        }
      };
      if (host) opts.host = host;
      if (fakeReferrer) { opts.playerVars.origin = 'https://tunegrid.app'; opts.playerVars.widget_referrer = 'https://tunegrid.app/'; }
      player = new YT.Player('yt', opts);
    });
  }
  function testRaw() {
    var slot = current(); if (!slot) return;
    clearStage(); mode = 3;
    var src = 'https://www.youtube.com/embed/' + slot.episodio.id + '?autoplay=1&mute=1&controls=0&rel=0&start=' + slot.startSeconds;
    log('TESTE 3: iframe cru ' + src);
    var f = document.createElement('iframe');
    f.src = src; f.allow = 'autoplay; encrypted-media';
    f.onload = function () { log('iframe onload (não garante que tocou — olhe a tela)'); };
    stage.appendChild(f);
  }
  // Teste 6: API com origin/widget_referrer forjados (barato; provavelmente não basta).
  // Teste 7: página hospedada em https://tunegrid.app dentro de um iframe — o YouTube recebe Referer de tunegrid.app.
  function testHosted() {
    clearStage(); mode = 7;
    var src = 'https://tunegrid.app/';
    log('TESTE 7: iframe da página hospedada ' + src);
    var f = document.createElement('iframe');
    f.src = src; f.allow = 'autoplay; encrypted-media';
    f.onload = function () { log('iframe tunegrid.app onload — olhe se o vídeo toca', 'ok'); };
    stage.appendChild(f);
  }
  function rerun() {
    if (mode === 6) return testApi(null, true);
    if (mode === 7) return testHosted();
    if (mode === 1) testApi(); else if (mode === 2) testApi('https://www.youtube-nocookie.com'); else if (mode === 3) testRaw(); else current(); }

  // ---- Controle remoto ----
  var keys = ['0', '1', '2', '3', '4', '5', '6', '7', 'ChannelUp', 'ChannelDown', 'MediaPlayPause'];
  try { keys.forEach(function (k) { tizen.tvinputdevice.registerKey(k); }); log('teclas registradas', 'ok'); }
  catch (e) { log('registerKey indisponível: ' + e, 'warn'); }

  document.addEventListener('keydown', function (e) {
    var k = e.keyCode;
    if (k === 49) testApi();
    else if (k === 50) testApi('https://www.youtube-nocookie.com');
    else if (k === 51) testRaw();
    else if (k === 52 || k === 427) { chIdx = (chIdx + 1) % grade.canais.length; rerun(); }
    else if (k === 428) { chIdx = (chIdx - 1 + grade.canais.length) % grade.canais.length; rerun(); }
    else if (k === 54) testApi(null, true);
    else if (k === 39) { chIdx = (chIdx + 1) % grade.canais.length; rerun(); }
    else if (k === 37) { chIdx = (chIdx - 1 + grade.canais.length) % grade.canais.length; rerun(); }
    else if (k === 38) testApi();
    else if (k === 40) testApi('https://www.youtube-nocookie.com');
    else if (k === 55) testHosted();
    else if (k === 53) {
      muted = !muted; log('mute = ' + muted);
      if (player && player.mute) { if (muted) player.mute(); else player.unMute(); }
    } else if (k === 13 || k === 10252) {
      if (player && player.getPlayerState) {
        if (player.getPlayerState() === 1) player.pauseVideo(); else player.playVideo();
      }
    } else if (k === 10009 || k === 8) {
      try { tizen.application.getCurrentApplication().exit(); } catch (x) { log('exit: ' + x, 'warn'); }
    } else { log('keyCode ' + k); }
  });

  // ---- Carrega grade.json: tunegrid.app (sem CORS, deve falhar fora do file://) e cópia local do Pages ----
  function loadGrade(urls) {
    var url = urls.shift();
    var xhr = new XMLHttpRequest();
    xhr.open('GET', url);
    function next(why) {
      log('grade ' + url + ': ' + why, urls.length ? 'warn' : 'err');
      if (urls.length) loadGrade(urls);
    }
    xhr.onload = function () {
      if (xhr.status !== 200) return next('HTTP ' + xhr.status);
      try { grade = JSON.parse(xhr.responseText); } catch (e) { return next('inválido: ' + e); }
      log('grade OK (' + url + '): ' + grade.canais.length + ' canais, ' + Object.keys(grade.programas).length + ' programas', 'ok');
      current();
      testApi(); // dispara o teste 1 automaticamente
    };
    xhr.onerror = function () { next('erro de rede/CORS'); };
    xhr.send();
  }
  loadGrade([GRADE_URL, '../grade.json']);
})();
