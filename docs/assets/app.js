(function () {
  "use strict";

  const APP_VERSION = "v0.9.1-beta";
  // App de TV empacotado (.wgt): a página roda em file://. O player do YouTube vem do GitHub Pages
  // (assets/yt-bridge.js + player.html) e a grade também, com a cópia do pacote como reserva.
  const IS_PACKAGED = window.location.protocol === "file:";
  const PAGES_BASE = window.TUNEGRID_PAGES_BASE || "https://geffersonferraz.github.io/tunegrid-tizen/";
  const GRADE_URLS = IS_PACKAGED ? [PAGES_BASE + "grade.json", "./grade.json"] : ["./grade.json"];

  const SVG_ICONS = {
    sun: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><line x1="12" y1="2" x2="12" y2="4"/><line x1="12" y1="20" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="6.34" y2="6.34"/><line x1="17.66" y1="17.66" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="4" y2="12"/><line x1="20" y1="12" x2="22" y2="12"/><line x1="4.93" y1="19.07" x2="6.34" y2="17.66"/><line x1="17.66" y1="6.34" x2="19.07" y2="4.93"/></svg>',
    moon: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    volOff: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>',
    volOn: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
    starOutline: '<svg class="icon" style="width:15px;height:15px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    starFilled: '<svg class="icon" style="width:15px;height:15px;" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    kidsSmile: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8.5 14.5s1.3 2 3.5 2 3.5-2 3.5-2"/><line x1="9" y1="10" x2="9.01" y2="10"/><line x1="15" y1="10" x2="15.01" y2="10"/></svg>',
    teaInfinity: '<svg viewBox="0 0 24 14" fill="none" aria-hidden="true"><path d="M6.5 2.5C4 2.5 2 4.5 2 7s2 4.5 4.5 4.5c2.2 0 3.7-1.7 5.5-4.5 1.8-2.8 3.3-4.5 5.5-4.5C20 2.5 22 4.5 22 7s-2 4.5-4.5 4.5c-2.2 0-3.7-1.7-5.5-4.5-1.8-2.8-3.3-4.5-5.5-4.5Z" stroke="url(#tg-tea-grad)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  const CAT_ICONS = {
    all: '<svg class="cat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
    kids: '<svg class="cat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8.5 14.5s1.3 2 3.5 2 3.5-2 3.5-2"/><line x1="9" y1="10" x2="9.01" y2="10"/><line x1="15" y1="10" x2="15.01" y2="10"/></svg>',
    tech: '<svg class="cat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
    games: '<svg class="cat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="4"/><line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><circle cx="16" cy="11" r="1"/><circle cx="18" cy="13" r="1"/></svg>',
    series: '<svg class="cat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="7" width="20" height="13" rx="2.5"/><polyline points="17 2 12 7 7 2"/></svg>',
    retro: '<svg class="cat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2.5"/><circle cx="8" cy="12" r="2"/><circle cx="16" cy="12" r="2"/><line x1="8" y1="14" x2="16" y2="14"/></svg>',
    anime: '<svg class="cat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.2 5.6L20 10.5l-4.5 3.7 1.4 5.8L12 16.8 7.1 20l1.4-5.8L4 10.5l5.8-1.9L12 3z"/></svg>',
    nature: '<svg class="cat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>',
    food: '<svg class="cat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 2v7c0 1.66 1.34 3 3 3h1v10"/><path d="M7 2v7"/><path d="M11 2v7"/><path d="M17 2c1.66 0 3 2.24 3 5v5h-3v10"/></svg>',
    music: '<svg class="cat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
    lifestyle: '<svg class="cat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>',
    movies: '<svg class="cat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><line x1="7" y1="4" x2="7" y2="20"/><line x1="17" y1="4" x2="17" y2="20"/><line x1="2" y1="12" x2="22" y2="12"/></svg>',
    sports: '<svg class="cat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3a14 14 0 0 0 0 18"/><path d="M12 3a14 14 0 0 1 0 18"/><line x1="3" y1="12" x2="21" y2="12"/></svg>',
    education: '<svg class="cat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5"/></svg>'
  };

  function stripLeadingEmoji(label) {
    return String(label || "").replace(/^[^\p{L}\p{N}]+/u, "").trim() || String(label || "");
  }

  const I18N = {
    pt: {
      pageTitle: "TuneGrid — Não sabe o que assistir? Só sintonizar.",
      brandTagline: "Não sabe o que assistir? Só sintonizar.",
      skipLink: "Pular para a grade de programação",
      brandAria: "TuneGrid — Página Inicial",
      kidsLock: "🔒 Modo Infantil",
      kidsLockAria: "Modo Infantil ativo — abrir controle para pais e responsáveis",
      kidsEntry: "Modo Infantil",
      kidsEntryAria: "Ativar Modo Infantil",
      kidsTagShort: "KIDS",
      kidsTagTitle: "Programação Infantil",
      teaShort: "TEA",
      teaPanel: "TEA",
      teaTitle: "Curadoria de estímulo visual, fala e aprendizagem (TEA)",
      teaFilterTitle: "Filtrar canais com selo TEA",
      emptyTea: "Nenhum canal TEA encontrado para os filtros selecionados.",
      shareChannel: "Compartilhar link deste canal",
      linkCopied: "Link copiado!",
      parentalTitle: "Área para Pais e Responsáveis",
      parentalQuestion: (a, b) => `Para sair do Modo Infantil, responda: quanto é ${a} + ${b}?`,
      parentalSubmit: "Sair do Modo Infantil",
      parentalCancel: "Cancelar",
      parentalCopyKids: "Copiar link Infantil",
      parentalError: "Resposta incorreta. Tente novamente.",
      loading: "Carregando programação...",
      tuningIn: "Sintonizando...",
      tuningFailed: "Não foi possível sintonizar",
      retryLoad: "Tentar novamente",
      loadingEpgAria: "Carregando grade de programação",
      live: "AO VIVO",
      liveAria: "Sincronizar com a transmissão ao vivo",
      paused: "PAUSADO",
      goLive: "VOLTAR AO VIVO",
      synced: "Sincronizado",
      unmute: "Ativar Som",
      unmuteAria: "Ativar som do player",
      mute: "Mudo",
      muteAria: "Silenciar player",
      captionsTitle: "Legendas (C)",
      captionsOnAria: "Ativar legendas",
      captionsOffAria: "Desativar legendas",
      captionsEnabledToast: "Legendas ativadas",
      captionsDisabledToast: "Legendas desativadas",
      fullscreen: "Tela Cheia",
      exitFullscreen: "Sair",
      tvLogin: "Entrar no YouTube",
      tvLoginSteps: [
        "No celular, abra o app SmartThings e conecte-se a esta TV.",
        "Na tela do Google, selecione um campo de texto com o controle: o celular mostra um teclado para você digitar (ou colar a senha).",
        "Depois de entrar, feche e abra o TuneGrid de novo.",
      ],
      tvLoginNote: "Sem propagandas só para contas com YouTube Premium.",
      tvLoginContinue: "Continuar",
      tvLoginCancel: "Cancelar",
      tvLoginCheck: "Verificar login",
      tvNoChannel: (n) => `Canal ${n} não encontrado`,
      tvRemoteHint: "CH ▲▼ canal · ⏯ pausar · 0–9 sintonizar · 🔴 ao vivo · 🟢 favoritar · 🟡 aleatório · 🔵 legendas",
      fullscreenAria: "Alternar tela cheia",
      langSwitchAria: "Idioma da interface",
      catFiltersAria: "Filtrar por categoria",
      langFiltersAria: "Filtrar por idioma do canal",
      timelineNavAria: "Navegação na linha do tempo",
      zapAria: "Trocar de canal",
      catAll: "Todos",
      langAll: "Todos",
      prevChannel: "Canal Anterior",
      nextChannel: "Próximo Canal",
      randomChannel: "Canal aleatório",
      scrollBack: "Voltar 30 minutos na grade",
      scrollNow: "Ir para o horário atual",
      scrollFwd: "Avançar 30 minutos na grade",
      nowBtn: "Agora",
      themeLight: "Ativar modo claro",
      themeDark: "Ativar modo escuro",
      channelsHeader: "Canais",
      now: "AGORA",
      upNext: "A seguir",
      nextEpPrefix: "Próximo episódio",
      nextBlockPrefix: "Às",
      remainingSecs: (secs) => {
        const s = Math.max(0, Math.floor(secs || 0));
        if (s < 60) return "Falta <1 min";
        const mins = Math.round(s / 60);
        if (mins === 1) return "Falta 1 min";
        if (mins >= 60) {
          const h = Math.floor(mins / 60);
          const m = mins % 60;
          if (m === 0) return h === 1 ? "Falta 1h" : `Faltam ${h}h`;
          return `Faltam ${h}h ${m}min`;
        }
        return `Faltam ${mins} min`;
      },
      pausedAt: (mmss) => `Pausado em ${mmss}`,
      behindLiveMin: (m) => (m <= 1 ? "-1 min do ao vivo" : `-${m} min do ao vivo`),
      behindLiveLabel: "Fora do ao vivo",
      liveStreamLabel: "Transmissão contínua",
      volumeAria: "Volume do player",
      reportProblem: "Reportar problema",
      reportSubject: (ch, name) => `[TuneGrid Beta] Problema no CH ${ch} - ${name}`,
      daySwitchAria: "Dia da programação",
      dayToday: "Hoje",
      daySat: "Sáb",
      daySun: "Dom",
      weekdays: ["DOM", "SEG", "TER", "QUA", "QUI", "SEX", "SÁB"],
      favoritesLabel: "Favoritos",
      favAdd: (num) => `Favoritar CH ${num}`,
      favRemove: (num) => `Remover CH ${num} dos favoritos`,
      favAddedToast: "Adicionado aos favoritos",
      favRemovedToast: "Removido dos favoritos",
      emptyFavorites: "Nenhum canal favoritado ainda. Clique na estrela ao lado de um canal.",
      emptyEpg: "Nenhum canal encontrado para os filtros selecionados.",
      offAirTitle: "Canal Fora do Ar",
      offAirDesc: "Nenhum episódio programado para esta faixa de horário.",
      videoErrorDesc: "O vídeo atual está temporariamente indisponível para reprodução incorporada.",
      recsGeneral: "Recomendações Relacionadas ao Canal",
      recsKids: "Área para Pais e Responsáveis: Sugestões Educativas",
      adultOnly: "Conteúdo destinado exclusivamente a adultos",
      recDefaultCta: "Ver detalhes",
      affiliate: "Área de curadoria. Como Associado Amazon, ganho com compras qualificadas.",
      editorial: "O TuneGrid organiza vídeos públicos em uma experiência de programação linear ao vivo para toda a família, sem algoritmos de recomendação infinita. Os vídeos são reproduzidos diretamente através da YouTube IFrame Player API oficial.",
      betaFeedback: 'O TuneGrid está em fase <strong>Beta Público</strong>. Encontrou algum vídeo indisponível ou tem sugestão de canal? Envie seu feedback para <a class="inline-link" href="mailto:contact@tunegrid.app">contact@tunegrid.app</a>.',
      privacy: "Política de Privacidade",
      terms: "Termos de Uso",
      contact: "Contato",
      loadError: "Não foi possível carregar o grade.json. Certifique-se de abrir o site através de um servidor HTTP local (ex: python3 -m http.server 8000) ou hospedagem web."
    },
    en: {
      pageTitle: "TuneGrid — Don't know what to watch? Just tune in.",
      brandTagline: "Don't know what to watch? Just tune in.",
      skipLink: "Skip to program guide",
      brandAria: "TuneGrid — Home",
      kidsLock: "🔒 Kids Mode",
      kidsLockAria: "Kids Mode active — open parental gate",
      kidsEntry: "Kids Mode",
      kidsEntryAria: "Enable Kids Mode",
      kidsTagShort: "KIDS",
      kidsTagTitle: "Kids Programming",
      teaShort: "ASD",
      teaPanel: "Autism-Friendly",
      teaTitle: "Autism-friendly visual, speech & learning curation",
      teaFilterTitle: "Filter Autism-Friendly (ASD) channels",
      emptyTea: "No Autism-Friendly (ASD) channels match the selected filters.",
      shareChannel: "Share link to this channel",
      linkCopied: "Link copied!",
      parentalTitle: "Parents & Guardians",
      parentalQuestion: (a, b) => `To exit Kids Mode, solve: what is ${a} + ${b}?`,
      parentalSubmit: "Exit Kids Mode",
      parentalCancel: "Cancel",
      parentalCopyKids: "Copy Kids link",
      parentalError: "Incorrect answer. Please try again.",
      loading: "Loading schedule...",
      tuningIn: "Tuning in...",
      tuningFailed: "Could not tune in",
      retryLoad: "Try again",
      loadingEpgAria: "Loading program guide",
      live: "ON AIR",
      liveAria: "Sync to live broadcast",
      paused: "PAUSED",
      goLive: "GO LIVE",
      synced: "Synced",
      unmute: "Unmute",
      unmuteAria: "Unmute player",
      mute: "Mute",
      muteAria: "Mute player",
      captionsTitle: "Captions (C)",
      captionsOnAria: "Turn captions on",
      captionsOffAria: "Turn captions off",
      captionsEnabledToast: "Captions on",
      captionsDisabledToast: "Captions off",
      fullscreen: "Fullscreen",
      exitFullscreen: "Exit",
      tvLogin: "Sign in to YouTube",
      tvLoginSteps: [
        "On your phone, open the SmartThings app and connect it to this TV.",
        "On the Google page, select a text field with the remote: your phone shows a keyboard to type (or paste your password).",
        "After signing in, close and reopen TuneGrid.",
      ],
      tvLoginNote: "Ad-free only for accounts with YouTube Premium.",
      tvLoginContinue: "Continue",
      tvLoginCancel: "Cancel",
      tvLoginCheck: "Check sign-in",
      tvNoChannel: (n) => `Channel ${n} not found`,
      tvRemoteHint: "CH ▲▼ channel · ⏯ pause · 0–9 tune · 🔴 live · 🟢 favorite · 🟡 random · 🔵 captions",
      fullscreenAria: "Toggle fullscreen",
      langSwitchAria: "Interface language",
      catFiltersAria: "Filter by category",
      langFiltersAria: "Filter by channel language",
      timelineNavAria: "Timeline navigation",
      zapAria: "Switch channel",
      catAll: "All",
      langAll: "All",
      prevChannel: "Previous Channel",
      nextChannel: "Next Channel",
      randomChannel: "Random channel",
      scrollBack: "Scroll guide back 30 minutes",
      scrollNow: "Jump to current time",
      scrollFwd: "Scroll guide forward 30 minutes",
      nowBtn: "Now",
      themeLight: "Switch to light mode",
      themeDark: "Switch to dark mode",
      channelsHeader: "Channels",
      now: "NOW",
      upNext: "Up next",
      nextEpPrefix: "Next episode",
      nextBlockPrefix: "At",
      remainingSecs: (secs) => {
        const s = Math.max(0, Math.floor(secs || 0));
        if (s < 60) return "<1 min left";
        const mins = Math.round(s / 60);
        if (mins >= 60) {
          const h = Math.floor(mins / 60);
          const m = mins % 60;
          return m === 0 ? `${h}h left` : `${h}h ${m}m left`;
        }
        return `${mins} min left`;
      },
      pausedAt: (mmss) => `Paused at ${mmss}`,
      behindLiveMin: (m) => (m <= 1 ? "-1 min behind live" : `-${m} min behind live`),
      behindLiveLabel: "Behind live",
      liveStreamLabel: "Live stream",
      volumeAria: "Player volume",
      reportProblem: "Report issue",
      reportSubject: (ch, name) => `[TuneGrid Beta] Issue on CH ${ch} - ${name}`,
      daySwitchAria: "Schedule day",
      dayToday: "Today",
      daySat: "Sat",
      daySun: "Sun",
      weekdays: ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"],
      favoritesLabel: "Favorites",
      favAdd: (num) => `Favorite CH ${num}`,
      favRemove: (num) => `Remove CH ${num} from favorites`,
      favAddedToast: "Added to favorites",
      favRemovedToast: "Removed from favorites",
      emptyFavorites: "No favorite channels yet. Click the star next to any channel.",
      emptyEpg: "No channels match the selected filters.",
      offAirTitle: "Channel Off Air",
      offAirDesc: "No episodes scheduled for this time slot.",
      videoErrorDesc: "The current video is temporarily unavailable for embedded playback.",
      recsGeneral: "Recommendations Related to This Channel",
      recsKids: "Parents & Guardians Area: Educational Suggestions",
      adultOnly: "Content intended exclusively for adults",
      recDefaultCta: "View details",
      affiliate: "Curated area. As an Amazon Associate, I earn from qualifying purchases.",
      editorial: "TuneGrid organizes public videos into a live linear TV schedule experience for the whole family, free from endless recommendation algorithms. Videos are streamed directly via the official YouTube IFrame Player API.",
      betaFeedback: 'TuneGrid is currently in <strong>Public Beta</strong>. Found an unavailable video or have a channel suggestion? Send your feedback to <a class="inline-link" href="mailto:contact@tunegrid.app">contact@tunegrid.app</a>.',
      privacy: "Privacy Policy",
      terms: "Terms of Use",
      contact: "Contact",
      loadError: "Could not load grade.json. Make sure to open the site via a local HTTP server (e.g. python3 -m http.server 8000) or web hosting."
    }
  };

  const PIXELS_PER_MIN = 6;
  const SHOW_AFFILIATE_RECS = false; // Feature flag MVP: altere para true para reativar a vitrine de afiliados

  let gradeData = null;
  let isLoadingGrade = false;
  let currentLang = getInitialLang();
  let currentTheme = getInitialTheme();
  let activeCategory = "all";
  let activeLangFilter = "all";
  let activeEPGDay = "today";
  let onlyFavorites = false;
  let onlyTea = false;
  let favoriteChannels = getInitialFavorites();
  let activeChannelNumero = null;
  let player = null;
  let playerReady = false;
  let ytApiReady = false;
  let playerCreated = false;
  let isPlayerMuted = true;
  let hasCustomVolume = hasSavedCustomVolume();
  let savedVolume = getInitialVolume();
  let captionsEnabled = getInitialCaptions();
  let captionsRetryTimer = null;
  let isPlayerPaused = false;
  let isTimeshifted = false;
  let isSyncingChannel = false;
  let pendingSyncTarget = null;
  let syncingGuardTimer = null;
  let pausedAtTs = 0;
  let currentVideoId = null;
  let playingSlotMeta = null;
  let earlyAdvancedContext = null;
  let currentPlayingSlotKey = null;
  let lastRenderedDateKey = "";
  let failedVideoIds = new Set();
  let isKidsLocked = false;
  let isTvMode = false;
  let parentalA = 4;
  let parentalB = 5;
  let syncToastTimer = null;
  let isFollowingNow = true;
  let isProgrammaticHScroll = false;
  let programmaticHScrollTimer = null;
  let lastKnownScrollLeft = 0;

  function getInitialFavorites() {
    try {
      const raw = localStorage.getItem("tunegrid_favorites");
      const arr = raw ? JSON.parse(raw) : [];
      if (Array.isArray(arr)) return new Set(arr.map(String));
    } catch (e) {}
    return new Set();
  }

  function saveFavorites() {
    try {
      localStorage.setItem("tunegrid_favorites", JSON.stringify(Array.from(favoriteChannels)));
    } catch (e) {}
  }

  function pruneStaleFavorites() {
    if (!gradeData || !Array.isArray(gradeData.canais)) return;
    const validIds = new Set(gradeData.canais.map((c) => String(c.numero)));
    let changed = false;
    favoriteChannels.forEach((num) => {
      if (!validIds.has(num)) {
        favoriteChannels.delete(num);
        changed = true;
      }
    });
    if (changed) saveFavorites();
    updateFavoritesUI();
  }

  function initAnalytics() {
    if (isKidsLocked) return;
    if (window.location.protocol !== "https:") return;
    const meta = document.querySelector('meta[name="cf-analytics-token"]');
    const token = meta ? (meta.getAttribute("content") || "").trim() : "";
    if (!token) return;
    const s = document.createElement("script");
    s.defer = true;
    s.src = "https://static.cloudflareinsights.com/beacon.min.js";
    s.setAttribute("data-cf-beacon", JSON.stringify({ token }));
    document.head.appendChild(s);
  }

  function hasSavedCustomVolume() {
    try {
      const raw = localStorage.getItem("tunegrid_volume");
      return raw !== null && raw !== "" && !Number.isNaN(Number(raw));
    } catch (e) {}
    return false;
  }

  function getInitialVolume() {
    try {
      const v = Number(localStorage.getItem("tunegrid_volume"));
      if (!Number.isNaN(v) && v >= 0 && v <= 100) return v;
    } catch (e) {}
    return 100;
  }

  function getInitialCaptions() {
    try {
      return localStorage.getItem("tunegrid_captions") === "1";
    } catch (e) {}
    return false;
  }

  function formatMMSS(totalSeconds) {
    const s = Math.max(0, Math.floor(totalSeconds || 0));
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  }

  function getInitialLang() {
    try {
      const saved = localStorage.getItem("tunegrid_lang");
      if (saved === "pt" || saved === "en") return saved;
    } catch (e) {}
    return (navigator.language || "").toLowerCase().startsWith("en") ? "en" : "pt";
  }

  function getInitialTheme() {
    try {
      const saved = localStorage.getItem("tunegrid_theme");
      if (saved === "dark" || saved === "light") return saved;
    } catch (e) {}
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function applyTheme(theme) {
    currentTheme = theme;
    const btn = document.getElementById("theme-btn");
    const t = I18N[currentLang];
    if (theme === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
      if (btn) {
        btn.innerHTML = SVG_ICONS.sun;
        btn.title = t.themeLight;
        btn.setAttribute("aria-label", t.themeLight);
      }
    } else {
      document.documentElement.removeAttribute("data-theme");
      if (btn) {
        btn.innerHTML = SVG_ICONS.moon;
        btn.title = t.themeDark;
        btn.setAttribute("aria-label", t.themeDark);
      }
    }
  }

  function detectTvMode(params) {
    if (params.get("tv") === "0" || params.get("modo") === "desktop" || params.get("mode") === "desktop") {
      return false;
    }
    if (params.get("modo") === "tv" || params.get("mode") === "tv" || params.get("tv") === "1") {
      return true;
    }
    const ua = navigator.userAgent || "";
    return /smart-?tv|tizen|web0s|webos|hbbtv|bravia|googletv|android\s?tv|\baft[a-z0-9]|netcast|viera|crkey|hisense|vidaa|roku/i.test(ua);
  }

  function initPreferences() {
    const params = new URLSearchParams(window.location.search);
    isTvMode = detectTvMode(params);
    if (isTvMode) registerTvKeys();
    document.body.classList.toggle("is-tv-mode", isTvMode);
    const urlKids = params.get("modo") === "kids" || params.get("mode") === "kids";
    let sessionKids = false;
    try { sessionKids = sessionStorage.getItem("tunegrid_kids_lock") === "1"; } catch (e) {}

    if (urlKids || sessionKids) {
      isKidsLocked = true;
      try { sessionStorage.setItem("tunegrid_kids_lock", "1"); } catch (e) {}
      if (!urlKids) {
        try {
          const u = new URL(window.location.href);
          u.searchParams.set("modo", "kids");
          window.history.replaceState(null, "", u.pathname + u.search + u.hash);
        } catch (e) {}
      }
      activeCategory = "kids";
      activeLangFilter = "all";
      document.getElementById("epg-categories-bar").style.display = "none";
      document.getElementById("lang-filters").style.display = "none";
      document.getElementById("fav-filter-btn").style.display = "none";
      document.getElementById("kids-lock-pill").style.display = "inline-flex";
      document.getElementById("kids-entry-btn").style.display = "none";
      const taglineEl = document.getElementById("brand-tagline");
      if (taglineEl) taglineEl.style.display = "none";
      document.getElementById("brand-link").setAttribute("href", "./index.html?modo=kids");
      document.getElementById("link-privacy").setAttribute("href", "./privacidade.html?modo=kids");
      document.getElementById("link-terms").setAttribute("href", "./termos.html?modo=kids");
    } else {
      document.getElementById("kids-entry-btn").style.display = "inline-flex";
    }

    applyTheme(currentTheme);

    if (window.matchMedia) {
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      const handleSystemTheme = (e) => {
        try {
          if (!localStorage.getItem("tunegrid_theme")) {
            applyTheme(e.matches ? "dark" : "light");
          }
        } catch (err) {}
      };
      if (mq.addEventListener) mq.addEventListener("change", handleSystemTheme);
    }

    applyLanguage();
    updateClockUI();
  }

  function toggleTheme() {
    const next = currentTheme === "light" ? "dark" : "light";
    applyTheme(next);
    try { localStorage.setItem("tunegrid_theme", next); } catch (e) {}
  }

  function setLang(lang) {
    if (lang !== "pt" && lang !== "en") return;
    currentLang = lang;
    try { localStorage.setItem("tunegrid_lang", lang); } catch (e) {}
    applyLanguage();
    updateClockUI();
    if (gradeData) {
      renderCategoryFilters();
      renderEPG();
      syncCurrentChannel(false);
    }
  }

  function applyLanguage() {
    const t = I18N[currentLang];
    document.documentElement.lang = currentLang === "en" ? "en" : "pt-BR";
    document.title = t.pageTitle;

    const btnPt = document.getElementById("lang-pt");
    const btnEn = document.getElementById("lang-en");
    btnPt.classList.toggle("active", currentLang === "pt");
    btnEn.classList.toggle("active", currentLang === "en");
    btnPt.setAttribute("aria-pressed", String(currentLang === "pt"));
    btnEn.setAttribute("aria-pressed", String(currentLang === "en"));

    document.getElementById("skip-link").textContent = t.skipLink;
    document.getElementById("brand-link").setAttribute("aria-label", t.brandAria);
    const taglineEl = document.getElementById("brand-tagline");
    if (taglineEl) taglineEl.textContent = t.brandTagline;
    const versionEl = document.getElementById("app-version");
    if (versionEl) versionEl.textContent = `TuneGrid ${APP_VERSION}`;
    const kidsLockEl = document.getElementById("kids-lock-pill");
    kidsLockEl.textContent = t.kidsLock;
    kidsLockEl.setAttribute("aria-label", t.kidsLockAria);
    document.getElementById("kids-entry-label").textContent = t.kidsEntry;
    document.getElementById("kids-entry-btn").setAttribute("aria-label", t.kidsEntryAria);
    setButtonTitleAria("share-ch-btn", t.shareChannel);
    document.getElementById("parental-title").textContent = t.parentalTitle;
    document.getElementById("parental-question").textContent = t.parentalQuestion(parentalA, parentalB);
    document.getElementById("parental-submit-btn").textContent = t.parentalSubmit;
    document.getElementById("parental-cancel-btn").textContent = t.parentalCancel;
    document.getElementById("parental-copy-btn").textContent = t.parentalCopyKids;
    document.getElementById("parental-error").textContent = t.parentalError;

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (t[key]) el.textContent = t[key];
    });

    document.getElementById("lang-switch").setAttribute("aria-label", t.langSwitchAria);
    document.getElementById("category-filters").setAttribute("aria-label", t.catFiltersAria);
    document.getElementById("lang-filters").setAttribute("aria-label", t.langFiltersAria);
    document.getElementById("timeline-nav").setAttribute("aria-label", t.timelineNavAria);
    document.getElementById("zap-group").setAttribute("aria-label", t.zapAria);
    document.getElementById("day-switch").setAttribute("aria-label", t.daySwitchAria);
    document.getElementById("day-today").textContent = t.dayToday;
    document.getElementById("day-sat").textContent = t.daySat;
    document.getElementById("day-sun").textContent = t.daySun;
    document.getElementById("volume-slider").setAttribute("aria-label", t.volumeAria);
    document.getElementById("report-ch-label").textContent = t.reportProblem;
    const ytLoginLabel = document.getElementById("yt-login-label");
    if (ytLoginLabel) ytLoginLabel.textContent = t.tvLogin;
    if (isTvMode) {
      const hint = document.getElementById("kbd-hint");
      if (hint) hint.textContent = t.tvRemoteHint;
    }

    setButtonTitleAria("btn-prev-ch", t.prevChannel);
    setButtonTitleAria("btn-random-ch", t.randomChannel);
    setButtonTitleAria("btn-next-ch", t.nextChannel);
    setButtonTitleAria("btn-scroll-back", t.scrollBack);
    setButtonTitleAria("btn-scroll-now", t.scrollNow);
    setButtonTitleAria("btn-scroll-fwd", t.scrollFwd);
    applyTheme(currentTheme);

    document.getElementById("live-badge").setAttribute("aria-label", t.liveAria);
    updateLiveBadgeUI();
    document.getElementById("btn-now-label").textContent = t.nowBtn;
    updateChannelsHeaderCount(gradeData ? getFilteredChannels().length : null);
    document.getElementById("now-tag").textContent = t.now;
    document.getElementById("upnext-label").textContent = t.upNext;
    document.getElementById("epg-empty").textContent = t.emptyEpg;
    const skelEl = document.getElementById("epg-skeleton");
    if (skelEl) skelEl.setAttribute("aria-label", t.loadingEpgAria);
    const retryBtn = document.getElementById("retry-grade-btn");
    if (retryBtn) retryBtn.textContent = t.retryLoad;
    const bootLabel = document.getElementById("boot-label");
    if (bootLabel) {
      const bootWrap = document.getElementById("yt-player");
      bootLabel.textContent = (bootWrap && bootWrap.classList.contains("is-error")) ? t.tuningFailed : t.tuningIn;
    }
    document.getElementById("off-air-title").textContent = t.offAirTitle;
    document.getElementById("off-air-desc").textContent = t.offAirDesc;
    document.getElementById("affiliate-disclaimer").textContent = t.affiliate;
    document.getElementById("editorial-text").textContent = t.editorial;
    document.getElementById("beta-feedback-text").innerHTML = t.betaFeedback;
    document.getElementById("link-privacy").textContent = t.privacy;
    document.getElementById("link-terms").textContent = t.terms;
    document.getElementById("link-contact").textContent = t.contact;

    if (!gradeData) {
      document.getElementById("now-program-title").textContent = t.loading;
      const errText = document.getElementById("error-banner-text");
      if (errText && errText.textContent) {
        errText.textContent = t.loadError;
      }
    }

    updateFullscreenUI();
    updateMuteUI();
    updateCaptionsUI();
    if (captionsEnabled) applyCaptionsToPlayer(false);
    updateFavoritesUI();
    updateTeaFilterUI();
  }

  function setButtonTitleAria(id, text) {
    const el = document.getElementById(id);
    if (!el) return;
    el.title = text;
    el.setAttribute("aria-label", text);
  }

  function updateClockUI() {
    const clockEl = document.getElementById("epg-clock");
    if (!clockEl) return;
    const now = new Date();
    const day = I18N[currentLang].weekdays[now.getDay()];
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    clockEl.textContent = `${day} • ${hh}:${mm}`;
  }

  function renderCategoryFilters() {
    const bar = document.getElementById("epg-categories-bar");
    const container = document.getElementById("category-filters");
    if (!container || !bar) return;
    const categorias = (gradeData && Array.isArray(gradeData.categorias)) ? gradeData.categorias : [];

    if (isKidsLocked || categorias.length <= 1) {
      bar.style.display = "none";
      container.innerHTML = "";
      return;
    }

    bar.style.display = "block";
    const t = I18N[currentLang];
    container.innerHTML = "";

    const appendCatPill = (id, label, isActive) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "filter-pill" + (isActive ? " active" : "");
      btn.setAttribute("data-cat", id);
      btn.setAttribute("aria-pressed", String(isActive));
      const iconHtml = CAT_ICONS[id] || CAT_ICONS.all;
      if (iconHtml) btn.innerHTML = iconHtml;
      const textSpan = document.createElement("span");
      textSpan.textContent = stripLeadingEmoji(label);
      btn.appendChild(textSpan);
      btn.addEventListener("click", () => setCategory(id));
      container.appendChild(btn);
    };

    appendCatPill("all", t.catAll, activeCategory === "all");

    categorias.forEach((cat) => {
      appendCatPill(cat.id, cat[currentLang] || cat.pt || cat.en || cat.id, activeCategory === cat.id);
    });
  }

  function updateFavoritesUI() {
    const t = I18N[currentLang];
    const filterBtn = document.getElementById("fav-filter-btn");
    const filterLabel = document.getElementById("fav-filter-label");
    const count = favoriteChannels.size;
    if (filterLabel) {
      filterLabel.textContent = count > 0 ? `${t.favoritesLabel} (${count})` : t.favoritesLabel;
    }
    if (filterBtn) {
      filterBtn.classList.toggle("active", onlyFavorites);
      filterBtn.setAttribute("aria-pressed", String(onlyFavorites));
    }

    const panelFavBtn = document.getElementById("fav-ch-btn");
    if (panelFavBtn) {
      const isFav = Boolean(activeChannelNumero && favoriteChannels.has(activeChannelNumero));
      panelFavBtn.classList.toggle("is-fav", isFav);
      panelFavBtn.setAttribute("aria-pressed", String(isFav));
      const label = activeChannelNumero ? (isFav ? t.favRemove(activeChannelNumero) : t.favAdd(activeChannelNumero)) : t.favoritesLabel;
      panelFavBtn.title = label;
      panelFavBtn.setAttribute("aria-label", label);
      panelFavBtn.innerHTML = isFav ? SVG_ICONS.starFilled : SVG_ICONS.starOutline;
    }
  }

  function toggleFavorite(numero) {
    if (!numero) return;
    const key = String(numero);
    const t = I18N[currentLang];
    if (favoriteChannels.has(key)) {
      favoriteChannels.delete(key);
      showSyncToast(t.favRemovedToast);
    } else {
      favoriteChannels.add(key);
      showSyncToast(t.favAddedToast);
    }
    saveFavorites();
    updateFavoritesUI();
    if (gradeData) renderEPG();
  }

  function toggleFavoritesFilter() {
    if (isKidsLocked) return;
    onlyFavorites = !onlyFavorites;
    updateFavoritesUI();
    onFilterChange();
  }

  function updateTeaFilterUI() {
    const t = I18N[currentLang];
    const btn = document.getElementById("tea-filter-btn");
    const label = document.getElementById("tea-filter-label");
    if (label) label.textContent = t.teaShort;
    if (btn) {
      btn.classList.toggle("active", onlyTea);
      btn.setAttribute("aria-pressed", String(onlyTea));
      btn.title = t.teaFilterTitle;
      btn.setAttribute("aria-label", t.teaFilterTitle);
    }
  }

  function toggleTeaFilter() {
    onlyTea = !onlyTea;
    if (onlyTea) {
      onlyFavorites = false;
      updateFavoritesUI();
      if (!isKidsLocked && activeCategory !== "all") {
        activeCategory = "all";
        document.querySelectorAll("[data-cat]").forEach((b) => {
          const active = b.getAttribute("data-cat") === "all";
          b.classList.toggle("active", active);
          b.setAttribute("aria-pressed", String(active));
        });
      }
    }
    updateTeaFilterUI();
    onFilterChange();
  }

  function getFilteredChannels() {
    if (!gradeData || !Array.isArray(gradeData.canais)) return [];
    const filtered = gradeData.canais.filter((ch) => {
      const catOk = isKidsLocked ? ch.categoria === "kids" : (activeCategory === "all" || ch.categoria === activeCategory);
      const langOk = isKidsLocked ? true : (activeLangFilter === "all" || ch.idioma === activeLangFilter);
      const favOk = (!onlyFavorites || isKidsLocked) ? true : favoriteChannels.has(ch.numero);
      const teaOk = !onlyTea ? true : ch.selo === "tea";
      return catOk && langOk && favOk && teaOk;
    });
    return filtered.slice().sort((a, b) => {
      const af = favoriteChannels.has(a.numero) ? 0 : 1;
      const bf = favoriteChannels.has(b.numero) ? 0 : 1;
      return af - bf;
    });
  }

  function setCategory(cat) {
    if (isKidsLocked || (activeCategory === cat && !onlyTea)) return;
    if (onlyTea) {
      onlyTea = false;
      updateTeaFilterUI();
    }
    activeCategory = cat;
    document.querySelectorAll("[data-cat]").forEach((b) => {
      const active = b.getAttribute("data-cat") === cat;
      b.classList.toggle("active", active);
      b.setAttribute("aria-pressed", String(active));
      if (active && b.scrollIntoView) {
        b.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
      }
    });
    onFilterChange();
  }

  function setLangFilter(lf) {
    if (isKidsLocked || activeLangFilter === lf) return;
    activeLangFilter = lf;
    document.querySelectorAll("[data-lang-filter]").forEach((b) => {
      const active = b.getAttribute("data-lang-filter") === lf;
      b.classList.toggle("active", active);
      b.setAttribute("aria-pressed", String(active));
    });
    onFilterChange();
  }

  function onFilterChange() {
    const prevChannel = activeChannelNumero;
    const emptyEl = document.getElementById("epg-empty");
    const hadNoChannels = Boolean(emptyEl && emptyEl.style.display === "block");
    const list = getFilteredChannels();
    if (list.length > 0 && !list.some((c) => c.numero === activeChannelNumero)) {
      activeChannelNumero = list[0].numero;
    }
    const channelChanged = activeChannelNumero !== prevChannel;
    const gridWrapper = document.getElementById("epg-grid-wrapper");
    const wasHidden = gridWrapper && gridWrapper.style.display === "none";
    renderEPG();
    if (wasHidden && isViewingToday()) {
      scrollToNow(true);
    }
    scrollActiveChannelIntoView(true);
    requestAnimationFrame(() => {
      if (wasHidden && isViewingToday()) scrollToNow(true);
      scrollActiveChannelIntoView(true);
    });
    if (list.length === 0 || channelChanged || hadNoChannels) {
      syncCurrentChannel(true);
    }
  }

  function matchesDayGroup(dias, date) {
    if (!dias || dias === "todos" || dias === "all") return true;
    const d = date.getDay();
    const dayKeys = ["dom", "seg", "ter", "qua", "qui", "sex", "sab"];
    const todayKey = dayKeys[d];

    if (Array.isArray(dias)) {
      return dias.includes(todayKey) || dias.includes("todos");
    }
    if (dias === "seg-sex") return d >= 1 && d <= 5;
    if (dias === "sab-dom") return d === 0 || d === 6;
    if (dias === "sab") return d === 6;
    if (dias === "dom") return d === 0;
    return dias.split(",").map((s) => s.trim()).includes(todayKey);
  }

  function timeToMinutes(hhmm, isEnd) {
    if (!hhmm) return 0;
    if (isEnd && (hhmm === "24:00" || hhmm === "23:59")) return 24 * 60;
    const parts = hhmm.split(":").map(Number);
    return (parts[0] || 0) * 60 + (parts[1] || 0);
  }

  function getLocalDateKey(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function getSlotKey(slot) {
    if (!slot || !slot.episodio || !slot.block) return null;
    return `${slot.dateKey || ""}|${slot.block.inicio}|${slot.episodio.id}`;
  }

  function isEarlyAdvancedFor(slot) {
    return Boolean(
      earlyAdvancedContext &&
      slot &&
      slot.episodio &&
      slot.block &&
      playingSlotMeta &&
      earlyAdvancedContext.dateKey === slot.dateKey &&
      earlyAdvancedContext.blockInicio === slot.block.inicio &&
      earlyAdvancedContext.videoId === slot.episodio.id
    );
  }

  function getDayOfYear(date) {
    const utcNow = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
    const utcStart = Date.UTC(date.getFullYear(), 0, 0);
    return Math.floor((utcNow - utcStart) / 86400000);
  }

  function getDayBlocks(canal, date) {
    const blocks = (canal.gradeSemanal || [])
      .filter((b) => matchesDayGroup(b.dias, date))
      .slice()
      .sort((a, b) => timeToMinutes(a.inicio, false) - timeToMinutes(b.inicio, false));
    if (blocks.length === 0 && canal.fallbackProgramaId && gradeData && gradeData.programas[canal.fallbackProgramaId]) {
      blocks.push({ inicio: "00:00", fim: "24:00", programaId: canal.fallbackProgramaId });
    }
    return blocks;
  }

  function resolveLiveSlot(canal, nowDate) {
    const nowSecs = nowDate.getHours() * 3600 + nowDate.getMinutes() * 60 + nowDate.getSeconds();
    const nowMins = Math.floor(nowSecs / 60);
    const dayBlocks = getDayBlocks(canal, nowDate);

    const activeIdx = dayBlocks.findIndex((b) => {
      const startM = timeToMinutes(b.inicio, false);
      const endM = timeToMinutes(b.fim, true);
      return nowMins >= startM && nowMins < endM;
    });
    const activeBlock = activeIdx >= 0 ? dayBlocks[activeIdx] : null;
    let nextBlock = activeIdx >= 0 && activeIdx + 1 < dayBlocks.length ? dayBlocks[activeIdx + 1] : null;
    if (!nextBlock && activeIdx >= 0) {
      const tomorrow = new Date(nowDate);
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tomorrowBlocks = getDayBlocks(canal, tomorrow);
      if (tomorrowBlocks.length > 0) nextBlock = tomorrowBlocks[0];
    }
    const dateKey = getLocalDateKey(nowDate);

    let progId = activeBlock ? activeBlock.programaId : canal.fallbackProgramaId;
    let programa = gradeData && gradeData.programas ? gradeData.programas[progId] : null;
    if (!programa || !Array.isArray(programa.episodios) || programa.episodios.length === 0) {
      return null;
    }

    let validEpisodes = programa.episodios.filter((ep) => !failedVideoIds.has(ep.id));
    if (validEpisodes.length === 0 && canal.fallbackProgramaId && canal.fallbackProgramaId !== progId) {
      const fbProg = gradeData.programas[canal.fallbackProgramaId];
      if (fbProg && Array.isArray(fbProg.episodios)) {
        const fbValid = fbProg.episodios.filter((ep) => !failedVideoIds.has(ep.id));
        if (fbValid.length > 0) {
          progId = canal.fallbackProgramaId;
          programa = fbProg;
          validEpisodes = fbValid;
        }
      }
    }
    const pool = validEpisodes.length > 0 ? validEpisodes : programa.episodios;

    const blockStartSecs = activeBlock ? timeToMinutes(activeBlock.inicio, false) * 60 : 0;
    const elapsedInBlock = Math.max(0, nowSecs - blockStartSecs);
    const totalPlaylistSecs = pool.reduce((acc, ep) => acc + Math.max(1, ep.duracao || 600), 0);

    // Rotaciona o episódio inicial por dia e bloco, mantendo o início de cada bloco sempre em 00:00
    const startEpIdx = pool.length > 0
      ? (getDayOfYear(nowDate) + Math.max(0, activeIdx)) % pool.length
      : 0;
    let cursor = elapsedInBlock % totalPlaylistSecs;

    for (let step = 0; step < pool.length; step++) {
      const idx = (startEpIdx + step) % pool.length;
      const ep = pool[idx];
      const dur = Math.max(1, ep.duracao || 600);
      if (cursor < dur) {
        const nextEp = pool[(idx + 1) % pool.length];
        return {
          dateKey,
          programa,
          block: activeBlock || { inicio: "00:00", fim: "24:00", programaId: progId },
          nextBlock,
          episodio: ep,
          nextEpisodio: pool.length > 1 ? nextEp : null,
          startSeconds: Math.floor(cursor),
          durationSeconds: dur,
          remainingSeconds: Math.floor(dur - cursor)
        };
      }
      cursor -= dur;
    }

    const first = pool[startEpIdx] || pool[0];
    const second = pool[(startEpIdx + 1) % pool.length];
    return {
      dateKey,
      programa,
      block: activeBlock || { inicio: "00:00", fim: "24:00", programaId: progId },
      nextBlock,
      episodio: first,
      nextEpisodio: pool.length > 1 ? second : null,
      startSeconds: 0,
      durationSeconds: first.duracao || 600,
      remainingSeconds: first.duracao || 600
    };
  }

  function setEPGDay(day) {
    if (day !== "today" && day !== "sat" && day !== "sun") return;
    activeEPGDay = day;
    const map = { today: "day-today", sat: "day-sat", sun: "day-sun" };
    Object.entries(map).forEach(([k, id]) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      const active = k === day;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    renderEPG();
    if (isViewingToday()) {
      scrollToNow();
    } else {
      document.getElementById("timeline-scroll").scrollLeft = 7 * 60 * PIXELS_PER_MIN;
    }
  }

  function getSelectedEPGDate() {
    const now = new Date();
    if (activeEPGDay === "today") return now;
    const targetDow = activeEPGDay === "sat" ? 6 : 0;
    const d = new Date(now);
    const diff = (targetDow - d.getDay() + 7) % 7;
    d.setDate(d.getDate() + diff);
    return d;
  }

  function isViewingToday() {
    if (activeEPGDay === "today") return true;
    const dow = new Date().getDay();
    return (activeEPGDay === "sat" && dow === 6) || (activeEPGDay === "sun" && dow === 0);
  }

  function updateChannelsHeaderCount(count) {
    const headerEl = document.getElementById("epg-col-header");
    if (!headerEl) return;
    const label = I18N[currentLang].channelsHeader;
    headerEl.textContent = typeof count === "number" ? `${label} (${count})` : label;
  }

  function renderEPG() {
    const channels = getFilteredChannels();
    updateChannelsHeaderCount(channels.length);
    const skelEl = document.getElementById("epg-skeleton");
    const gridWrapper = document.getElementById("epg-grid-wrapper");
    const emptyEl = document.getElementById("epg-empty");
    const listEl = document.getElementById("channels-list");
    const rowsEl = document.getElementById("programs-rows");
    const rulerEl = document.getElementById("time-ruler");
    const innerEl = document.getElementById("timeline-inner");

    if (skelEl) {
      skelEl.style.display = "none";
      skelEl.setAttribute("aria-busy", "false");
    }

    if (channels.length === 0) {
      gridWrapper.style.display = "none";
      emptyEl.textContent = onlyTea
        ? I18N[currentLang].emptyTea
        : (onlyFavorites ? I18N[currentLang].emptyFavorites : I18N[currentLang].emptyEpg);
      emptyEl.style.display = "block";
      return;
    }

    gridWrapper.style.display = "flex";
    emptyEl.style.display = "none";

    const totalWidth = 24 * 60 * PIXELS_PER_MIN;
    innerEl.style.width = totalWidth + "px";

    if (rulerEl.childElementCount === 0) {
      const rulerFrag = document.createDocumentFragment();
      for (let m = 0; m < 24 * 60; m += 30) {
        const tick = document.createElement("div");
        tick.className = "ruler-tick";
        tick.style.left = (m * PIXELS_PER_MIN) + "px";
        tick.style.width = (30 * PIXELS_PER_MIN) + "px";
        const hh = String(Math.floor(m / 60)).padStart(2, "0");
        const mm = String(m % 60).padStart(2, "0");
        tick.textContent = `${hh}:${mm}`;
        rulerFrag.appendChild(tick);
      }
      rulerEl.appendChild(rulerFrag);
    }

    const listFrag = document.createDocumentFragment();
    const rowsFrag = document.createDocumentFragment();

    const epgDate = getSelectedEPGDate();
    const viewingToday = isViewingToday();
    const now = new Date();
    lastRenderedDateKey = getLocalDateKey(now);
    const nowMins = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;

    const t = I18N[currentLang];

    channels.forEach((ch) => {
      const isActive = ch.numero === activeChannelNumero;
      const isFav = favoriteChannels.has(ch.numero);
      const rowWrap = document.createElement("div");
      rowWrap.className = "channel-row-label" + (isActive ? " active" : "");
      rowWrap.dataset.channel = String(ch.numero);

      const mainBtn = document.createElement("button");
      mainBtn.type = "button";
      mainBtn.className = "channel-row-main";
      if (isActive) mainBtn.setAttribute("aria-current", "true");
      const showKidsTag = ch.categoria === "kids" && !isKidsLocked;
      const isTeaChannel = ch.selo === "tea";
      const badgeParts = [];
      if (showKidsTag) badgeParts.push(t.kidsTagTitle);
      if (isTeaChannel) badgeParts.push(t.teaTitle);
      mainBtn.setAttribute(
        "aria-label",
        badgeParts.length ? `CH ${ch.numero} ${ch.nome} — ${badgeParts.join(" • ")}` : `CH ${ch.numero} ${ch.nome}`
      );

      const stack = document.createElement("div");
      stack.className = "ch-meta-stack";
      const numRow = document.createElement("span");
      numRow.className = "ch-num-row";
      const numSpan = document.createElement("span");
      numSpan.className = "ch-num";
      numSpan.textContent = `CH ${ch.numero}`;
      numRow.appendChild(numSpan);
      if (showKidsTag) {
        const kidsBadge = document.createElement("span");
        kidsBadge.className = "kids-badge kids-badge-sm";
        kidsBadge.title = t.kidsTagTitle;
        kidsBadge.setAttribute("aria-label", t.kidsTagTitle);
        kidsBadge.innerHTML = `${SVG_ICONS.kidsSmile}<span>${t.kidsTagShort}</span>`;
        numRow.appendChild(kidsBadge);
      }
      if (isTeaChannel) {
        const teaBadge = document.createElement("span");
        teaBadge.className = "tea-badge tea-badge-sm";
        teaBadge.title = t.teaTitle;
        teaBadge.setAttribute("aria-label", t.teaTitle);
        teaBadge.innerHTML = `${SVG_ICONS.teaInfinity}<span>${t.teaShort}</span>`;
        numRow.appendChild(teaBadge);
      }
      const nameSpan = document.createElement("span");
      nameSpan.className = "ch-name";
      nameSpan.textContent = ch.nome;
      stack.appendChild(numRow);
      stack.appendChild(nameSpan);

      const langBadge = document.createElement("span");
      langBadge.className = "ch-lang-badge";
      langBadge.setAttribute("aria-hidden", "true");
      langBadge.textContent = ch.idioma === "en" ? "EN" : "PT";

      mainBtn.appendChild(stack);
      mainBtn.appendChild(langBadge);
      mainBtn.addEventListener("click", () => selectChannel(ch.numero));

      const favBtn = document.createElement("button");
      favBtn.type = "button";
      favBtn.className = "fav-row-btn" + (isFav ? " is-fav" : "");
      favBtn.setAttribute("aria-pressed", String(isFav));
      const favLabel = isFav ? t.favRemove(ch.numero) : t.favAdd(ch.numero);
      favBtn.title = favLabel;
      favBtn.setAttribute("aria-label", favLabel);
      favBtn.innerHTML = isFav ? SVG_ICONS.starFilled : SVG_ICONS.starOutline;
      favBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleFavorite(ch.numero);
      });

      rowWrap.appendChild(mainBtn);
      rowWrap.appendChild(favBtn);
      listFrag.appendChild(rowWrap);

      const row = document.createElement("div");
      row.className = "program-row" + (isActive ? " active" : "");
      row.dataset.channel = String(ch.numero);

      const blocks = getDayBlocks(ch, epgDate);

      blocks.forEach((b) => {
        const prog = gradeData.programas[b.programaId];
        if (!prog) return;
        const startM = timeToMinutes(b.inicio, false);
        const endM = timeToMinutes(b.fim, true);
        const durM = Math.max(15, endM - startM);
        const isLiveBlock = viewingToday && nowMins >= startM && nowMins < endM;
        const isPastBlock = viewingToday && endM <= nowMins;

        const el = document.createElement("button");
        el.type = "button";
        el.className = "program-block" + (isLiveBlock ? " is-live-block" : "") + (isPastBlock ? " is-past-block" : "");
        el.style.left = (startM * PIXELS_PER_MIN) + "px";
        el.style.width = Math.max(40, durM * PIXELS_PER_MIN - 4) + "px";
        el.setAttribute("aria-label", `CH ${ch.numero} ${ch.nome}: ${prog.nome}, ${b.inicio} - ${b.fim}`);

        const labelSpan = document.createElement("span");
        labelSpan.className = "program-label";

        if (isLiveBlock) {
          const dot = document.createElement("span");
          dot.className = "program-live-dot";
          dot.setAttribute("aria-hidden", "true");
          labelSpan.appendChild(dot);
        }

        labelSpan.appendChild(document.createTextNode(prog.nome));

        const timeSpan = document.createElement("span");
        timeSpan.className = "program-time-range";
        timeSpan.textContent = `${b.inicio} – ${b.fim}`;
        labelSpan.appendChild(timeSpan);

        el.appendChild(labelSpan);

        if (isLiveBlock) {
          const pct = Math.min(100, Math.max(0, ((nowMins - startM) / durM) * 100));
          const progBar = document.createElement("span");
          progBar.className = "program-progress";
          progBar.dataset.startM = String(startM);
          progBar.dataset.endM = String(endM);
          progBar.style.width = pct.toFixed(1) + "%";
          progBar.setAttribute("aria-hidden", "true");
          el.appendChild(progBar);
        }

        el.addEventListener("mouseenter", (e) => showTooltip(e, ch, prog, b));
        el.addEventListener("mousemove", moveTooltip);
        el.addEventListener("mouseleave", hideTooltip);
        el.addEventListener("focus", () => showTooltipAtElement(el, ch, prog, b));
        el.addEventListener("blur", hideTooltip);
        el.addEventListener("click", () => selectChannel(ch.numero));

        row.appendChild(el);
      });

      rowsFrag.appendChild(row);
    });

    listEl.replaceChildren(listFrag);
    rowsEl.replaceChildren(rowsFrag);

    updateNowLine();
  }

  function getIdealNowScrollLeft(nowDate) {
    const now = nowDate || new Date();
    const mins = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
    return Math.max(0, Math.round(mins * PIXELS_PER_MIN - 140));
  }

  function markProgrammaticHScroll(durationMs) {
    isProgrammaticHScroll = true;
    clearTimeout(programmaticHScrollTimer);
    programmaticHScrollTimer = setTimeout(() => {
      isProgrammaticHScroll = false;
      const el = document.getElementById("epg-grid-wrapper");
      if (el) lastKnownScrollLeft = el.scrollLeft;
    }, durationMs || 450);
  }

  function updateNowLine(allowAutoFollow) {
    const now = new Date();
    const mins = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
    const line = document.getElementById("now-line");
    const viewingToday = isViewingToday();
    line.style.display = viewingToday ? "block" : "none";
    line.style.left = (mins * PIXELS_PER_MIN) + "px";
    updateClockUI();

    if (allowAutoFollow === true && viewingToday && isFollowingNow) {
      const scrollEl = document.getElementById("epg-grid-wrapper");
      if (scrollEl && scrollEl.style.display !== "none") {
        const idealLeft = getIdealNowScrollLeft(now);
        if (Math.abs(scrollEl.scrollLeft - idealLeft) >= 1) {
          markProgrammaticHScroll(80);
          scrollEl.scrollLeft = idealLeft;
          lastKnownScrollLeft = scrollEl.scrollLeft;
        }
      }
    }
  }

  function scrollToNow(instant) {
    if (activeEPGDay !== "today") {
      activeEPGDay = "today";
      ["today", "sat", "sun"].forEach((k) => {
        const btn = document.getElementById("day-" + k);
        if (btn) {
          btn.classList.toggle("active", k === "today");
          btn.setAttribute("aria-pressed", String(k === "today"));
        }
      });
      renderEPG();
    }
    const scrollEl = document.getElementById("epg-grid-wrapper");
    if (!scrollEl) return;
    isFollowingNow = true;
    const targetLeft = getIdealNowScrollLeft(new Date());
    if (instant === true) {
      markProgrammaticHScroll(80);
      scrollEl.scrollLeft = targetLeft;
      lastKnownScrollLeft = scrollEl.scrollLeft;
    } else if (typeof scrollEl.scrollTo === "function") {
      markProgrammaticHScroll(600);
      scrollEl.scrollTo({ left: targetLeft, behavior: "smooth" });
      lastKnownScrollLeft = targetLeft;
    } else {
      markProgrammaticHScroll(80);
      scrollEl.scrollLeft = targetLeft;
      lastKnownScrollLeft = scrollEl.scrollLeft;
    }
  }

  function scrollTimeline(delta) {
    const scrollEl = document.getElementById("epg-grid-wrapper");
    if (!scrollEl) return;
    const targetLeft = Math.max(0, scrollEl.scrollLeft + delta);
    if (isViewingToday()) {
      isFollowingNow = Math.abs(targetLeft - getIdealNowScrollLeft()) <= 140;
    }
    if (typeof scrollEl.scrollTo === "function") {
      markProgrammaticHScroll(500);
      scrollEl.scrollTo({ left: targetLeft, behavior: "smooth" });
      lastKnownScrollLeft = targetLeft;
    } else {
      markProgrammaticHScroll(80);
      scrollEl.scrollLeft = targetLeft;
      lastKnownScrollLeft = scrollEl.scrollLeft;
    }
  }

  function scrollActiveChannelIntoView(instant) {
    const scroller = document.getElementById("epg-grid-wrapper");
    const activeRow = document.querySelector("#channels-list .channel-row-label.active");
    if (!scroller || !activeRow || scroller.scrollHeight <= scroller.clientHeight + 2) return;
    const headerH = 38;
    const rowTop = activeRow.offsetTop;
    const rowBottom = rowTop + activeRow.offsetHeight;
    const viewTop = scroller.scrollTop + headerH;
    const viewBottom = scroller.scrollTop + scroller.clientHeight;
    if (rowTop < viewTop || rowBottom > viewBottom) {
      const target = Math.max(0, rowTop - headerH - Math.floor((scroller.clientHeight - headerH - activeRow.offsetHeight) / 2));
      if (instant === true) {
        scroller.scrollTop = target;
      } else if (typeof scroller.scrollTo === "function") {
        scroller.scrollTo({ top: target, behavior: "smooth" });
      } else {
        scroller.scrollTop = target;
      }
    }
  }

  function updateActiveChannelHighlight() {
    const listEl = document.getElementById("channels-list");
    if (!listEl) return false;
    const rows = listEl.querySelectorAll(".channel-row-label");
    if (rows.length === 0) return false;
    let found = false;
    rows.forEach((row) => {
      const isAct = row.dataset.channel === String(activeChannelNumero);
      if (isAct) found = true;
      row.classList.toggle("active", isAct);
      const btn = row.querySelector(".channel-row-main");
      if (btn) {
        if (isAct) btn.setAttribute("aria-current", "true");
        else btn.removeAttribute("aria-current");
      }
    });
    const progRowsEl = document.getElementById("programs-rows");
    if (progRowsEl) {
      progRowsEl.querySelectorAll(".program-row").forEach((prow) => {
        prow.classList.toggle("active", prow.dataset.channel === String(activeChannelNumero));
      });
    }
    return found;
  }

  function selectChannel(numero) {
    if (numero === activeChannelNumero && !isPlayerPaused && !isTimeshifted && currentVideoId) {
      return;
    }
    activeChannelNumero = numero;
    isPlayerPaused = false;
    isTimeshifted = false;
    earlyAdvancedContext = null;
    currentPlayingSlotKey = null;
    updateLiveBadgeUI();
    if (!updateActiveChannelHighlight()) {
      renderEPG();
    }
    syncCurrentChannel(true);
  }

  function prevChannel() {
    const list = getFilteredChannels();
    if (!list.length) return;
    const idx = list.findIndex((c) => c.numero === activeChannelNumero);
    const nextIdx = (idx - 1 + list.length) % list.length;
    selectChannel(list[nextIdx].numero);
    scrollActiveChannelIntoView();
  }

  function nextChannel() {
    const list = getFilteredChannels();
    if (!list.length) return;
    const idx = list.findIndex((c) => c.numero === activeChannelNumero);
    const nextIdx = (idx + 1) % list.length;
    selectChannel(list[nextIdx].numero);
    scrollActiveChannelIntoView();
  }

  function pickRandomFromList(list, preferLang, excludeNumero) {
    if (!list || list.length === 0) return null;
    let pool = list;
    if (excludeNumero && list.length > 1) {
      pool = list.filter((c) => c.numero !== excludeNumero);
    }
    if (preferLang) {
      const langPool = pool.filter((c) => c.idioma === currentLang);
      if (langPool.length > 0) pool = langPool;
    }
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function randomChannel() {
    const list = getFilteredChannels();
    const chosen = pickRandomFromList(list, false, activeChannelNumero);
    if (chosen) {
      selectChannel(chosen.numero);
      scrollActiveChannelIntoView();
    }
  }

  function showOffAir(descOverride) {
    const offAir = document.getElementById("off-air-screen");
    const ytEl = document.getElementById("yt-player");
    const t = I18N[currentLang];
    document.getElementById("off-air-title").textContent = t.offAirTitle;
    document.getElementById("off-air-desc").textContent = descOverride || t.offAirDesc;
    ytEl.style.display = "none";
    offAir.style.display = "flex";
  }

  function hideOffAir() {
    const offAir = document.getElementById("off-air-screen");
    const ytEl = document.getElementById("yt-player");
    offAir.style.display = "none";
    ytEl.style.display = "block";
  }

  function updateNowPlayingPanel(canal, slot) {
    const t = I18N[currentLang];
    const chChip = document.getElementById("ch-chip");
    const chKidsBadge = document.getElementById("ch-kids-badge");
    const chTeaBadge = document.getElementById("ch-tea-badge");
    const chName = document.getElementById("now-channel-name");
    const progTitle = document.getElementById("now-program-title");
    const epTitle = document.getElementById("now-episode-title");
    const progressFill = document.getElementById("progress-fill");
    const progressSlot = document.getElementById("progress-slot");
    const progressRem = document.getElementById("progress-remaining");
    const upNextBox = document.getElementById("panel-upnext");
    const upNextTitle = document.getElementById("upnext-title");
    const upNextTime = document.getElementById("upnext-time");

    if (!canal) {
      document.body.classList.remove("is-tea-channel");
      chChip.textContent = "CH —";
      if (chKidsBadge) chKidsBadge.style.display = "none";
      if (chTeaBadge) chTeaBadge.style.display = "none";
      chName.textContent = "TuneGrid";
      progTitle.textContent = t.emptyEpg;
      epTitle.textContent = "";
      progressFill.style.width = "0%";
      progressSlot.textContent = "--:-- – --:--";
      progressRem.textContent = "";
      upNextBox.style.display = "none";
      return;
    }

    document.body.classList.toggle("is-tea-channel", canal.selo === "tea");
    const flag = canal.idioma === "en" ? "🇺🇸" : "🇧🇷";
    chChip.textContent = `CH ${canal.numero} ${flag}`;
    if (chKidsBadge) {
      if (canal.categoria === "kids" && !isKidsLocked) {
        chKidsBadge.style.display = "inline-flex";
        chKidsBadge.title = t.kidsTagTitle;
        chKidsBadge.setAttribute("aria-label", t.kidsTagTitle);
        chKidsBadge.innerHTML = `${SVG_ICONS.kidsSmile}<span>${t.kidsTagShort}</span>`;
      } else {
        chKidsBadge.style.display = "none";
        chKidsBadge.innerHTML = "";
      }
    }
    if (chTeaBadge) {
      if (canal.selo === "tea") {
        chTeaBadge.style.display = "inline-flex";
        chTeaBadge.title = t.teaTitle;
        chTeaBadge.setAttribute("aria-label", t.teaTitle);
        chTeaBadge.innerHTML = `${SVG_ICONS.teaInfinity}<span>${t.teaPanel}</span>`;
      } else {
        chTeaBadge.style.display = "none";
        chTeaBadge.innerHTML = "";
      }
    }
    chName.textContent = canal.nome;

    if (!slot) {
      progTitle.textContent = t.offAirTitle;
      epTitle.textContent = t.offAirDesc;
      progressFill.style.width = "0%";
      progressSlot.textContent = "--:-- – --:--";
      progressRem.textContent = "";
      upNextBox.style.display = "none";
      return;
    }

    const isEarlyAdvanced = isEarlyAdvancedFor(slot);
    const displaySlot = (isPlayerPaused || isTimeshifted || isEarlyAdvanced) && playingSlotMeta ? playingSlotMeta : slot;
    progTitle.textContent = displaySlot.programa.nome;
    epTitle.textContent = displaySlot.episodio.titulo;

    updateReportLink(canal, displaySlot);
    updatePlaybackProgressUI();

    const nextProg = slot.nextBlock && gradeData.programas[slot.nextBlock.programaId];
    if (nextProg) {
      upNextBox.style.display = "";
      upNextTitle.textContent = nextProg.nome;
      upNextTime.textContent = `${t.nextBlockPrefix} ${slot.nextBlock.inicio} – ${slot.nextBlock.fim}`;
    } else if (slot.nextEpisodio) {
      upNextBox.style.display = "";
      upNextTitle.textContent = slot.nextEpisodio.titulo;
      upNextTime.textContent = t.nextEpPrefix;
    } else {
      upNextBox.style.display = "none";
    }
  }

  function updateReportLink(canal, slot) {
    const link = document.getElementById("report-ch-link");
    if (!link || !canal) return;
    const t = I18N[currentLang];
    const subject = t.reportSubject(canal.numero, canal.nome);
    const vid = slot && slot.episodio ? slot.episodio.id : (currentVideoId || "N/A");
    const progName = slot && slot.programa ? slot.programa.nome : "N/A";
    const epName = slot && slot.episodio ? slot.episodio.titulo : "N/A";
    const body = `Canal: CH ${canal.numero} - ${canal.nome}\nPrograma: ${progName}\nEpisódio: ${epName}\nVideo ID: ${vid}\nVersão: ${APP_VERSION}\nURL: ${window.location.href}\n\nDescrição do problema:\n`;
    link.href = `mailto:contact@tunegrid.app?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  function getLoadedVideoId() {
    if (!playerReady || !player || typeof player.getVideoData !== "function") return null;
    try {
      const data = player.getVideoData();
      return (data && data.video_id) ? data.video_id : null;
    } catch (e) {
      return null;
    }
  }

  function isLiveStreamEpisode(ep, ytDur, playerState, ytCur) {
    if (ep && ep.live === true) return true;
    if (typeof ytDur === "number") {
      if (ytDur === 0 && playerState === 1 && typeof ytCur === "number" && ytCur > 1) return true;
      const expected = (ep && ep.duracao) ? ep.duracao : 3600;
      if (ytDur > expected * 2 && ytDur >= 14400) return true;
    }
    return false;
  }

  function isLikelyAdPlayback(ep, ytDur) {
    if (!ep || ep.live === true) return false;
    const expected = Number(ep.duracao) || 0;
    if (expected < 120 || typeof ytDur !== "number" || ytDur <= 0) return false;
    return ytDur < expected * 0.35 && ytDur <= 125;
  }

  function armSyncingGuard(ms) {
    clearTimeout(syncingGuardTimer);
    syncingGuardTimer = setTimeout(() => {
      isSyncingChannel = false;
      pendingSyncTarget = null;
      updatePlaybackProgressUI();
    }, ms || 25000);
  }

  function tryFinishPendingSync() {
    if (!isSyncingChannel || !playerReady || !player) return false;
    const st = typeof player.getPlayerState === "function" ? player.getPlayerState() : -1;
    if (st !== 1) return false;

    const loadedId = getLoadedVideoId();
    if (loadedId && currentVideoId && loadedId !== currentVideoId) {
      return false;
    }

    const list = getFilteredChannels();
    const canal = list.find((c) => c.numero === activeChannelNumero);
    const liveSlot = canal ? resolveLiveSlot(canal, new Date()) : null;
    const ytDur = typeof player.getDuration === "function" ? player.getDuration() : 0;
    const actualCur = typeof player.getCurrentTime === "function" ? player.getCurrentTime() : 0;
    const activeEp = (isEarlyAdvancedFor(liveSlot) && playingSlotMeta) ? playingSlotMeta.episodio : (liveSlot && liveSlot.episodio);

    // Durante pré-roll de anúncio, mantém o alvo de sincronia armado e aguarda o episódio real começar
    if (isLikelyAdPlayback(activeEp, ytDur)) {
      armSyncingGuard(25000);
      return false;
    }

    const isLiveStream = isLiveStreamEpisode(activeEp, ytDur, 1, actualCur);
    if (
      !isLiveStream &&
      ytDur > 15 &&
      pendingSyncTarget &&
      !pendingSyncTarget.corrected &&
      pendingSyncTarget.videoId === currentVideoId
    ) {
      const maxSafe = Math.max(0, Math.floor(ytDur) - 10);
      const desiredStart = pendingSyncTarget.fromEarlyAdvance
        ? 0
        : (liveSlot && liveSlot.episodio.id === currentVideoId ? liveSlot.startSeconds : pendingSyncTarget.startSeconds);
      const targetSec = Math.min(Math.max(0, desiredStart), maxSafe);
      if (Math.abs(actualCur - targetSec) > 8) {
        pendingSyncTarget.corrected = true;
        armSyncingGuard(4000);
        player.seekTo(targetSec, true);
        return false;
      }
    }

    isSyncingChannel = false;
    pendingSyncTarget = null;
    clearTimeout(syncingGuardTimer);
    isPlayerPaused = false;
    isTimeshifted = false;
    updateLiveBadgeUI();
    return true;
  }

  function updatePlaybackProgressUI() {
    if (!gradeData) return;
    const list = getFilteredChannels();
    const canal = list.find((c) => c.numero === activeChannelNumero);
    if (!canal) return;

    const t = I18N[currentLang];
    const progressFill = document.getElementById("progress-fill");
    const progressSlot = document.getElementById("progress-slot");
    const progressRem = document.getElementById("progress-remaining");
    const now = new Date();
    const liveSlot = resolveLiveSlot(canal, now);
    if (earlyAdvancedContext && !isEarlyAdvancedFor(liveSlot)) {
      earlyAdvancedContext = null;
    }
    const isEarlyAdvanced = isEarlyAdvancedFor(liveSlot);
    const activeMeta = (isPlayerPaused || isTimeshifted || isEarlyAdvanced) && playingSlotMeta ? playingSlotMeta : liveSlot;

    if (!activeMeta) return;

    const playerState = (playerReady && player && typeof player.getPlayerState === "function")
      ? player.getPlayerState()
      : -1;
    const loadedId = getLoadedVideoId();
    const playerMatchesVideo = !loadedId || loadedId === activeMeta.episodio.id;
    const canReadPlayer = !isSyncingChannel && playerReady && player && playerMatchesVideo
      && typeof player.getCurrentTime === "function" && typeof player.getDuration === "function";

    const rawYtCur = canReadPlayer ? player.getCurrentTime() : 0;
    const rawYtDur = canReadPlayer ? player.getDuration() : 0;
    const playingAd = canReadPlayer && isLikelyAdPlayback(activeMeta.episodio, rawYtDur);
    const isLiveStream = isLiveStreamEpisode(
      activeMeta.episodio,
      canReadPlayer && !playingAd ? rawYtDur : undefined,
      playerState,
      rawYtCur
    );

    const hasValidYtDur = canReadPlayer && !playingAd && rawYtDur > 0;
    const dur = hasValidYtDur ? rawYtDur : activeMeta.durationSeconds;
    const cur = hasValidYtDur ? Math.max(0, rawYtCur) : activeMeta.startSeconds;

    if (!isLiveStream && dur > 0) {
      const pct = Math.min(100, Math.max(0, (cur / dur) * 100));
      progressFill.style.width = pct.toFixed(1) + "%";

      let remSecs = Math.max(0, dur - cur);
      if (!isPlayerPaused && !isTimeshifted) {
        const nowSecs = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
        const blockEndSecs = timeToMinutes(activeMeta.block.fim, true) * 60;
        const blockRemSecs = Math.max(0, blockEndSecs - nowSecs);
        remSecs = Math.min(remSecs, blockRemSecs);
        if (!isEarlyAdvanced && liveSlot && liveSlot.episodio.id === activeMeta.episodio.id) {
          remSecs = Math.min(remSecs, Math.max(0, liveSlot.remainingSeconds));
        }
      }
      progressRem.textContent = t.remainingSecs(remSecs);
    } else {
      progressFill.style.width = "100%";
      progressRem.textContent = t.liveStreamLabel;
    }

    if (isPlayerPaused) {
      progressSlot.textContent = t.pausedAt(!isLiveStream && hasValidYtDur ? formatMMSS(cur) : "--:--");
    } else if (isTimeshifted) {
      const sameBlockAndDay = Boolean(
        playingSlotMeta &&
        liveSlot &&
        playingSlotMeta.dateKey === liveSlot.dateKey &&
        playingSlotMeta.block.inicio === liveSlot.block.inicio
      );
      if (!isLiveStream && sameBlockAndDay && liveSlot.episodio.id === currentVideoId && hasValidYtDur && liveSlot.startSeconds >= cur) {
        const behindSecs = Math.max(0, liveSlot.startSeconds - cur);
        progressSlot.textContent = t.behindLiveMin(Math.max(1, Math.round(behindSecs / 60)));
      } else {
        progressSlot.textContent = t.behindLiveLabel;
      }
    } else {
      progressSlot.textContent = `${activeMeta.block.inicio} – ${activeMeta.block.fim}`;
    }
  }

  function syncCurrentChannel(forceReload) {
    const list = getFilteredChannels();
    const canal = list.find((c) => c.numero === activeChannelNumero) || list[0];

    if (!canal) {
      showOffAir();
      updateNowPlayingPanel(null, null);
      document.getElementById("recs-section").style.display = "none";
      if (playerReady && player && player.stopVideo) player.stopVideo();
      return;
    }

    activeChannelNumero = canal.numero;
    persistActiveChannel(canal.numero);
    updateFavoritesUI();
    renderIndicacoes(canal);

    const slot = resolveLiveSlot(canal, new Date());

    if (!slot) {
      showOffAir();
      updateNowPlayingPanel(canal, null);
      if (playerReady && player && player.stopVideo) player.stopVideo();
      return;
    }

    hideOffAir();

    if (forceReload) {
      earlyAdvancedContext = null;
    } else if (earlyAdvancedContext && !isEarlyAdvancedFor(slot)) {
      earlyAdvancedContext = null;
    }

    const isEarlyAdvanced = isEarlyAdvancedFor(slot);
    const state = (playerReady && player && typeof player.getPlayerState === "function") ? player.getPlayerState() : -1;
    const loadedId = getLoadedVideoId();
    const isSameLoadedVideo = currentVideoId === slot.episodio.id
      && (!loadedId || loadedId === slot.episodio.id)
      && (state === 1 || state === 2 || state === 3);
    const ytDur = (playerReady && player && typeof player.getDuration === "function") ? player.getDuration() : 0;
    const ytCur = (playerReady && player && typeof player.getCurrentTime === "function") ? player.getCurrentTime() : 0;
    const isLiveStream = isLiveStreamEpisode(slot.episodio, isSameLoadedVideo ? ytDur : undefined, state, ytCur);

    const blockOrDayChanged = Boolean(
      playingSlotMeta &&
      (playingSlotMeta.dateKey !== slot.dateKey || playingSlotMeta.block.inicio !== slot.block.inicio)
    );
    const vodDriftedOnBlockChange = !isLiveStream && blockOrDayChanged && isSameLoadedVideo && ytDur > 0 && Math.abs(ytCur - slot.startSeconds) > 15;

    const shouldSyncPlayer = playerReady && player && (
      forceReload ||
      (!isPlayerPaused && !isTimeshifted && !isEarlyAdvanced && (currentVideoId !== slot.episodio.id || vodDriftedOnBlockChange))
    );

    if (shouldSyncPlayer) {
      if (!isValidVideoId(slot.episodio.id)) {
        showOffAir(I18N[currentLang].videoErrorDesc);
        return;
      }
      if (forceReload) {
        isPlayerPaused = false;
        isTimeshifted = false;
        updateLiveBadgeUI();
      }
      playingSlotMeta = slot;
      currentPlayingSlotKey = getSlotKey(slot);

      isSyncingChannel = true;
      pendingSyncTarget = { videoId: slot.episodio.id, startSeconds: slot.startSeconds, corrected: false };
      const guardMs = (isSameLoadedVideo && !isLiveStream && ytDur > 0) ? 1500 : 25000;
      armSyncingGuard(guardMs);

      if (isLiveStream) {
        currentVideoId = slot.episodio.id;
        player.loadVideoById(slot.episodio.id);
      } else if (isSameLoadedVideo && ytDur > 0) {
        const targetSec = Math.min(slot.startSeconds, Math.max(0, Math.floor(ytDur) - 10));
        player.seekTo(targetSec, true);
        player.playVideo();
      } else {
        currentVideoId = slot.episodio.id;
        player.loadVideoById({
          videoId: slot.episodio.id,
          startSeconds: slot.startSeconds
        });
      }
      updateNowPlayingPanel(canal, slot);
    } else {
      if (!isPlayerPaused && !isTimeshifted && !isEarlyAdvanced) {
        playingSlotMeta = slot;
        currentPlayingSlotKey = getSlotKey(slot);
      }
      updateNowPlayingPanel(canal, isEarlyAdvanced ? playingSlotMeta : slot);
    }
  }

  function isValidVideoId(id) {
    return typeof id === "string" && /^[A-Za-z0-9_-]{11}$/.test(id);
  }

  function sanitizeHexColor(cor, fallback) {
    return (typeof cor === "string" && /^#[0-9a-fA-F]{6}$/.test(cor)) ? cor : (fallback || "#e0e7ff");
  }

  function sanitizeExternalHref(url) {
    if (typeof url !== "string" || !url.trim()) return "";
    try {
      const parsed = new URL(url.trim());
      if (parsed.protocol === "https:") return parsed.href;
    } catch (e) {}
    return "";
  }

  function sanitizeImageSrc(src) {
    if (typeof src !== "string") return "";
    const trimmed = src.trim();
    if (/^data:image\/(svg\+xml|png|jpeg|webp)[,;]/i.test(trimmed)) return trimmed;
    if (trimmed.startsWith("./assets/")) return trimmed;
    return "";
  }

  function resolveLocalized(val, fallback) {
    if (val && typeof val === "object") {
      return val[currentLang] || val.pt || val.en || fallback || "";
    }
    return (typeof val === "string" && val.length > 0) ? val : (fallback || "");
  }

  function renderIndicacoes(canal) {
    const section = document.getElementById("recs-section");
    const grid = document.getElementById("recs-grid");
    const titleEl = document.getElementById("recs-title");
    const adultBadge = document.getElementById("adult-badge");
    if (!SHOW_AFFILIATE_RECS) {
      if (section) section.style.display = "none";
      if (grid) grid.innerHTML = "";
      return;
    }
    const t = I18N[currentLang];

    const items = (canal.indicacoes || []).filter((item) => {
      if (!Array.isArray(item.idiomas) || item.idiomas.length === 0) return true;
      return item.idiomas.includes(currentLang);
    });

    if (items.length === 0) {
      section.style.display = "none";
      return;
    }

    section.style.display = "block";
    if (canal.categoria === "kids") {
      titleEl.textContent = t.recsKids;
      adultBadge.textContent = t.adultOnly;
      adultBadge.style.display = "inline-block";
    } else {
      titleEl.textContent = t.recsGeneral;
      adultBadge.style.display = "none";
    }

    grid.innerHTML = "";
    items.forEach((item) => {
      const titulo = resolveLocalized(item.titulo, "");
      const categoria = resolveLocalized(item.categoria, "");
      const link = resolveLocalized(item.link, "");
      const loja = resolveLocalized(item.loja, t.recDefaultCta);

      const card = document.createElement("article");
      card.className = "rec-card";

      const safeImg = sanitizeImageSrc(item.imagem);
      if (safeImg) {
        const thumb = document.createElement("div");
        thumb.className = "rec-thumb";
        const img = document.createElement("img");
        img.className = "rec-img";
        img.src = safeImg;
        img.alt = titulo;
        img.loading = "lazy";
        img.addEventListener("error", () => {
          thumb.style.display = "none";
        });
        thumb.appendChild(img);
        card.appendChild(thumb);
      }

      const body = document.createElement("div");
      body.className = "rec-body";

      if (categoria) {
        const catEl = document.createElement("span");
        catEl.className = "rec-cat";
        catEl.textContent = categoria;
        body.appendChild(catEl);
      }

      const nameEl = document.createElement("div");
      nameEl.className = "rec-name";
      nameEl.textContent = titulo;
      body.appendChild(nameEl);

      const safeLink = sanitizeExternalHref(link);
      if (safeLink) {
        const cta = document.createElement("a");
        cta.className = "rec-cta";
        cta.href = safeLink;
        cta.target = "_blank";
        cta.rel = "nofollow noopener noreferrer sponsored";
        cta.textContent = loja;
        body.appendChild(cta);
      }

      card.appendChild(body);
      grid.appendChild(card);
    });
  }

  function populateTooltip(ch, prog, block) {
    const tip = document.getElementById("epg-tooltip");
    tip.innerHTML = "";
    const title = document.createElement("strong");
    title.textContent = prog.nome;
    const meta = document.createElement("span");
    meta.className = "epg-tooltip-meta";
    meta.textContent = `CH ${ch.numero} • ${ch.nome} • ${block.inicio} – ${block.fim}`;
    tip.appendChild(title);
    tip.appendChild(meta);
    tip.style.display = "block";
  }

  function showTooltip(e, ch, prog, block) {
    populateTooltip(ch, prog, block);
    moveTooltip(e);
  }

  function showTooltipAtElement(el, ch, prog, block) {
    populateTooltip(ch, prog, block);
    const rect = el.getBoundingClientRect();
    const tip = document.getElementById("epg-tooltip");
    const x = Math.min(window.innerWidth - 300, Math.max(12, rect.left));
    const y = Math.min(window.innerHeight - 90, rect.bottom + 8);
    tip.style.left = x + "px";
    tip.style.top = y + "px";
  }

  function moveTooltip(e) {
    const tip = document.getElementById("epg-tooltip");
    const x = Math.min(window.innerWidth - 300, Math.max(12, e.clientX + 12));
    const y = Math.min(window.innerHeight - 90, Math.max(12, e.clientY + 12));
    tip.style.left = x + "px";
    tip.style.top = y + "px";
  }

  function hideTooltip() {
    document.getElementById("epg-tooltip").style.display = "none";
  }

  function onVolumeInput(val) {
    const vol = Math.min(100, Math.max(0, Number(val) || 0));
    hasCustomVolume = true;
    savedVolume = vol;
    try { localStorage.setItem("tunegrid_volume", String(vol)); } catch (e) {}
    if (!playerReady || !player) {
      updateMuteUI();
      return;
    }
    if (vol === 0) {
      player.mute();
      isPlayerMuted = true;
    } else {
      player.unMute();
      if (typeof player.setVolume === "function") player.setVolume(vol);
      isPlayerMuted = false;
    }
    updateMuteUI();
  }

  function togglePlayPause() {
    if (!playerReady || !player) return;
    const state = typeof player.getPlayerState === "function" ? player.getPlayerState() : -1;
    if (state === 1) {
      player.pauseVideo();
    } else {
      player.playVideo();
    }
  }

  function toggleMute() {
    if (!playerReady || !player) return;
    if (isPlayerMuted) {
      const isTea = document.body.classList.contains("is-tea-channel");
      const defaultVol = isTea && !hasCustomVolume ? 55 : 100;
      const targetVol = hasCustomVolume ? (savedVolume > 0 ? savedVolume : defaultVol) : defaultVol;
      savedVolume = targetVol;
      player.unMute();
      if (typeof player.setVolume === "function") player.setVolume(targetVol);
      try {
        const st = typeof player.getPlayerState === "function" ? player.getPlayerState() : -1;
        if (st !== 1 && st !== 3 && typeof player.playVideo === "function") {
          player.playVideo();
        }
      } catch (e) {}
      isPlayerMuted = false;
    } else {
      player.mute();
      isPlayerMuted = true;
    }
    updateMuteUI();
    setTimeout(() => {
      if (playerReady && player && typeof player.isMuted === "function") {
        isPlayerMuted = player.isMuted();
        updateMuteUI();
      }
    }, 300);
  }

  function updateMuteUI() {
    const btn = document.getElementById("mute-btn");
    const slider = document.getElementById("volume-slider");
    const pctEl = document.getElementById("volume-pct");
    const t = I18N[currentLang];
    const muted = !playerReady || !player || isPlayerMuted;
    const displayVol = muted ? 0 : savedVolume;
    if (slider) slider.value = String(displayVol);
    if (pctEl) pctEl.textContent = `${displayVol}%`;
    btn.setAttribute("aria-pressed", String(muted));
    if (muted) {
      btn.classList.add("unmute-alert");
      btn.setAttribute("aria-label", t.unmuteAria);
      btn.innerHTML = `${SVG_ICONS.volOff} <span id="mute-label">${t.unmute}</span>`;
    } else {
      btn.classList.remove("unmute-alert");
      btn.setAttribute("aria-label", t.muteAria);
      btn.innerHTML = `${SVG_ICONS.volOn} <span id="mute-label">${t.mute}</span>`;
    }
  }

  function updateCaptionsUI() {
    const btn = document.getElementById("cc-btn");
    if (!btn) return;
    const t = I18N[currentLang];
    btn.classList.toggle("active", captionsEnabled);
    btn.setAttribute("aria-pressed", String(captionsEnabled));
    btn.setAttribute("aria-label", captionsEnabled ? t.captionsOffAria : t.captionsOnAria);
    btn.title = t.captionsTitle;
  }

  function applyCaptionsToPlayer(allowRetry) {
    clearTimeout(captionsRetryTimer);
    if (!playerReady || !player) return;

    const modules = ["captions", "cc"];
    if (!captionsEnabled) {
      modules.forEach((mod) => {
        try { if (typeof player.setOption === "function") player.setOption(mod, "track", {}); } catch (e) {}
        try { if (typeof player.unloadModule === "function") player.unloadModule(mod); } catch (e) {}
      });
      return;
    }

    modules.forEach((mod) => {
      try { if (typeof player.loadModule === "function") player.loadModule(mod); } catch (e) {}
    });

    const selectBestTrack = () => {
      if (!playerReady || !player || !captionsEnabled) return false;
      let tracklist = null;
      let activeMod = "captions";
      for (const mod of modules) {
        try {
          if (typeof player.getOption === "function") {
            const list = player.getOption(mod, "tracklist");
            if (Array.isArray(list) && list.length > 0) {
              tracklist = list;
              activeMod = mod;
              break;
            }
          }
        } catch (e) {}
      }

      if (tracklist && tracklist.length > 0) {
        const pref = currentLang === "en" ? "en" : "pt";
        const chosen = tracklist.find((tr) => tr && tr.languageCode && tr.languageCode.toLowerCase().startsWith(pref))
          || tracklist[0];
        try {
          if (typeof player.setOption === "function" && chosen) {
            player.setOption(activeMod, "track", chosen);
          }
        } catch (e) {}
        return true;
      }

      try {
        if (typeof player.setOption === "function") {
          player.setOption("captions", "track", { languageCode: currentLang });
        }
      } catch (e) {}
      return false;
    };

    const applied = selectBestTrack();
    if (!applied && allowRetry) {
      captionsRetryTimer = setTimeout(() => {
        if (captionsEnabled && playerReady && player) {
          try { if (typeof player.loadModule === "function") player.loadModule("captions"); } catch (e) {}
          selectBestTrack();
        }
      }, 700);
    }
  }

  function toggleCaptions() {
    captionsEnabled = !captionsEnabled;
    try { localStorage.setItem("tunegrid_captions", captionsEnabled ? "1" : "0"); } catch (e) {}
    updateCaptionsUI();
    applyCaptionsToPlayer(true);
    const t = I18N[currentLang];
    showSyncToast(captionsEnabled ? t.captionsEnabledToast : t.captionsDisabledToast);
  }

  function getFullscreenElement() {
    return document.fullscreenElement || document.webkitFullscreenElement || null;
  }

  function toggleFullscreen() {
    const frame = document.getElementById("tv-frame");
    if (!getFullscreenElement()) {
      if (frame.requestFullscreen) frame.requestFullscreen();
      else if (frame.webkitRequestFullscreen) frame.webkitRequestFullscreen();
    } else {
      if (document.exitFullscreen) document.exitFullscreen();
      else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
    }
  }

  function updateFullscreenUI() {
    const t = I18N[currentLang];
    const frame = document.getElementById("tv-frame");
    const fsBtn = document.getElementById("fs-btn");
    const fsLabel = document.getElementById("fs-label");
    const isFs = Boolean(getFullscreenElement());
    if (frame) frame.classList.toggle("is-fullscreen", isFs);
    if (fsLabel) fsLabel.textContent = isFs ? t.exitFullscreen : t.fullscreen;
    if (fsBtn) {
      fsBtn.setAttribute("aria-label", t.fullscreenAria);
      fsBtn.setAttribute("aria-pressed", String(isFs));
    }
  }

  function updateLiveBadgeUI() {
    const badge = document.getElementById("live-badge");
    const badgeText = document.getElementById("live-badge-text");
    const t = I18N[currentLang];
    const offLive = isPlayerPaused || isTimeshifted;
    badge.classList.toggle("paused", offLive);
    badgeText.textContent = isPlayerPaused ? t.paused : (isTimeshifted ? t.goLive : t.live);
  }

  function voltarAoVivo() {
    if (!playerReady || !player) return;
    isPlayerPaused = false;
    isTimeshifted = false;
    earlyAdvancedContext = null;
    currentPlayingSlotKey = null;
    updateLiveBadgeUI();
    syncCurrentChannel(true);
    showSyncToast();
  }

  function persistActiveChannel(numero) {
    if (!numero) return;
    try {
      localStorage.setItem("tunegrid_last_channel", String(numero));
    } catch (e) {}
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("canal", String(numero));
      url.searchParams.delete("ch");
      if (isKidsLocked && !url.searchParams.get("modo") && !url.searchParams.get("mode")) {
        url.searchParams.set("modo", "kids");
      }
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    } catch (e) {}
  }

  function enterKidsMode() {
    try { sessionStorage.setItem("tunegrid_kids_lock", "1"); } catch (e) {}
    const url = new URL(window.location.href);
    url.searchParams.set("modo", "kids");
    url.searchParams.delete("mode");
    if (activeChannelNumero) {
      url.searchParams.set("canal", String(activeChannelNumero));
    }
    window.location.href = url.toString();
  }

  function resetParentalChallenge() {
    parentalA = Math.floor(Math.random() * 7) + 3;
    parentalB = Math.floor(Math.random() * 7) + 2;
    document.getElementById("parental-question").textContent = I18N[currentLang].parentalQuestion(parentalA, parentalB);
    const input = document.getElementById("parental-input");
    if (input) input.value = "";
  }

  function toggleParentalGate() {
    const gate = document.getElementById("parental-gate");
    const btn = document.getElementById("kids-lock-pill");
    const willOpen = !gate.classList.contains("open");
    if (willOpen) {
      resetParentalChallenge();
      document.getElementById("parental-error").style.display = "none";
      gate.classList.add("open");
      btn.setAttribute("aria-expanded", "true");
      document.getElementById("parental-input").focus();
    } else {
      closeParentalGate();
    }
  }

  function closeParentalGate() {
    const gate = document.getElementById("parental-gate");
    const btn = document.getElementById("kids-lock-pill");
    gate.classList.remove("open");
    btn.setAttribute("aria-expanded", "false");
  }

  function submitParentalGate(event) {
    event.preventDefault();
    const input = document.getElementById("parental-input");
    const errEl = document.getElementById("parental-error");
    if (Number(input.value) === parentalA + parentalB) {
      try { sessionStorage.removeItem("tunegrid_kids_lock"); } catch (e) {}
      const url = new URL(window.location.href);
      url.searchParams.delete("modo");
      url.searchParams.delete("mode");
      if (activeChannelNumero) url.searchParams.set("canal", String(activeChannelNumero));
      window.location.href = url.pathname + url.search;
    } else {
      errEl.style.display = "inline";
      resetParentalChallenge();
      input.focus();
    }
  }

  async function shareCurrentChannel(forceKids) {
    const url = new URL(window.location.href);
    if (activeChannelNumero) {
      url.searchParams.set("canal", String(activeChannelNumero));
      url.searchParams.delete("ch");
    }
    if (forceKids || isKidsLocked) {
      url.searchParams.set("modo", "kids");
    }
    const shareUrl = url.toString();
    const list = getFilteredChannels();
    const canal = list.find((c) => c.numero === activeChannelNumero);
    const title = canal ? `TuneGrid — CH ${canal.numero} ${canal.nome}` : "TuneGrid";

    if (!forceKids && navigator.share) {
      try {
        await navigator.share({ title, url: shareUrl });
        return;
      } catch (e) {}
    }

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      }
      showSyncToast(I18N[currentLang].linkCopied);
    } catch (e) {
      window.prompt(title, shareUrl);
    }
  }

  function showSyncToast(customMsg) {
    const toast = document.getElementById("sync-toast");
    toast.textContent = customMsg || I18N[currentLang].synced;
    toast.classList.add("visible");
    clearTimeout(syncToastTimer);
    syncToastTimer = setTimeout(() => toast.classList.remove("visible"), 3000);
  }

  function maybeCreatePlayer() {
    if (playerCreated || !ytApiReady || !gradeData) return;
    playerCreated = true;

    const list = getFilteredChannels();
    const canal = list.find((c) => c.numero === activeChannelNumero) || list[0];
    const initialSlot = canal ? resolveLiveSlot(canal, new Date()) : null;
    const validInit = Boolean(initialSlot && isValidVideoId(initialSlot.episodio.id));
    const initLive = validInit && isLiveStreamEpisode(initialSlot.episodio);

    const playerVars = {
      autoplay: 1,
      mute: 1,
      controls: 0,
      disablekb: 1,
      fs: 0,
      rel: 0,
      playsinline: 1,
      modestbranding: 1,
      enablejsapi: 1,
      cc_load_policy: captionsEnabled ? 1 : 0,
      cc_lang_pref: currentLang,
      hl: currentLang
    };
    if (validInit && !initLive && initialSlot.startSeconds > 0) {
      playerVars.start = Math.floor(initialSlot.startSeconds);
    }
    if (window.location.protocol === "http:" || window.location.protocol === "https:") {
      playerVars.origin = window.location.origin;
    }

    const playerConfig = {
      width: "100%",
      height: "100%",
      playerVars,
      events: {
        onReady: () => {
          playerReady = true;
          try { if (typeof player.mute === "function") player.mute(); } catch (e) {}
          isPlayerMuted = typeof player.isMuted === "function" ? player.isMuted() : true;
          updateMuteUI();
          updateCaptionsUI();
          if (validInit && currentVideoId === initialSlot.episodio.id && canal && activeChannelNumero === canal.numero) {
            try {
              const st = typeof player.getPlayerState === "function" ? player.getPlayerState() : -1;
              if (st !== 1 && st !== 3 && typeof player.playVideo === "function") {
                player.playVideo();
              }
            } catch (e) {}
          } else if (gradeData) {
            syncCurrentChannel(true);
          }
        },
        onStateChange: (event) => {
          if (event.data === YT.PlayerState.PAUSED) {
            if (isSyncingChannel) return;
            isPlayerPaused = true;
            pausedAtTs = Date.now();
            updateLiveBadgeUI();
            updatePlaybackProgressUI();
          } else if (event.data === YT.PlayerState.PLAYING) {
            if (isSyncingChannel) {
              if (!tryFinishPendingSync()) {
                return;
              }
            } else if (isPlayerPaused) {
              isPlayerPaused = false;
              const list = getFilteredChannels();
              const canal = list.find((c) => c.numero === activeChannelNumero);
              if (canal) {
                const slot = resolveLiveSlot(canal, new Date());
                const ytDur = typeof player.getDuration === "function" ? player.getDuration() : 0;
                const actualCur = typeof player.getCurrentTime === "function" ? player.getCurrentTime() : 0;
                const activeEp = (isEarlyAdvancedFor(slot) && playingSlotMeta) ? playingSlotMeta.episodio : (slot && slot.episodio);
                const isLiveStream = isLiveStreamEpisode(activeEp, ytDur, 1, actualCur);
                if (!isLiveStream && ytDur > 0) {
                  const targetSec = slot ? Math.min(slot.startSeconds, Math.max(0, Math.floor(ytDur) - 10)) : 0;
                  isTimeshifted = !slot || slot.episodio.id !== currentVideoId || Math.abs(actualCur - targetSec) > 5;
                } else {
                  isTimeshifted = (Date.now() - pausedAtTs) > 5000;
                }
              }
              updateLiveBadgeUI();
            }
            applyCaptionsToPlayer(true);
            updatePlaybackProgressUI();
          } else if (event.data === YT.PlayerState.ENDED) {
            isSyncingChannel = false;
            pendingSyncTarget = null;
            isPlayerPaused = false;
            isTimeshifted = false;
            updateLiveBadgeUI();
            const list = getFilteredChannels();
            const canal = list.find((c) => c.numero === activeChannelNumero);
            const slot = canal ? resolveLiveSlot(canal, new Date()) : null;
            if (slot && slot.episodio.id === currentVideoId && slot.nextEpisodio && isValidVideoId(slot.nextEpisodio.id)) {
              earlyAdvancedContext = {
                videoId: slot.episodio.id,
                blockInicio: slot.block.inicio,
                dateKey: slot.dateKey
              };
              playingSlotMeta = {
                ...slot,
                episodio: slot.nextEpisodio,
                startSeconds: 0,
                durationSeconds: slot.nextEpisodio.duracao || 600,
                remainingSeconds: slot.nextEpisodio.duracao || 600
              };
              currentVideoId = slot.nextEpisodio.id;
              currentPlayingSlotKey = getSlotKey(playingSlotMeta);
              isSyncingChannel = true;
              pendingSyncTarget = {
                videoId: slot.nextEpisodio.id,
                startSeconds: 0,
                corrected: false,
                fromEarlyAdvance: true
              };
              armSyncingGuard(25000);
              if (isLiveStreamEpisode(slot.nextEpisodio)) {
                player.loadVideoById(slot.nextEpisodio.id);
              } else {
                player.loadVideoById({ videoId: slot.nextEpisodio.id, startSeconds: 0 });
              }
              updateNowPlayingPanel(canal, playingSlotMeta);
            } else {
              earlyAdvancedContext = null;
              syncCurrentChannel(true);
            }
          }
        },
        onError: () => {
          isSyncingChannel = false;
          pendingSyncTarget = null;
          earlyAdvancedContext = null;
          clearTimeout(syncingGuardTimer);
          if (currentVideoId) failedVideoIds.add(currentVideoId);
          const list = getFilteredChannels();
          const canal = list.find((c) => c.numero === activeChannelNumero);
          const nextSlot = canal ? resolveLiveSlot(canal, new Date()) : null;
          if (nextSlot && !failedVideoIds.has(nextSlot.episodio.id)) {
            syncCurrentChannel(true);
          } else {
            showOffAir(I18N[currentLang].videoErrorDesc);
          }
        }
      }
    };
    if (validInit) {
      playerConfig.videoId = initialSlot.episodio.id;
      currentVideoId = initialSlot.episodio.id;
      playingSlotMeta = initialSlot;
      currentPlayingSlotKey = getSlotKey(initialSlot);
      isSyncingChannel = true;
      pendingSyncTarget = {
        videoId: initialSlot.episodio.id,
        startSeconds: initialSlot.startSeconds,
        corrected: false
      };
      armSyncingGuard(25000);
    }
    playerConfig.host = isKidsLocked
      ? "https://www.youtube-nocookie.com"
      : "https://www.youtube.com";
    player = new YT.Player("yt-player", playerConfig);
  }

  function onYouTubeIframeAPIReady() {
    ytApiReady = true;
    maybeCreatePlayer();
  }

  document.addEventListener("fullscreenchange", updateFullscreenUI);
  document.addEventListener("webkitfullscreenchange", updateFullscreenUI);

  // ---- App de TV (Tizen) ----
  // Sem registro, a TV não entrega ao app as teclas de mídia, coloridas e numéricas.
  function registerTvKeys() {
    if (!window.tizen || !window.tizen.tvinputdevice) return;
    const keys = ["ChannelUp", "ChannelDown", "MediaPlayPause", "MediaPlay", "MediaPause",
      "ColorF0Red", "ColorF1Green", "ColorF2Yellow", "ColorF3Blue", "Caption",
      "0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
    keys.forEach((k) => {
      try { window.tizen.tvinputdevice.registerKey(k); } catch (e) {}
    });
  }

  // Se o foco entrar no iframe do player, as teclas do controle iriam para ele: devolve ao app.
  let lastAppFocus = null;
  function restoreFocusFromPlayer() {
    if (!isTvMode && !IS_PACKAGED) return;
    setTimeout(() => {
      const active = document.activeElement;
      if (!active || active.tagName !== "IFRAME") return;
      active.blur();
      window.focus();
      if (lastAppFocus && document.contains(lastAppFocus) && lastAppFocus.offsetParent !== null) lastAppFocus.focus();
    }, 0);
  }
  document.addEventListener("focusin", (e) => {
    if (!e.target) return;
    if (e.target.tagName === "IFRAME") restoreFocusFromPlayer();
    else lastAppFocus = e.target;
  });
  window.addEventListener("blur", restoreFocusFromPlayer);

  let channelDigits = "";
  let channelDigitsTimer = null;

  function channelsForDigits() {
    if (isKidsLocked) return getFilteredChannels();
    return (gradeData && Array.isArray(gradeData.canais)) ? gradeData.canais : [];
  }

  function typeChannelDigit(digit) {
    const pool = channelsForDigits();
    const maxLen = pool.reduce((n, c) => Math.max(n, String(c.numero).length), 1);
    channelDigits = (channelDigits + digit).slice(-maxLen);
    clearTimeout(channelDigitsTimer);
    showSyncToast(`CH ${channelDigits}`);
    const exact = pool.some((c) => String(c.numero) === channelDigits);
    const longer = pool.some((c) => String(c.numero).length > channelDigits.length && String(c.numero).startsWith(channelDigits));
    if (exact && !longer) { commitChannelDigits(); return; }
    channelDigitsTimer = setTimeout(commitChannelDigits, 1500);
  }

  function commitChannelDigits() {
    clearTimeout(channelDigitsTimer);
    const typed = channelDigits;
    channelDigits = "";
    if (!typed) return;
    const ch = channelsForDigits().find((c) => String(c.numero) === typed);
    if (ch) {
      selectChannel(ch.numero);
      scrollActiveChannelIntoView();
    } else {
      showSyncToast(I18N[currentLang].tvNoChannel(typed));
    }
  }

  // Experimental: o player embutido só some com as propagandas para quem tem YouTube Premium
  // e está logado no mesmo navegador (cookies do app). Depois do login, o app precisa ser reaberto.
  // Antes de ir ao Google, uma janela explica como digitar pelo celular (teclado do SmartThings).
  function startYoutubeLogin() {
    const t = I18N[currentLang];
    closeYoutubeLoginHelp();
    const dialog = document.createElement("div");
    dialog.id = "yt-login-help";
    dialog.className = "tv-dialog";
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-modal", "true");
    const box = document.createElement("div");
    box.className = "tv-dialog-box";
    const title = document.createElement("h2");
    title.textContent = t.tvLogin;
    const steps = document.createElement("ol");
    t.tvLoginSteps.forEach((text) => {
      const li = document.createElement("li");
      li.textContent = text;
      steps.appendChild(li);
    });
    const note = document.createElement("p");
    note.className = "tv-dialog-note";
    note.textContent = t.tvLoginNote;
    const actions = document.createElement("div");
    actions.className = "tv-dialog-actions";
    const go = document.createElement("button");
    go.type = "button";
    go.className = "pill-btn";
    go.textContent = t.tvLoginContinue;
    go.addEventListener("click", () => {
      window.location.href = "https://accounts.google.com/ServiceLogin?service=youtube&continue=" +
        encodeURIComponent("https://www.youtube.com/");
    });
    const cancel = document.createElement("button");
    cancel.type = "button";
    cancel.className = "pill-btn";
    cancel.textContent = t.tvLoginCancel;
    cancel.addEventListener("click", closeYoutubeLoginHelp);
    const check = document.createElement("button");
    check.type = "button";
    check.className = "pill-btn";
    check.textContent = t.tvLoginCheck;
    check.addEventListener("click", () => { window.location.href = "./tv-check.html"; });
    actions.appendChild(go);
    actions.appendChild(check);
    actions.appendChild(cancel);
    box.appendChild(title);
    box.appendChild(steps);
    box.appendChild(note);
    box.appendChild(actions);
    dialog.appendChild(box);
    document.body.appendChild(dialog);
    go.focus();
  }

  function closeYoutubeLoginHelp() {
    const dialog = document.getElementById("yt-login-help");
    if (!dialog) return false;
    dialog.remove();
    const btn = document.getElementById("yt-login-btn");
    if (btn) btn.focus();
    return true;
  }

  function moveTvFocus(direction) {
    const focusScope = document.getElementById("yt-login-help") || document;
    const candidates = Array.from(focusScope.querySelectorAll("button, a[href], input")).filter((el) => {
      if (el.disabled || el.getAttribute("aria-hidden") === "true" || el.tabIndex < 0) return false;
      if (el.offsetParent === null) return false;
      const r = el.getBoundingClientRect();
      return r.width > 4 && r.height > 4;
    });
    if (candidates.length === 0) return;

    const current = document.activeElement;
    if (!current || !candidates.includes(current)) {
      const initial = (isPlayerMuted && document.getElementById("mute-btn"))
        || document.querySelector(".channel-row-label.active .channel-row-main")
        || candidates[0];
      if (initial) initial.focus();
      return;
    }

    const cur = current.getBoundingClientRect();
    const curX = cur.left + cur.width / 2;
    const curY = cur.top + cur.height / 2;
    let best = null;
    let bestScore = Infinity;

    for (let i = 0; i < candidates.length; i++) {
      const el = candidates[i];
      if (el === current) continue;
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = cx - curX;
      const dy = cy - curY;

      let primary = 0;
      let secondary = 0;
      if (direction === "up") {
        if (dy >= -4) continue;
        primary = -dy;
        secondary = Math.abs(dx);
      } else if (direction === "down") {
        if (dy <= 4) continue;
        primary = dy;
        secondary = Math.abs(dx);
      } else if (direction === "left") {
        if (dx >= -4) continue;
        primary = -dx;
        secondary = Math.abs(dy);
      } else if (direction === "right") {
        if (dx <= 4) continue;
        primary = dx;
        secondary = Math.abs(dy);
      }

      const score = primary + secondary * 2.4;
      if (score < bestScore) {
        bestScore = score;
        best = el;
      }
    }

    if (best) {
      best.focus();
      try { best.scrollIntoView({ block: "nearest", inline: "nearest" }); } catch (e) {}
    }
  }

  document.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

    const key = (e.key || "").toLowerCase();
    const code = e.keyCode || e.which || 0;

    // Teclas dedicadas de controle remoto Smart TV (CH+/CH-/PlayPause/Mute)
    // CH▼ desce na grade (próximo da lista) e CH▲ sobe, como as setas: a lista cresce para baixo.
    if (e.key === "ChannelUp" || code === 427) { e.preventDefault(); prevChannel(); return; }
    if (e.key === "ChannelDown" || code === 428) { e.preventDefault(); nextChannel(); return; }
    if (e.key === "MediaPlayPause" || e.key === "MediaPlay" || e.key === "MediaPause" || code === 179 || code === 415 || code === 19 || code === 10252) {
      e.preventDefault();
      togglePlayPause();
      return;
    }
    if (e.key === "AudioVolumeMute") { e.preventDefault(); toggleMute(); return; }

    // Controle remoto da TV: teclas coloridas, legenda e números (canal pelo número)
    if (isTvMode) {
      if (code === 403) { e.preventDefault(); voltarAoVivo(); return; }
      if (code === 404) { e.preventDefault(); toggleFavorite(activeChannelNumero); return; }
      if (code === 405) { e.preventDefault(); randomChannel(); return; }
      if (code === 406 || code === 10221) { e.preventDefault(); toggleCaptions(); return; }
      const digit = code >= 48 && code <= 57 ? code - 48 : (code >= 96 && code <= 105 ? code - 96 : -1);
      if (digit >= 0) { e.preventDefault(); typeChannelDigit(digit); return; }
    }

    if (isTvMode) {
      if (e.key === "ArrowUp") { e.preventDefault(); moveTvFocus("up"); return; }
      if (e.key === "ArrowDown") { e.preventDefault(); moveTvFocus("down"); return; }
      if (e.key === "ArrowLeft") { e.preventDefault(); moveTvFocus("left"); return; }
      if (e.key === "ArrowRight") { e.preventDefault(); moveTvFocus("right"); return; }
      if (e.key === "Escape" || e.key === "Backspace" || e.key === "GoBack" || e.key === "BrowserBack" || code === 461 || code === 10009) {
        if (closeYoutubeLoginHelp()) { e.preventDefault(); return; }
        const frame = document.getElementById("tv-frame");
        if (document.fullscreenElement || document.webkitFullscreenElement || (frame && frame.classList.contains("is-fullscreen"))) {
          e.preventDefault();
          toggleFullscreen();
          return;
        }
        const gate = document.getElementById("parental-gate");
        if (gate && gate.style.display === "block") {
          e.preventDefault();
          closeParentalGate();
          return;
        }
      }
    }

    if (e.key === "ArrowUp") { e.preventDefault(); prevChannel(); }
    else if (e.key === "ArrowDown") { e.preventDefault(); nextChannel(); }
    else if (e.key === "ArrowLeft") { scrollTimeline(-120); }
    else if (e.key === "ArrowRight") { scrollTimeline(120); }
    else if (key === "m") { e.preventDefault(); toggleMute(); }
    else if (key === "c") { e.preventDefault(); toggleCaptions(); }
    else if (key === "f") { e.preventDefault(); toggleFullscreen(); }
    else if (key === "l") { e.preventDefault(); voltarAoVivo(); }
    else if (key === "r") { e.preventDefault(); randomChannel(); }
    else if (e.key === " " && tag !== "BUTTON" && tag !== "A") { e.preventDefault(); togglePlayPause(); }
  });

  function bindUIEvents() {
    const on = (id, ev, fn) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener(ev, fn);
    };

    on("kids-lock-pill", "click", toggleParentalGate);
    on("kids-entry-btn", "click", enterKidsMode);
    on("lang-pt", "click", () => setLang("pt"));
    on("lang-en", "click", () => setLang("en"));
    on("theme-btn", "click", toggleTheme);

    on("parental-copy-btn", "click", () => shareCurrentChannel(true));
    const parentalForm = document.querySelector(".parental-gate-form");
    if (parentalForm) parentalForm.addEventListener("submit", submitParentalGate);
    on("parental-cancel-btn", "click", closeParentalGate);

    on("live-badge", "click", voltarAoVivo);
    on("fav-ch-btn", "click", () => toggleFavorite(activeChannelNumero));
    on("share-ch-btn", "click", () => shareCurrentChannel(false));
    on("yt-login-btn", "click", startYoutubeLogin);

    on("mute-btn", "click", toggleMute);
    on("cc-btn", "click", toggleCaptions);
    on("fs-btn", "click", toggleFullscreen);
    on("volume-slider", "input", (e) => onVolumeInput(e.target.value));

    on("btn-prev-ch", "click", prevChannel);
    on("btn-random-ch", "click", randomChannel);
    on("btn-next-ch", "click", nextChannel);

    document.querySelectorAll("#lang-filters [data-lang-filter]").forEach((btn) => {
      btn.addEventListener("click", () => setLangFilter(btn.dataset.langFilter));
    });
    on("fav-filter-btn", "click", toggleFavoritesFilter);
    on("tea-filter-btn", "click", toggleTeaFilter);

    on("day-today", "click", () => setEPGDay("today"));
    on("day-sat", "click", () => setEPGDay("sat"));
    on("day-sun", "click", () => setEPGDay("sun"));

    on("btn-scroll-back", "click", () => scrollTimeline(-180));
    on("btn-scroll-now", "click", scrollToNow);
    on("btn-scroll-fwd", "click", () => scrollTimeline(180));
    on("retry-grade-btn", "click", loadGradeData);

    const gridEl = document.getElementById("epg-grid-wrapper");
    if (gridEl) {
      gridEl.addEventListener("scroll", () => {
        const curLeft = gridEl.scrollLeft;
        if (Math.abs(curLeft - lastKnownScrollLeft) <= 2) return;
        lastKnownScrollLeft = curLeft;
        if (isProgrammaticHScroll || !isViewingToday()) return;
        const dist = Math.abs(curLeft - getIdealNowScrollLeft());
        if (dist > 220) {
          isFollowingNow = false;
        } else if (dist <= 140) {
          isFollowingNow = true;
        }
      }, { passive: true });
    }
  }

  window.onYouTubeIframeAPIReady = onYouTubeIframeAPIReady;

  // XHR em vez de fetch: em file:// (app empacotado) o fetch não lê arquivos locais.
  function getJson(url) {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("GET", url);
      xhr.onload = () => {
        const okStatus = (xhr.status >= 200 && xhr.status < 300) || (xhr.status === 0 && url.indexOf("http") !== 0);
        if (!okStatus) { reject(new Error("HTTP " + xhr.status)); return; }
        try { resolve(JSON.parse(xhr.responseText)); } catch (e) { reject(e); }
      };
      xhr.onerror = () => reject(new Error("rede"));
      xhr.send();
    });
  }

  async function loadGradeJson() {
    let lastError = null;
    for (const url of GRADE_URLS) {
      try { return await getJson(url); } catch (e) { lastError = e; }
    }
    throw lastError || new Error("grade indisponível");
  }

  async function loadGradeData() {
    if (isLoadingGrade || gradeData) return;
    isLoadingGrade = true;

    const banner = document.getElementById("error-banner");
    const bannerText = document.getElementById("error-banner-text");
    const retryBtn = document.getElementById("retry-grade-btn");
    const skelEl = document.getElementById("epg-skeleton");
    const gridWrapper = document.getElementById("epg-grid-wrapper");
    const emptyEl = document.getElementById("epg-empty");
    const bootWrap = document.getElementById("yt-player");
    const bootLabel = document.getElementById("boot-label");
    const t = I18N[currentLang];

    if (banner) banner.style.display = "none";
    if (retryBtn) retryBtn.disabled = true;
    if (gridWrapper) gridWrapper.style.display = "none";
    if (emptyEl) emptyEl.style.display = "none";
    if (skelEl) {
      skelEl.style.display = "flex";
      skelEl.setAttribute("aria-busy", "true");
    }
    if (bootWrap && bootWrap.tagName === "DIV") {
      bootWrap.classList.remove("is-error");
      if (bootLabel) bootLabel.textContent = t.tuningIn;
    }
    const nowTitle = document.getElementById("now-program-title");
    if (nowTitle) nowTitle.textContent = t.loading;

    try {
      gradeData = await loadGradeJson();
      pruneStaleFavorites();
      renderCategoryFilters();
      const initialList = getFilteredChannels();
      if (initialList.length > 0) {
        const urlParams = new URLSearchParams(window.location.search);
        const requestedCh = urlParams.get("canal") || urlParams.get("ch");
        let savedCh = null;
        try { savedCh = localStorage.getItem("tunegrid_last_channel"); } catch (e) {}

        const pick = initialList.find((c) => c.numero === requestedCh)
          || initialList.find((c) => c.numero === savedCh)
          || pickRandomFromList(initialList, true, null)
          || initialList[0];
        activeChannelNumero = pick.numero;
      }
      renderEPG();
      scrollToNow(true);
      scrollActiveChannelIntoView(true);
      requestAnimationFrame(() => {
        scrollToNow(true);
        scrollActiveChannelIntoView(true);
      });
      syncCurrentChannel(true);
      if (window.YT && typeof window.YT.Player === "function") {
        ytApiReady = true;
      }
      maybeCreatePlayer();
      if (isTvMode) {
        const muteBtn = document.getElementById("mute-btn");
        if (muteBtn && muteBtn.offsetParent !== null) muteBtn.focus();
      }
    } catch (err) {
      if (skelEl) {
        skelEl.style.display = "none";
        skelEl.setAttribute("aria-busy", "false");
      }
      if (bannerText) {
        bannerText.textContent = I18N[currentLang].loadError;
      }
      if (banner) {
        banner.style.display = "flex";
      }
      if (bootWrap && bootWrap.tagName === "DIV") {
        bootWrap.classList.add("is-error");
        if (bootLabel) bootLabel.textContent = I18N[currentLang].tuningFailed;
      }
    } finally {
      isLoadingGrade = false;
      if (retryBtn) retryBtn.disabled = false;
    }
  }

  async function initApp() {
    bindUIEvents();
    initPreferences();
    initAnalytics();

    const tag = document.createElement("script");
    tag.src = IS_PACKAGED ? "./assets/yt-bridge.js" : "https://www.youtube.com/iframe_api";
    document.head.appendChild(tag);

    await loadGradeData();

    function handleScheduleTick() {
      if (!gradeData) return;
      const now = new Date();
      const todayKey = getLocalDateKey(now);
      const dayRolledOver = Boolean(lastRenderedDateKey && todayKey !== lastRenderedDateKey);

      if (dayRolledOver) {
        renderEPG();
        if (isViewingToday()) scrollToNow();
        updateNowLine();
      }

      if (playerReady) {
        if (isSyncingChannel) {
          tryFinishPendingSync();
        }
        if (!isPlayerPaused && !isTimeshifted && !isSyncingChannel) {
          const list = getFilteredChannels();
          const canal = list.find((c) => c.numero === activeChannelNumero);
          const liveSlot = canal ? resolveLiveSlot(canal, now) : null;
          if (earlyAdvancedContext && !isEarlyAdvancedFor(liveSlot)) {
            earlyAdvancedContext = null;
          }
          const liveKey = getSlotKey(liveSlot);
          if (liveSlot && liveKey && liveKey !== currentPlayingSlotKey && !isEarlyAdvancedFor(liveSlot)) {
            const blockChanged = Boolean(
              playingSlotMeta &&
              (playingSlotMeta.block.inicio !== liveSlot.block.inicio || playingSlotMeta.dateKey !== liveSlot.dateKey)
            );
            if (blockChanged && !dayRolledOver && isViewingToday()) {
              renderEPG();
            }
            syncCurrentChannel(false);
            return;
          }
        }
        updatePlaybackProgressUI();
      }
    }

    setInterval(() => {
      if (!document.hidden) handleScheduleTick();
    }, 1000);

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && gradeData) {
        updateNowLine(true);
        handleScheduleTick();
      }
    });

    setInterval(() => {
      if (!gradeData) return;

      if (!document.hidden) {
        updateNowLine(true);

        if (isViewingToday()) {
          const now = new Date();
          const nowMins = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
          let blockChanged = false;

          document.querySelectorAll(".program-progress").forEach((bar) => {
            const s = Number(bar.dataset.startM);
            const e = Number(bar.dataset.endM);
            if (nowMins < s || nowMins >= e) {
              blockChanged = true;
            } else {
              const pct = Math.min(100, Math.max(0, ((nowMins - s) / Math.max(1, e - s)) * 100));
              bar.style.width = pct.toFixed(1) + "%";
            }
          });

          if (blockChanged) {
            renderEPG();
          }
        }
      }
      if (!isPlayerPaused && !isTimeshifted) {
        syncCurrentChannel(false);
      }
    }, 15000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initApp);
  } else {
    initApp();
  }
})();
