/*
 * Substituto do https://www.youtube.com/iframe_api para o app de TV empacotado (file://).
 * Define window.YT.Player com a interface que o app.js usa e repassa tudo ao player.html
 * hospedado no GitHub Pages, que roda o player oficial (origem https, sem erro 153).
 * Leituras (getCurrentTime etc.) respondem na hora com a última foto de estado recebida.
 */
(function () {
  "use strict";

  var PLAYER_URL = window.TUNEGRID_PLAYER_URL || "https://geffersonferraz.github.io/tunegrid-tizen/player.html";
  var PlayerState = { UNSTARTED: -1, ENDED: 0, PLAYING: 1, PAUSED: 2, BUFFERING: 3, CUED: 5 };
  var COMMANDS = ["loadVideoById", "cueVideoById", "playVideo", "pauseVideo", "stopVideo", "seekTo",
    "mute", "unMute", "setVolume", "loadModule", "unloadModule", "setOption"];

  function Player(elementOrId, config) {
    var self = this;
    config = config || {};
    var target = typeof elementOrId === "string" ? document.getElementById(elementOrId) : elementOrId;
    var iframe = document.createElement("iframe");
    if (target && target.id) iframe.id = target.id;
    iframe.setAttribute("tabindex", "-1");
    iframe.setAttribute("allow", "autoplay; encrypted-media; picture-in-picture");
    iframe.setAttribute("frameborder", "0");
    iframe.setAttribute("title", "YouTube");
    iframe.style.width = typeof config.width === "number" ? config.width + "px" : (config.width || "100%");
    iframe.style.height = typeof config.height === "number" ? config.height + "px" : (config.height || "100%");
    iframe.style.border = "0";

    this._iframe = iframe;
    this._events = config.events || {};
    this._ready = false;
    this._queue = [];
    this._state = { playerState: -1, currentTime: 0, duration: 0, muted: true, videoData: null, options: {} };
    this._init = { videoId: config.videoId, host: config.host, playerVars: config.playerVars || {} };

    this._onMessage = function (e) {
      if (e.source !== iframe.contentWindow) return;
      var d = e.data;
      if (!d || !d.tg) return;
      if (d.tg === "loaded") {
        self._post({ tg: "init", config: self._init });
      } else if (d.tg === "state") {
        self._applyState(d.state);
      } else if (d.tg === "ready") {
        self._ready = true;
        var q = self._queue;
        self._queue = [];
        q.forEach(function (m) { self._post(m); });
        self._fire("onReady", undefined);
      } else if (d.tg === "event") {
        if (d.name === "onStateChange" && typeof d.data === "number") self._state.playerState = d.data;
        self._fire(d.name, d.data);
      } else if (d.tg === "key") {
        var ev = new KeyboardEvent("keydown", { key: d.key, bubbles: true, cancelable: true });
        try { Object.defineProperty(ev, "keyCode", { get: function () { return d.keyCode; } }); } catch (x) {}
        document.dispatchEvent(ev);
      }
    };
    window.addEventListener("message", this._onMessage);

    iframe.src = PLAYER_URL;
    if (target && target.parentNode) target.parentNode.replaceChild(iframe, target);
    else document.body.appendChild(iframe);
  }

  Player.prototype._post = function (msg) {
    if (this._iframe.contentWindow) this._iframe.contentWindow.postMessage(msg, "*");
  };

  Player.prototype._fire = function (name, data) {
    var fn = this._events[name];
    if (typeof fn !== "function") return;
    try { fn({ target: this, data: data }); } catch (e) { setTimeout(function () { throw e; }, 0); }
  };

  Player.prototype._applyState = function (s) {
    if (!s) return;
    // Uma mudança local de som ainda não confirmada pelo player não deve ser desfeita por uma foto antiga.
    if (this._mutePending !== undefined) {
      if (s.muted === this._mutePending) this._mutePending = undefined;
      else s.muted = this._mutePending;
    }
    this._state = s;
    if (!this._state.options) this._state.options = {};
  };

  // Atualizações otimistas: o app lê logo depois de mandar (ex.: mute() seguido de isMuted()).
  Player.prototype._optimistic = function (method, args) {
    var s = this._state;
    if (method === "mute") { s.muted = true; this._mutePending = true; }
    else if (method === "unMute") { s.muted = false; this._mutePending = false; }
    else if (method === "pauseVideo") { s.playerState = PlayerState.PAUSED; }
    else if (method === "seekTo") { s.currentTime = Number(args[0]) || 0; }
    else if (method === "loadVideoById" || method === "cueVideoById") {
      var a = args[0];
      var id = a && typeof a === "object" ? a.videoId : a;
      var start = a && typeof a === "object" ? a.startSeconds : args[1];
      s.currentTime = Number(start) || 0;
      s.duration = 0;
      s.playerState = method === "loadVideoById" ? PlayerState.BUFFERING : PlayerState.CUED;
      s.videoData = { video_id: id };
    }
  };

  COMMANDS.forEach(function (method) {
    Player.prototype[method] = function () {
      var args = Array.prototype.slice.call(arguments);
      this._optimistic(method, args);
      var msg = { tg: "call", method: method, args: args };
      if (this._ready) this._post(msg);
      else this._queue.push(msg);
    };
  });

  Player.prototype.getPlayerState = function () { return this._state.playerState; };
  Player.prototype.getCurrentTime = function () { return this._state.currentTime; };
  Player.prototype.getDuration = function () { return this._state.duration; };
  Player.prototype.isMuted = function () { return this._state.muted; };
  Player.prototype.getVideoData = function () { return this._state.videoData; };
  Player.prototype.getOption = function (mod, name) { return this._state.options[mod + ":" + name]; };
  Player.prototype.getIframe = function () { return this._iframe; };
  Player.prototype.destroy = function () {
    window.removeEventListener("message", this._onMessage);
    if (this._iframe.parentNode) this._iframe.parentNode.removeChild(this._iframe);
  };

  window.YT = { Player: Player, PlayerState: PlayerState, loaded: 1 };
  setTimeout(function () {
    if (typeof window.onYouTubeIframeAPIReady === "function") window.onYouTubeIframeAPIReady();
  }, 0);
})();
