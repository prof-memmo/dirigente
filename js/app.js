/* =========================================================================
   La Mappa del Dirigente Scolastico 2027 · App Controller v3
   - Scheletro identico ai siti Prof. Memmo (Header 75px, Dropdown, Footer Patamu 52px, Dock Bar)
   - Audio integrato direttamente su OGNI scheda e su OGNI mappa (nessuna sezione audio separata!)
   - Completo = Guida completa + Mappa Visiva A4 + Domande Scomode con salto rapido e switch 1-tap
   ========================================================================= */
(function () {
  const FB = window.DirigenteFB || { isLocalHost: true };

  const state = {
    data: null,
    schedeById: {},
    domandeById: {},
    user: null,
    activeView: "view-welcome", // view-welcome | view-studio | view-novita
    studyMode: "completo",      // completo | mappe | discorsiva
    novitaTab: "updates",       // updates | grafo | faq | admin
    selectedId: null,
    areaFilter: "ALL",
    searchQuery: "",
    faqAreaFilter: "ALL",
    faqVerdictFilter: "ALL",
    selectedNorm: null,
    studied: new Set(),
    updates: [],
    overrides: {},
    audio: {
      activeId: null,
      playing: false,
      speed: 1.0,
      engine: "speech",
      playlistArea: null,
      el: new Audio(),
      speechChunks: [],
      speechIdx: 0,
      speechCharOffset: 0,
      speechToken: 0
    }
  };

  const $ = (id) => document.getElementById(id);
  const SVG = {
    play: '<svg class="pm-ico pm-fill" viewBox="0 0 24 24"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
    pause: '<svg class="pm-ico pm-fill" viewBox="0 0 24 24"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>',
    back: '<svg class="pm-ico" viewBox="0 0 24 24"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>',
    repeat: '<svg class="pm-ico" viewBox="0 0 24 24"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>',
    print: '<svg class="pm-ico" viewBox="0 0 24 24"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>',
    login: '<svg class="pm-ico" viewBox="0 0 24 24"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg>',
    text: '<svg class="pm-ico" viewBox="0 0 24 24"><line x1="17" y1="10" x2="3" y2="10"/><line x1="21" y1="6" x2="3" y2="6"/><line x1="21" y1="14" x2="3" y2="14"/><line x1="17" y1="18" x2="3" y2="18"/></svg>',
    map: '<svg class="pm-ico" viewBox="0 0 24 24"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/></svg>',
    shield: '<svg class="pm-ico" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    scale: '<svg class="pm-ico" viewBox="0 0 24 24"><line x1="12" y1="3" x2="12" y2="21"/><path d="M5 7h14"/><path d="M3 14l2-7 2 7a2 2 0 0 1-4 0z"/><path d="M17 14l2-7 2 7a2 2 0 0 1-4 0z"/></svg>',
    mail: '<svg class="pm-ico" viewBox="0 0 24 24"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>',
    compass: '<svg class="pm-ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>'
  };
  const esc = (s) =>
    String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const CODE_HASHES = {
    "d0f5ff8437087aa2": { role: "admin", defaultName: "PROF. MEMMO" },
    "c833b052fff3037c": { role: "user", defaultName: "PROFILO AUTORIZZATO" }
  };
  let deferredInstallPrompt = null;

  function hashAccessCode(raw) {
    const s = "pm-ds-2027:" + String(raw || "").trim().toUpperCase();
    let v1 = 2166136261 >>> 0;
    let v2 = 0x9e3779b9 >>> 0;
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      v1 = Math.imul(v1 ^ c, 16777619) >>> 0;
      v2 = Math.imul(v2 ^ (c * 31), 2246822519) >>> 0;
    }
    return v1.toString(16).padStart(8, "0") + v2.toString(16).padStart(8, "0");
  }

  function loadCodeSession() {
    try {
      const raw = localStorage.getItem("dirigente_code_session_v1");
      if (!raw) return;
      const obj = JSON.parse(raw);
      if (obj && obj.authorized) state.user = obj;
    } catch (_) {}
  }

  function isAuthorizedForContent() {
    return Boolean(state.user && state.user.authorized);
  }
  function isAdmin() {
    return Boolean(state.user && state.user.authorized && state.user.role === "admin");
  }

  function renderAccessGateHTML(subtitle) {
    return `
      <div class="gate-card">
        <img src="assets/prof_memmo_dark.png" alt="Prof. Memmo" style="height:56px;object-fit:contain;margin-bottom:8px;" />
        <h2 style="margin:0 0 8px;color:#1d4ed8;">Accesso Riservato</h2>
        <p style="font-size:14px;color:#475569;margin:0 0 16px;line-height:1.5;">${subtitle}</p>
        <button type="button" class="dropdown-pill-btn btn-login-primary" data-gate-login="1" style="max-width:280px;margin:0 auto;">
          ${SVG.login} Accedi con Codice Personale
        </button>
      </div>`;
  }

  function parseQueryParams() {
    try {
      const p = new URLSearchParams(window.location.search);
      const sid = p.get("scheda");
      const m = p.get("mode");
      if (sid && /^\d{1,3}$/.test(sid)) state.selectedId = sid.padStart(3, "0");
      if (m && ["completo", "mappe", "discorsiva"].includes(m)) state.studyMode = m;
    } catch (_) {}
  }

  function getEffectiveScheda(id) {
    const base = state.schedeById[id];
    if (!base) return null;
    const ov = state.overrides[id];
    if (!ov) return base;
    return {
      ...base,
      _override: ov,
      titolo: ov.titolo || base.titolo,
      mappa: {
        ...base.mappa,
        ...(ov.mappa_patch || {}),
        concetto_chiave: (ov.mappa_patch && ov.mappa_patch.concetto_chiave) || base.mappa.concetto_chiave,
        trappola: (ov.mappa_patch && ov.mappa_patch.trappola) || base.mappa.trappola,
        ricorda_al_volo: (ov.mappa_patch && ov.mappa_patch.ricorda_al_volo) || base.mappa.ricorda_al_volo,
        fonte: (ov.mappa_patch && ov.mappa_patch.fonte) || base.mappa.fonte
      },
      spiegazione: {
        ...base.spiegazione,
        con_burocratese: {
          ...base.spiegazione.con_burocratese,
          testo_tecnico: (ov.spiegazione_patch && ov.spiegazione_patch.testo_tecnico) || base.spiegazione.con_burocratese.testo_tecnico
        }
      }
    };
  }

  function saveNavState() {
    try {
      localStorage.setItem("dirigente_nav_state_v1", JSON.stringify({
        activeView: state.activeView,
        studyMode: state.studyMode,
        selectedId: state.selectedId,
        novitaTab: state.novitaTab,
        areaFilter: state.areaFilter
      }));
    } catch (_) {}
  }

  function loadNavState() {
    try {
      const raw = localStorage.getItem("dirigente_nav_state_v1");
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (_) { return null; }
  }

  // ---------------- SPA VIEWS & DOCK BAR ----------------
  function showView(viewId) {
    state.activeView = viewId;
    document.querySelectorAll(".view").forEach(v => v.classList.toggle("active", v.id === viewId));
    syncDockIndicators();
    saveNavState();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function syncDockIndicators() {
    const activeDockKey =
      state.activeView === "view-welcome" ? "home" :
      state.activeView === "view-indice" ? "indice" :
      state.activeView === "view-novita" ? "novita" :
      state.studyMode;
    document.querySelectorAll(".bottom-bar .tab-item[data-nav]").forEach(b => {
      b.classList.toggle("active", b.dataset.nav === activeDockKey);
    });
  }

  // ---------------- PROGRESSO & PROFILO ----------------
  function loadLocalState() {
    try {
      state.studied = new Set(JSON.parse(localStorage.getItem("dirigente_studied_v2") || "[]"));
    } catch (_) {}
    try {
      Object.assign(state.overrides, JSON.parse(localStorage.getItem("dirigente_local_overrides") || "{}"));
      const locUpd = JSON.parse(localStorage.getItem("dirigente_local_updates") || "[]");
      if (locUpd.length) state.updates = [...locUpd, ...state.updates];
    } catch (_) {}
    updateProgressUI();
    updateLiveAlertBar();
  }

  function saveProgress() {
    const arr = Array.from(state.studied);
    try { localStorage.setItem("dirigente_studied_v2", JSON.stringify(arr)); } catch (_) {}
    updateProgressUI();
    if (FB.db && state.user && state.user.uid && !FB.isLocalHost) {
      FB.db.collection(FB.COLLECTIONS.PROGRESS).doc(state.user.uid).set(
        { studied: arr, updated_at: new Date().toISOString() }, { merge: true }
      ).catch(() => {});
    }
  }

  function updateProgressUI() {
    const total = state.data ? state.data.schede.length : 1;
    const pct = Math.round((state.studied.size / total) * 100);
    if ($("progressBadge")) $("progressBadge").textContent = `${pct}%`;
    if ($("progressBarFill")) $("progressBarFill").style.width = `${pct}%`;
  }

  function updateUserHeaderUI() {
    const isLogged = Boolean(state.user && state.user.authorized);
    const nameTxt = isLogged ? state.user.nome.toUpperCase() : "ACCEDI";
    const roleTxt = isLogged
      ? (state.user.role === "admin" ? "AMMINISTRATORE" : "PROFILO AUTORIZZATO")
      : "OSPITE";

    $("header-user-name").textContent = nameTxt;
    $("header-user-role").textContent = roleTxt;
    $("dropdown-user-name").textContent = isLogged ? nameTxt : "ACCESSO RISERVATO";
    $("dropdown-user-role-sub").textContent = isLogged ? roleTxt : "CONCORSO DIRIGENTE 2027";
    $("btn-open-login").classList.toggle("hidden", isLogged);
    $("btn-logout-dropdown").classList.toggle("hidden", !isLogged);
    $("btn-open-admin").classList.toggle("hidden", !isAdmin());
  }

  function updateLiveAlertBar() {
    const liveUpds = state.updates.filter(u => u.tipo === "modifica_normativa");
    if (liveUpds.length > 0) {
      $("novitaDot").classList.remove("hidden");
      $("liveAlertText").innerHTML = `⚠️ <strong>Novità normativa (${esc(liveUpds[0].data)}):</strong> ${esc(liveUpds[0].titolo)}`;
      $("liveAlertBar").classList.remove("hidden");
    } else {
      $("novitaDot").classList.add("hidden");
      $("liveAlertBar").classList.add("hidden");
    }
  }

  // ---------------- AUDIO INTEGRATO PER OGNI SCHEDA E MAPPA ----------------
  function fmtSec(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, "0")}`;
  }

  function stopAudio(hideMini = false) {
    const a = state.audio;
    a.speechToken += 1;
    a.el.pause();
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    a.playing = false;
    if (hideMini) {
      a.activeId = null;
      a.playlistArea = null;
      a.speechIdx = 0;
      a.speechCharOffset = 0;
      $("miniPlayer").classList.add("hidden");
      document.body.classList.remove("has-mini-player");
    }
    syncAudioUI();
  }

  function splitChunks(text) {
    const raw = String(text || "").split(/(?<=[.!?;:])\s+/);
    const out = [];
    let buf = "";
    for (const s of raw) {
      if ((buf + " " + s).length > 115 && buf) { out.push(buf.trim()); buf = s; }
      else buf = (buf + " " + s).trim();
    }
    if (buf) out.push(buf);
    return out;
  }

  function pickItalianVoice() {
    if (!("speechSynthesis" in window)) return null;
    const vs = window.speechSynthesis.getVoices() || [];
    return (
      vs.find(v => /it[-_]IT/i.test(v.lang) && /giuseppe|diego|luca|cosimo|paolo|marco|male/i.test(v.name) && /neural|enhanced|premium|natural/i.test(v.name)) ||
      vs.find(v => /it[-_]IT/i.test(v.lang) && /giuseppe|diego|luca|cosimo|paolo|marco|male/i.test(v.name)) ||
      vs.find(v => /it[-_]IT/i.test(v.lang) && /neural|enhanced|premium/i.test(v.name)) ||
      vs.find(v => /it[-_]IT/i.test(v.lang)) ||
      vs.find(v => /^it/i.test(v.lang)) ||
      null
    );
  }

  function speakChunk() {
    const a = state.audio;
    if (!a.playing || a.speechIdx >= a.speechChunks.length) {
      if (a.playing && a.playlistArea) playNextScheda();
      else { a.playing = false; a.speechIdx = 0; a.speechCharOffset = 0; syncAudioUI(); }
      return;
    }
    const fullText = a.speechChunks[a.speechIdx] || "";
    const baseOffset = Math.min(a.speechCharOffset || 0, Math.max(0, fullText.length - 1));
    const sliceText = fullText.slice(baseOffset).trim();
    if (!sliceText) {
      a.speechIdx += 1;
      a.speechCharOffset = 0;
      speakChunk();
      return;
    }
    const myToken = ++a.speechToken;
    const u = new SpeechSynthesisUtterance(sliceText);
    u.lang = "it-IT";
    u.rate = a.speed;
    u.pitch = 0.92;
    const voice = pickItalianVoice();
    if (voice) u.voice = voice;
    u.onboundary = (ev) => {
      if (myToken !== a.speechToken || !a.playing) return;
      if (typeof ev.charIndex === "number") {
        a.speechCharOffset = baseOffset + ev.charIndex;
      }
    };
    u.onend = () => {
      if (myToken !== a.speechToken || !a.playing) return;
      a.speechIdx += 1;
      a.speechCharOffset = 0;
      syncAudioUI();
      speakChunk();
    };
    u.onerror = () => {
      if (myToken !== a.speechToken) return;
      a.playing = false;
      syncAudioUI();
    };
    window.speechSynthesis.speak(u);
  }

  async function startSchedaAudio(id, playlistArea = null) {
    const sc = getEffectiveScheda(id);
    if (!sc) return;
    stopAudio(false);

    const a = state.audio;
    a.activeId = id;
    a.playlistArea = playlistArea;
    a.speechIdx = 0;
    a.speechCharOffset = 0;
    $("miniPlayer").classList.remove("hidden");
    document.body.classList.add("has-mini-player");

    const url = FB.resolveAudioUrl ? await FB.resolveAudioUrl(id, sc.audio) : sc.audio;
    if (url) {
      a.engine = "html5";
      a.el.src = url;
      a.el.currentTime = 0;
      a.el.playbackRate = a.speed;
      try { await a.el.play(); a.playing = true; }
      catch (_) { a.engine = "speech"; }
    } else {
      a.engine = "speech";
    }

    if (a.engine === "speech") {
      a.speechChunks = splitChunks(sc.podcast_script);
      a.speechIdx = 0;
      a.speechCharOffset = 0;
      a.playing = true;
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        speakChunk();
      }
    }
    syncAudioUI();
  }

  function togglePlayForScheda(id, playlistArea = null) {
    const a = state.audio;
    if (a.activeId !== id) {
      startSchedaAudio(id, playlistArea);
      return;
    }
    if (a.engine === "html5") {
      if (a.playing) { a.el.pause(); a.playing = false; }
      else { a.el.play().catch(() => {}); a.playing = true; }
    } else {
      if (a.playing) {
        a.speechToken += 1;
        a.playing = false;
        if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      } else {
        a.playing = true;
        if ("speechSynthesis" in window) window.speechSynthesis.cancel();
        speakChunk();
      }
    }
    syncAudioUI();
  }

  function seekAudio(deltaSec, targetId = null) {
    const a = state.audio;
    const id = targetId || a.activeId || state.selectedId || "001";
    if (a.activeId !== id) {
      startSchedaAudio(id, a.playlistArea);
      return;
    }
    if (a.engine === "html5") {
      const dur = Number.isFinite(a.el.duration) ? a.el.duration : (a.el.currentTime + 10);
      a.el.currentTime = Math.max(0, Math.min(dur, a.el.currentTime + deltaSec));
      syncAudioUI();
      return;
    }
    // In modalità voce browser, ogni chunk è ~8-10 secondi
    const total = a.speechChunks.length || 1;
    if (deltaSec < 0) {
      if (a.speechCharOffset > 30) {
        a.speechCharOffset = 0;
      } else {
        a.speechIdx = Math.max(0, a.speechIdx - 1);
        a.speechCharOffset = 0;
      }
    } else {
      a.speechIdx = Math.min(total - 1, a.speechIdx + 1);
      a.speechCharOffset = 0;
    }
    if (a.playing && "speechSynthesis" in window) {
      a.speechToken += 1;
      window.speechSynthesis.cancel();
      speakChunk();
    }
    syncAudioUI();
  }

  function cycleSpeed() {
    const sp = [0.85, 1.0, 1.25, 1.5];
    state.audio.speed = sp[(sp.indexOf(state.audio.speed) + 1) % sp.length];
    state.audio.el.playbackRate = state.audio.speed;
    if (state.audio.engine === "speech" && state.audio.playing) {
      state.audio.speechToken += 1;
      window.speechSynthesis.cancel();
      speakChunk();
    }
    syncAudioUI();
  }

  function playNextScheda() {
    const a = state.audio;
    const cur = a.activeId || state.selectedId || "001";
    const list = a.playlistArea
      ? state.data.schede.filter(s => s.area_codice === a.playlistArea)
      : state.data.schede;
    const idx = list.findIndex(s => s.id === cur);
    if (idx >= 0 && idx + 1 < list.length) {
      const nxt = list[idx + 1].id;
      openScheda(nxt);
      startSchedaAudio(nxt, a.playlistArea);
    } else {
      a.playing = false;
      syncAudioUI();
    }
  }

  function updateMediaSession(sc) {
    if (!("mediaSession" in navigator) || !sc) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: `Scheda ${sc.id} · ${sc.titolo}`,
        artist: "Prof. Memmo · Mappe del Dirigente",
        album: sc.area_nome,
        artwork: [
          { src: "assets/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "assets/icon-512.png", sizes: "512x512", type: "image/png" }
        ]
      });
      navigator.mediaSession.playbackState = state.audio.playing ? "playing" : "paused";
      navigator.mediaSession.setActionHandler("play", () => togglePlayForScheda(sc.id, state.audio.playlistArea));
      navigator.mediaSession.setActionHandler("pause", () => togglePlayForScheda(sc.id, state.audio.playlistArea));
      navigator.mediaSession.setActionHandler("seekbackward", () => seekAudio(-10, sc.id));
      navigator.mediaSession.setActionHandler("seekforward", () => seekAudio(10, sc.id));
      navigator.mediaSession.setActionHandler("nexttrack", () => playNextScheda());
    } catch (_) {}
  }

  function syncAudioUI() {
    const a = state.audio;
    const posText = a.engine === "html5"
      ? `${fmtSec(a.el.currentTime)} / ${fmtSec(a.el.duration)}`
      : `Parte ${Math.min(a.speechIdx + 1, a.speechChunks.length || 1)} / ${a.speechChunks.length || 1}`;
    if (a.activeId) {
      const sc = getEffectiveScheda(a.activeId);
      updateMediaSession(sc);
      $("miniPlayBtn").innerHTML = a.playing ? SVG.pause : SVG.play;
      $("miniSpeedBtn").textContent = `${a.speed}x`;
      $("miniPlayerTitle").textContent = sc ? `Scheda ${sc.id} · ${sc.titolo}` : "";
      $("miniPlayerSub").textContent =
        a.engine === "html5"
          ? `Audio · ${posText}${a.playlistArea ? " · Area " + a.playlistArea : ""}`
          : `${a.playing ? "In ascolto" : "In pausa"} · ${posText}`;
    }
    // Aggiorna la barra audio inline nella scheda aperta
    const inlineBtn = $("inlinePlayBtn");
    const inlineStatus = $("inlineAudioStatus");
    const inlineSpeed = $("inlineSpeedBtn");
    const inlinePl = $("inlinePlaylistBtn");
    if (inlineBtn && state.selectedId) {
      const isCurrent = a.activeId === state.selectedId;
      const playingThis = a.playing && isCurrent;
      inlineBtn.innerHTML = playingThis ? SVG.pause : SVG.play;
      if (inlineStatus) {
        inlineStatus.textContent = playingThis
          ? `In ascolto (${a.speed}x) · ${posText}`
          : (isCurrent ? `In pausa · ${posText} (premi Play per riprendere)` : "Ascolta la scheda mentre studi");
      }
      if (inlineSpeed) inlineSpeed.textContent = `${a.speed}x`;
      if (inlinePl) inlinePl.classList.toggle("active", Boolean(a.playlistArea));
    }
  }

  state.audio.el.addEventListener("timeupdate", () => {
    if (state.audio.engine === "html5" && state.audio.activeId) syncAudioUI();
  });
  state.audio.el.addEventListener("ended", () => {
    if (state.audio.playlistArea) playNextScheda();
    else { state.audio.playing = false; syncAudioUI(); }
  });

  // ---------------- RENDER HOME (ESSENZIALE, ZERO-SCROLL, SENZA DUPLICATI) ----------------
  function renderWelcome() {
    $("aree-grid").innerHTML = state.data.ambiti.map(a => `
      <button type="button" class="area-card" style="border-top-color:${esc(a.colore)}" data-open-area-indice="${a.codice}">
        <span class="area-card-badge" style="background:${esc(a.colore)}">${a.codice === "EXTRA" ? "PROVE & CASI" : "AREA " + a.codice}</span>
        <strong>${esc(a.nome_breve)}</strong>
        <span>${esc(a.range)}</span>
      </button>`).join("");

    $("aree-grid").querySelectorAll("[data-open-area-indice]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.areaFilter = btn.dataset.openAreaIndice;
        state.searchQuery = "";
        if ($("searchInput")) $("searchInput").value = "";
        showView("view-indice");
        renderIndice();
      });
    });
  }

  // ---------------- RENDER INDICE (PROTETTO SE DISCONNESSO) ----------------
  function renderIndice() {
    const bar = $("catalog-browser-bar");
    const grid = $("catalog-grid");
    if (!isAuthorizedForContent()) {
      if (bar) bar.classList.add("hidden");
      grid.innerHTML = renderAccessGateHTML("Inserisci il tuo codice personale per consultare l'Indice completo e aprire tutte le schede, le mappe e gli audio.");
      grid.querySelectorAll("[data-gate-login]").forEach(b => b.addEventListener("click", openLoginModal));
      return;
    }
    if (bar) bar.classList.remove("hidden");

    $("area-chips").innerHTML = [
      `<button type="button" class="area-chip ${state.areaFilter === "ALL" ? "active" : ""}" data-select-area="ALL">Tutte</button>`,
      ...state.data.ambiti.map(a =>
        `<button type="button" class="area-chip ${state.areaFilter === a.codice ? "active" : ""}" data-select-area="${a.codice}">${a.codice === "EXTRA" ? "Prove & Casi" : "Area " + a.codice}</button>`
      )
    ].join("");

    $("clearSearchBtn").classList.toggle("hidden", !state.searchQuery);

    const q = state.searchQuery.trim().toLowerCase();
    const list = state.data.schede.filter(s => {
      if (state.areaFilter !== "ALL" && s.area_codice !== state.areaFilter) return false;
      if (!q) return true;
      return `${s.id} area ${s.area_codice} ${s.area_nome} ${s.titolo} ${s.mappa.fonte} ${s.mappa.ricorda_al_volo}`.toLowerCase().includes(q);
    });

    $("catalog-grid").innerHTML = list.map(s => {
      const eff = getEffectiveScheda(s.id);
      const isStud = state.studied.has(s.id);
      const isUpd = Boolean(eff._override);
      return `
        <button type="button" class="scheda-tile ${isStud ? "is-studied" : ""} ${isUpd ? "is-updated" : ""}" data-open-scheda="${s.id}">
          <div class="tile-meta">
            <div>
              <span class="badge badge-num">SCHEDA ${s.id}</span>
              <span class="badge ${s.area_codice === "EXTRA" ? "badge-extra" : "badge-area"}">${s.area_codice === "EXTRA" ? "PROVE" : "AREA " + s.area_codice}</span>
            </div>
            <div>
              ${isUpd ? '<span class="badge badge-upd">⚠️ AGGIORNATA</span>' : ""}
              ${isStud ? '<span class="badge badge-ok">✓ Studiata</span>' : ""}
            </div>
          </div>
          <h3 class="tile-title">${esc(eff.titolo)}</h3>
          <p class="tile-ricorda">${esc(eff.mappa.ricorda_al_volo)}</p>
          <div class="tile-foot">
            <span>${esc(s.area_nome)}</span>
            <span>Apri →</span>
          </div>
        </button>`;
    }).join("") || `<p style="color:#475569;padding:16px;">Nessuna scheda corrisponde a «${esc(state.searchQuery)}».</p>`;

    $("area-chips").querySelectorAll("[data-select-area]").forEach(btn => {
      btn.addEventListener("click", () => { state.areaFilter = btn.dataset.selectArea; saveNavState(); renderIndice(); });
    });
    $("catalog-grid").querySelectorAll("[data-open-scheda]").forEach(btn => {
      btn.addEventListener("click", () => openScheda(btn.dataset.openScheda));
    });
  }

  // ---------------- RENDER STUDIO SCHEDA (ORDINE FEDELE AL MANUALE COMPLETO) ----------------
  function renderDiscorsivaHTML(sc) {
    const sp = sc.spiegazione;
    const sb = sp.senza_burocratese;
    const cb = sp.con_burocratese;
    const tr = sp.traccia_risposta;
    return `
      <div id="sec-guida">
        <article class="s-card warm">
          <div class="s-head warm"><span>1 · Spiegata semplice (senza burocratese)</span></div>
          <div class="s-body">
            ${sb.paragrafi.map(p => `<p>${p}</p>`).join("")}
            <div style="margin-top:10px;font-size:12px;font-weight:800;color:#92400e;text-transform:uppercase;">Traduttore lampo · Dal parlato al lessico d'esame</div>
            <div class="trad-grid">${sb.traduttore.map(t => `<div class="trad-item"><small>«${esc(t.semplice)}»</small><strong>→ ${esc(t.tecnico)}</strong></div>`).join("")}</div>
          </div>
        </article>
        <article class="s-card tech">
          <div class="s-head tech"><span>2 · Versione tecnica e i «perché» della norma</span></div>
          <div class="s-body">
            <p>${cb.testo_tecnico}</p>
            <div style="margin-top:10px;font-size:12px;font-weight:800;color:#0369a1;text-transform:uppercase;">Ratio legis · Perché la legge è scritta così</div>
            <div class="ratio-grid">${cb.perche_norma.map(r => `<div class="ratio-item"><h4>${esc(r.titolo)}</h4><div>${r.spiegazione}</div></div>`).join("")}</div>
          </div>
        </article>
        <article class="s-card green">
          <div class="s-head green"><span>3 · Casi pratici di scuola («Succede domani mattina...»)</span></div>
          <div class="s-body">
            <div class="cases-grid">
              ${sp.casi_pratici.map((c, i) => `
                <div class="case-card">
                  <h4>CASO ${i + 1} · ${esc(c.titolo)}</h4>
                  <div class="case-sit">${esc(c.situazione)}</div>
                  <ul>${c.azioni_ds.map(a => `<li>${a}</li>`).join("")}</ul>
                  <div class="case-avoid"><strong>Da evitare:</strong> ${esc(c.errore_da_evitare)}</div>
                </div>`).join("")}
            </div>
          </div>
        </article>
        <article class="s-card purple">
          <div class="s-head purple"><span>4 · Collegamenti trasversali cliccabili</span></div>
          <div class="s-body">
            <div class="links-grid">
              ${sp.collegamenti.map(l => `
                <button type="button" class="link-btn-card" data-open-scheda="${l.id}">
                  <span class="badge" style="background:#6d28d9;color:#fff;">${l.id}</span>
                  <div><strong style="display:block;font-size:13px;color:#3b0764;">${esc(l.titolo)}</strong><span style="font-size:12.2px;color:#334155;">${esc(l.ponte)}</span></div>
                </button>`).join("")}
            </div>
          </div>
        </article>
        <article class="s-card coral">
          <div class="s-head coral"><span>5 · Traccia di risposta pronta (Scritto &amp; Orale)</span></div>
          <div class="s-body">
            <div class="traccia-box"><strong>Apertura:</strong> ${tr.apertura}</div>
            <div class="ratio-grid">${tr.scaletta.map(s => `<div class="ratio-item" style="background:#fff;border-color:#fecdd3;">${s}</div>`).join("")}</div>
            <div class="traccia-close"><strong>Chiusura da Dirigente:</strong> ${tr.chiusura}</div>
          </div>
        </article>
      </div>`;
  }

  function renderMappaHTML(sc) {
    const m = sc.mappa;
    return `
      <section class="map-visual-shell" id="sec-mappa">
        <div style="text-align:center;margin-bottom:10px;">
          <span class="badge" style="background:#0d5e49;color:#fff;font-size:11.5px;padding:4px 12px;">🗺️ MAPPA VISIVA A4 · SCHEDA ${sc.id}</span>
        </div>
        <div class="map-hero-row">
          <div class="mini-card blue"><h4>🔍 Quadro normativo</h4><div>${m.concetto_chiave}</div></div>
          <div class="map-hero-center">
            <img src="${sc.hero}" alt="Illustrazione scheda ${sc.id}" />
            <div class="map-hero-cap">${esc(sc.sottotitolo_visual)}</div>
          </div>
          <div class="mini-card yellow"><h4>💡 Il principio guida</h4><div>${m.idea_centrale}</div></div>
        </div>
        <div class="map-grid">${m.blocchi.map(b => `<div class="mini-card ${b.colore || "green"}"><h4>${esc(b.titolo)}</h4><div>${b.testo}</div></div>`).join("")}</div>
        <div class="map-grid">
          <div class="mini-card coral"><h4>📝 Focus concorso</h4><div>${m.come_cade}</div></div>
          <div class="mini-card coral"><h4>⚠️ Errore da evitare</h4><div>${m.trappola}</div></div>
        </div>
        <div class="map-grid">
          <div class="mini-card blue"><h4>🧠 Sequenza logica</h4><div><strong>${esc(m.passo_mentale)}</strong></div></div>
          <div class="mini-card yellow"><h4>⏱️ Formula lampo</h4><div class="map-formula-text">${esc(m.ricorda_al_volo)}</div></div>
          <div class="mini-card purple"><h4>📌 Domanda lampo</h4><div>${esc(m.per_fissare.domanda)}<br/><strong>→ ${esc(m.per_fissare.risposta)}</strong></div></div>
        </div>
        <div style="margin-top:10px;text-align:center;font-size:12px;font-weight:800;color:#14472c;">Fonte: ${esc(m.fonte)}</div>
      </section>`;
  }

  function renderLinkedFaqsHTML(sc) {
    const qids = sc.domande_collegate || [];
    if (!qids.length) return "";
    const items = qids.map(qid => {
      const q = state.domandeById[qid];
      if (!q) return "";
      const vcls = q.verdetto === "NO" ? "v-no" : q.verdetto === "DIPENDE" ? "v-dipende" : "v-si";
      return `
        <div class="faq-card ${vcls}">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:5px;">
            <strong style="font-size:14px;">${esc(q.domanda)}</strong>
            <span class="faq-verdict ${vcls}">${esc(q.verdetto)}</span>
          </div>
          <p style="margin:0 0 6px;font-size:13.8px;">${q.risposta}</p>
          <div style="font-size:12px;color:#881337;background:#fff1f2;padding:5px 8px;border-radius:6px;margin-bottom:5px;"><strong>Attenzione:</strong> ${esc(q.rischio)}</div>
          <div style="font-size:11.8px;color:#0369a1;font-weight:800;">Norma: ${esc(q.norma)}</div>
        </div>`;
    }).join("");
    return `
      <article class="s-card dark" id="sec-faq">
        <div class="s-head dark"><span>🔥 Domande Scomode collegate a questa scheda (${qids.length})</span></div>
        <div class="s-body" style="background:#fdfbf5;">${items}</div>
      </article>`;
  }

  function renderStudio() {
    const container = $("studio-container");
    const targetId = state.selectedId || "001";
    const sc = getEffectiveScheda(targetId);
    if (!sc) { showView("view-welcome"); return; }

    if (!isAuthorizedForContent()) {
      container.innerHTML = renderAccessGateHTML(`Inserisci il tuo codice personale una sola volta per aprire <strong>Scheda ${sc.id}</strong> e tutti i QR Code del manuale.`);
      container.querySelectorAll("[data-gate-login]").forEach(b => b.addEventListener("click", openLoginModal));
      return;
    }

    const idx = state.data.schede.findIndex(s => s.id === sc.id);
    const prevId = idx > 0 ? state.data.schede[idx - 1].id : null;
    const nextId = idx + 1 < state.data.schede.length ? state.data.schede[idx + 1].id : null;
    const isStud = state.studied.has(sc.id);
    const playingThis = state.audio.playing && state.audio.activeId === sc.id;
    const qCount = (sc.domande_collegate || []).length;

    const ovBanner = sc._override ? `
      <div class="update-callout">
        <strong>⚠️ SCHEDA AGGIORNATA (${esc(sc._override.updated_at || "Novità")}) · ${esc(sc._override.norma || "")}</strong><br/>
        ${esc(sc._override.reason || "")}
      </div>` : "";

    // Segue fedelmente il Manuale Completo in singola colonna:
    // - Completo: Parte Discorsiva (5 tappe) -> Mappa Visiva -> Domande Scomode
    // - Mappe: Mappa Visiva
    // - Discorsiva: Parte Discorsiva + Domande Scomode
    let mainBlock = "";
    if (state.studyMode === "mappe") {
      mainBlock = renderMappaHTML(sc);
    } else if (state.studyMode === "discorsiva") {
      mainBlock = renderDiscorsivaHTML(sc) + renderLinkedFaqsHTML(sc);
    } else {
      mainBlock = renderDiscorsivaHTML(sc) + renderMappaHTML(sc) + renderLinkedFaqsHTML(sc);
    }

    container.innerHTML = `
      <div class="reader-nav no-print">
        <div class="reader-nav-group">
          <button type="button" id="backIndiceBtn" class="btn btn-sm">${SVG.back} Indice</button>
        </div>
        <div class="reader-nav-group">
          ${prevId ? `<button type="button" class="btn btn-sm" data-open-scheda="${prevId}">← ${prevId}</button>` : ""}
          ${nextId ? `<button type="button" class="btn btn-sm" data-open-scheda="${nextId}">${nextId} →</button>` : ""}
        </div>
      </div>

      <section class="scheda-banner">
        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;justify-content:space-between;">
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
            <span class="badge badge-num">SCHEDA ${sc.id}</span>
            <span class="badge ${sc.area_codice === "EXTRA" ? "badge-extra" : "badge-area"}">${sc.area_codice === "EXTRA" ? "PROVE & CASI" : "AREA " + sc.area_codice} · ${esc(sc.area_nome)}</span>
            ${sc._override ? '<span class="badge badge-upd">⚠️ AGGIORNATA</span>' : ""}
          </div>
          <div class="reader-nav-group no-print">
            <button type="button" id="toggleStudiedBtn" class="btn ${isStud ? "btn-gold" : ""} btn-sm">${isStud ? "✓ Studiata" : "○ Segna studiata"}</button>
            <button type="button" id="printSchedaBtn" class="btn btn-sm">${SVG.print} Stampa / PDF</button>
          </div>
        </div>
        <h1>${esc(sc.titolo)}</h1>

        <!-- AUDIO INTEGRATO SU OGNI SCHEDA E MAPPA -->
        <div class="inline-audio-bar no-print" style="margin-bottom:0;">
          <div class="inline-audio-left">
            <button type="button" id="inlinePlayBtn" class="inline-play-btn" aria-label="Ascolta questa scheda">
              ${playingThis ? SVG.pause : SVG.play}
            </button>
            <div class="inline-audio-meta">
              <strong>🎧 Audio Scheda ${sc.id}</strong>
              <small id="inlineAudioStatus">${playingThis ? `In ascolto (${state.audio.speed}x)` : "Ascolta la scheda mentre studi"}</small>
            </div>
          </div>
          <div class="inline-audio-right">
            <button type="button" id="inlineBackBtn" class="audio-ctl" aria-label="Indietro 10 secondi" title="Indietro 10 secondi">-10s</button>
            <button type="button" id="inlineFwdBtn" class="audio-ctl" aria-label="Avanti 10 secondi" title="Avanti 10 secondi">+10s</button>
            <button type="button" id="inlineSpeedBtn" class="audio-ctl">${state.audio.speed}x</button>
            <button type="button" id="inlinePlaylistBtn" class="audio-ctl ${state.audio.playlistArea === sc.area_codice ? "active" : ""}" title="Ascolto continuo dell'Area">
              ${SVG.repeat} Area ${sc.area_codice === "EXTRA" ? "Prove" : sc.area_codice}
            </button>
          </div>
        </div>
      </section>

      ${ovBanner}
      ${mainBlock}`;

    $("backIndiceBtn").addEventListener("click", () => { showView("view-indice"); renderIndice(); });
    $("inlinePlayBtn").addEventListener("click", () => togglePlayForScheda(sc.id, state.audio.playlistArea));
    $("inlineBackBtn").addEventListener("click", () => seekAudio(-10, sc.id));
    $("inlineFwdBtn").addEventListener("click", () => seekAudio(10, sc.id));
    $("inlineSpeedBtn").addEventListener("click", cycleSpeed);
    $("inlinePlaylistBtn").addEventListener("click", () => {
      const nextArea = state.audio.playlistArea === sc.area_codice ? null : sc.area_codice;
      startSchedaAudio(sc.id, nextArea);
    });
    $("toggleStudiedBtn").addEventListener("click", () => {
      if (state.studied.has(sc.id)) state.studied.delete(sc.id);
      else state.studied.add(sc.id);
      saveProgress();
      renderStudio();
    });
    $("printSchedaBtn").addEventListener("click", () => window.print());
    container.querySelectorAll("[data-open-scheda]").forEach(btn => {
      btn.addEventListener("click", () => openScheda(btn.dataset.openScheda));
    });
  }

  // ---------------- RENDER NOVITÀ, GRAFO, 100 FAQ & ADMIN (PROTETTO SE DISCONNESSO) ----------------
  function renderNovita() {
    const container = $("novita-container");
    if (!isAuthorizedForContent()) {
      container.innerHTML = renderAccessGateHTML("Inserisci il tuo codice personale per consultare le Novità normative, il Grafo delle norme e le 100 Domande Scomode.");
      container.querySelectorAll("[data-gate-login]").forEach(b => b.addEventListener("click", openLoginModal));
      return;
    }
    const tabs = `
      <div class="subtabs">
        <button type="button" class="subtab ${state.novitaTab === "updates" ? "active" : ""}" data-ntab="updates">🔔 Novità (${state.updates.length})</button>
        <button type="button" class="subtab ${state.novitaTab === "grafo" ? "active" : ""}" data-ntab="grafo">🕸️ Grafo Norme (${state.data.norme_graph.length})</button>
        <button type="button" class="subtab ${state.novitaTab === "faq" ? "active" : ""}" data-ntab="faq">🔥 100 Domande Scomode</button>
        ${isAdmin() ? `<button type="button" class="subtab ${state.novitaTab === "admin" ? "active" : ""}" data-ntab="admin">⚙️ Regia Admin</button>` : ""}
      </div>`;

    let inner = "";
    if (state.novitaTab === "updates") {
      inner = state.updates.map(u => `
        <article class="s-card ${u.tipo === "modifica_normativa" ? "coral" : "dark"}">
          <div class="s-head ${u.tipo === "modifica_normativa" ? "coral" : "dark"}"><span>${u.tipo === "modifica_normativa" ? "⚠️ MODIFICA NORMATIVA" : "✨ EDIZIONE"} · ${esc(u.data)}</span></div>
          <div class="s-body">
            <h3 style="font-family:var(--font-ui);margin:0 0 5px;font-size:16px;">${esc(u.titolo)}</h3>
            <div style="font-size:12.5px;font-weight:800;color:#0369a1;margin-bottom:7px;">Norma: ${esc(u.norma)}</div>
            <p>${esc(u.sintesi)}</p>
            ${(u.schede_impattate || []).length ? `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px;">${u.schede_impattate.map(sid => `<button type="button" class="btn btn-sm" data-open-scheda="${sid}">Scheda ${sid} →</button>`).join("")}</div>` : ""}
          </div>
        </article>`).join("");
    } else if (state.novitaTab === "grafo") {
      const sel = state.selectedNorm
        ? state.data.norme_graph.find(n => n.nome === state.selectedNorm)
        : state.data.norme_graph[0];
      const detail = sel ? `
        <article class="s-card tech">
          <div class="s-head tech"><span>🕸️ Impatto normativo: ${esc(sel.nome)}</span></div>
          <div class="s-body">
            <p style="font-size:13.8px;margin-bottom:10px;">Presente in <strong>${sel.schede.length} schede</strong> (parte scritta + mappa) e <strong>${sel.domande.length} Domande Scomode</strong>:</p>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              ${sel.schede.map(sid => {
                const s = state.schedeById[sid];
                return `<button type="button" class="btn btn-sm" data-open-scheda="${sid}"><strong>${sid}</strong> · ${esc(s ? s.titolo.slice(0, 44) : "")}…</button>`;
              }).join("")}
            </div>
          </div>
        </article>` : "";
      const grid = state.data.norme_graph.map(n => `
        <button type="button" class="norm-card ${sel && sel.nome === n.nome ? "selected" : ""}" data-select-norm="${esc(n.nome)}">
          <div style="font-size:11px;font-weight:800;color:#0d5e49;text-transform:uppercase;">${esc(n.categoria)}</div>
          <div style="font-size:13.8px;font-weight:800;color:#0f172a;margin:3px 0;">${esc(n.nome)}</div>
          <div style="font-size:12px;color:#475569;font-weight:600;">${n.schede.length} schede · ${n.domande.length} domande</div>
        </button>`).join("");
      inner = detail + `<div class="norm-chip-grid">${grid}</div>`;
    } else if (state.novitaTab === "faq") {
      const list = state.data.domande.filter(q =>
        (state.faqAreaFilter === "ALL" || q.area_codice === state.faqAreaFilter) &&
        (state.faqVerdictFilter === "ALL" || q.verdetto === state.faqVerdictFilter)
      );
      inner = `
        <div class="browser-bar">
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;">
            ${["ALL", "SÌ", "NO", "DIPENDE"].map(v => `<button type="button" class="area-chip ${state.faqVerdictFilter === v ? "active" : ""}" data-faq-verdict="${v}">${v === "ALL" ? "Tutti i verdetti (" + state.data.domande.length + ")" : v}</button>`).join("")}
          </div>
          <div class="area-chips">
            <button type="button" class="area-chip ${state.faqAreaFilter === "ALL" ? "active" : ""}" data-faq-area="ALL">Tutte le Aree</button>
            ${state.data.ambiti.map(a => `<button type="button" class="area-chip ${state.faqAreaFilter === a.codice ? "active" : ""}" data-faq-area="${a.codice}">${a.codice === "EXTRA" ? "Prove" : "Area " + a.codice}</button>`).join("")}
          </div>
        </div>
        ${list.map((q, i) => {
          const vcls = q.verdetto === "NO" ? "v-no" : q.verdetto === "DIPENDE" ? "v-dipende" : "v-si";
          return `
            <article class="faq-card ${vcls}">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:5px;">
                <strong style="font-size:14.5px;">${i + 1}. ${esc(q.domanda)}</strong>
                <span class="faq-verdict ${vcls}">${esc(q.verdetto)}</span>
              </div>
              <p style="margin:0 0 7px;font-size:14px;">${q.risposta}</p>
              <div style="font-size:12.5px;color:#881337;background:#fff1f2;padding:6px 9px;border-radius:7px;margin-bottom:7px;"><strong>Attenzione / Rischio:</strong> ${esc(q.rischio)}</div>
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
                <span style="font-size:12px;color:#0369a1;font-weight:800;">Norma: ${esc(q.norma)}</span>
                <div style="display:flex;gap:5px;">${(q.schede_collegate || []).map(sid => `<button type="button" class="btn btn-sm" data-open-scheda="${sid}">→ Scheda ${sid}</button>`).join("")}</div>
              </div>
            </article>`;
        }).join("")}`;
    } else if (state.novitaTab === "admin" && isAdmin()) {
      inner = `
        <article class="s-card coral">
          <div class="s-head coral"><span>⚡ Pubblica Modifica Normativa («Manuale Vivente»)</span></div>
          <div class="s-body">
            <form id="adminUpdateForm" class="auth-form">
              <div><label>Norma modificata</label><select id="admNorm">${state.data.norme_graph.map(n => `<option value="${esc(n.nome)}">${esc(n.nome)} (${n.schede.length} schede)</option>`).join("")}</select></div>
              <div><label>Scheda da aggiornare (scritta + mappa)</label><select id="admSchedaId">${state.data.schede.map(s => `<option value="${s.id}">${s.id} · ${esc(s.titolo.slice(0, 62))}</option>`).join("")}</select></div>
              <div><label>Titolo avviso novità</label><input id="admTitle" required placeholder="Es. Modifica art. X per effetto della Legge..." /></div>
              <div><label>Cosa è cambiato (banner sulla scheda)</label><textarea id="admReason" rows="2" required></textarea></div>
              <div><label>Nuovo «Quadro normativo» nella Mappa (opzionale)</label><textarea id="admMapPatch" rows="2"></textarea></div>
              <div><label>Nuova «Versione tecnica» nella Guida (opzionale)</label><textarea id="admTechPatch" rows="2"></textarea></div>
              <button type="submit" class="btn btn-coral">Pubblica Aggiornamento Live</button>
            </form>
            <div id="admUpdateStatus" class="auth-msg hidden"></div>
          </div>
        </article>
        <article class="s-card purple">
          <div class="s-head purple"><span>🔐 Whitelist Profili Autorizzati (Firebase)</span></div>
          <div class="s-body">
            <form id="adminAuthUserForm" class="auth-form">
              <div><label>Email collega autorizzato</label><input id="admUserEmail" type="email" required placeholder="collega@scuola.it" /></div>
              <div><label>Nome e cognome</label><input id="admUserName" placeholder="Mario Rossi" /></div>
              <div style="display:flex;gap:8px;">
                <button type="submit" class="btn btn-primary" style="flex:1;">Abilita Accesso</button>
                <button type="button" id="admRevokeBtn" class="btn btn-coral">Revoca</button>
              </div>
            </form>
            <div id="admUserStatus" class="auth-msg hidden"></div>
          </div>
        </article>`;
    }

    container.innerHTML = tabs + inner;
    container.querySelectorAll("[data-ntab]").forEach(b => b.addEventListener("click", () => { state.novitaTab = b.dataset.ntab; saveNavState(); renderNovita(); }));
    container.querySelectorAll("[data-select-norm]").forEach(b => b.addEventListener("click", () => { state.selectedNorm = b.dataset.selectNorm; renderNovita(); }));
    container.querySelectorAll("[data-faq-area]").forEach(b => b.addEventListener("click", () => { state.faqAreaFilter = b.dataset.faqArea; renderNovita(); }));
    container.querySelectorAll("[data-faq-verdict]").forEach(b => b.addEventListener("click", () => { state.faqVerdictFilter = b.dataset.faqVerdict; renderNovita(); }));
    container.querySelectorAll("[data-open-scheda]").forEach(b => b.addEventListener("click", () => openScheda(b.dataset.openScheda)));

    const updForm = $("adminUpdateForm");
    if (updForm) {
      updForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const sid = $("admSchedaId").value;
        const today = new Date().toISOString().slice(0, 10);
        const updObj = {
          id: "upd-" + Date.now(), data: today, tipo: "modifica_normativa",
          titolo: $("admTitle").value.trim(), norma: $("admNorm").value,
          sintesi: $("admReason").value.trim(), schede_impattate: [sid]
        };
        const ovObj = {
          updated_at: today, norma: updObj.norma, reason: updObj.sintesi,
          mappa_patch: $("admMapPatch").value.trim() ? { concetto_chiave: $("admMapPatch").value.trim() } : {},
          spiegazione_patch: $("admTechPatch").value.trim() ? { testo_tecnico: $("admTechPatch").value.trim() } : {}
        };
        const st = $("admUpdateStatus");
        st.classList.remove("hidden", "err", "ok");
        try {
          if (FB.db && !FB.isLocalHost) {
            await FB.db.collection(FB.COLLECTIONS.UPDATES).doc(updObj.id).set(updObj);
            await FB.db.collection(FB.COLLECTIONS.OVERRIDES).doc(sid).set(ovObj, { merge: true });
          } else {
            const locOv = JSON.parse(localStorage.getItem("dirigente_local_overrides") || "{}");
            locOv[sid] = ovObj;
            localStorage.setItem("dirigente_local_overrides", JSON.stringify(locOv));
            const locUpd = JSON.parse(localStorage.getItem("dirigente_local_updates") || "[]");
            locUpd.unshift(updObj);
            localStorage.setItem("dirigente_local_updates", JSON.stringify(locUpd));
          }
          state.overrides[sid] = ovObj;
          state.updates.unshift(updObj);
          updateLiveAlertBar();
          st.classList.add("ok");
          st.textContent = `Aggiornamento pubblicato sulla Scheda ${sid}!`;
          updForm.reset();
        } catch (err) {
          st.classList.add("err");
          st.textContent = "Errore salvataggio: " + err.message;
        }
      });
    }

    const userForm = $("adminAuthUserForm");
    if (userForm) {
      const saveUser = async (enabled) => {
        const email = $("admUserEmail").value.trim().toLowerCase();
        const nome = $("admUserName").value.trim();
        const st = $("admUserStatus");
        st.classList.remove("hidden", "err", "ok");
        if (!email) return;
        try {
          if (FB.db && !FB.isLocalHost) {
            await FB.db.collection(FB.COLLECTIONS.AUTHORIZED).doc(email).set(
              { enabled, role: "user", nome: nome || email, updated_at: new Date().toISOString() }, { merge: true }
            );
          }
          st.classList.add("ok");
          st.textContent = enabled ? `Profilo ${email} abilitato.` : `Accesso revocato per ${email}.`;
        } catch (err) {
          st.classList.add("err");
          st.textContent = "Errore Firestore: " + err.message;
        }
      };
      userForm.addEventListener("submit", (e) => { e.preventDefault(); saveUser(true); });
      const rev = $("admRevokeBtn");
      if (rev) rev.addEventListener("click", () => saveUser(false));
    }
  }

  // ---------------- ACTIONS ----------------
  function openScheda(id) {
    state.selectedId = id;
    try { localStorage.setItem("dirigente_last_scheda", id); } catch (_) {}
    showView("view-studio");
    renderStudio();
  }

  function handleDockNav(key) {
    if (key === "home") {
      showView("view-welcome");
      renderWelcome();
    } else if (key === "indice") {
      showView("view-indice");
      renderIndice();
    } else if (key === "novita") {
      showView("view-novita");
      renderNovita();
    } else if (key === "miniguida") {
      openInfoModal("miniguida");
    } else if (["completo", "mappe", "discorsiva"].includes(key)) {
      state.studyMode = key;
      if (state.activeView === "view-studio" && state.selectedId) {
        syncDockIndicators();
        renderStudio();
        saveNavState();
        window.scrollTo({ top: 0, behavior: "instant" });
      } else {
        state.selectedId = state.selectedId || localStorage.getItem("dirigente_last_scheda") || "001";
        showView("view-studio");
        renderStudio();
      }
    }
  }

  function openLoginModal() {
    $("user-dropdown").classList.add("hidden");
    $("login-modal").classList.remove("hidden");
    document.body.classList.add("modal-open");
  }

  function openInfoModal(kind) {
    $("user-dropdown").classList.add("hidden");
    if (["privacy", "termini", "contatti"].includes(kind) && window.openSharedModal) {
      window.openSharedModal(kind);
      return;
    }
    const title = $("guide-modal-title");
    const body = $("miniguida-body");
    if (kind === "invita") {
      const shareUrl = "https://prof-memmo.github.io/dirigente/";
      const shareText = "Dai un'occhiata a Mappe del Dirigente Scolastico 2027 (manuale discorsivo, mappe visive, audio integrato e domande operative): " + shareUrl;
      const encText = encodeURIComponent(shareText);
      const encSub = encodeURIComponent("Mappe del Dirigente Scolastico 2027");
      title.innerHTML = `${SVG.mail} Invita un Collega`;
      body.innerHTML = `
        <p style="margin:0 0 6px;">Condividi il link di <strong>Mappe del Dirigente</strong> con un collega che prepara il concorso:</p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:4px;">
          <a href="https://wa.me/?text=${encText}" target="_blank" rel="noopener noreferrer" class="btn btn-primary" style="text-decoration:none;">WhatsApp</a>
          <a href="mailto:?subject=${encSub}&body=${encText}" class="btn btn-blue" style="text-decoration:none;">Email</a>
          <button type="button" id="btnCopyDirigenteLink" class="btn" style="grid-column:1 / -1;">Copia link (${shareUrl})</button>
        </div>
        <div id="copyLinkFeedback" class="auth-msg ok hidden" style="margin-top:6px;">Link copiato negli appunti!</div>`;
      $("miniguida-modal").classList.remove("hidden");
      document.body.classList.add("modal-open");
      const copyBtn = $("btnCopyDirigenteLink");
      if (copyBtn) {
        copyBtn.addEventListener("click", () => {
          if (navigator.clipboard) navigator.clipboard.writeText(shareUrl).catch(() => {});
          const fb = $("copyLinkFeedback");
          if (fb) fb.classList.remove("hidden");
        });
      }
      return;
    }
    if (kind === "installa") {
      title.innerHTML = `${SVG.compass} Installa App sul Telefono`;
      body.innerHTML = `
        <div><strong>Su iPhone / iPad (Safari):</strong> tocca il pulsante <em>Condividi</em> (quadrato con freccia in alto) in basso e seleziona <strong>«Aggiungi alla schermata Home»</strong>.</div>
        <div><strong>Su Android (Chrome):</strong> tocca il menu <strong>⋮</strong> in alto a destra e seleziona <strong>«Installa app»</strong> (o <em>Aggiungi a schermata Home</em>).</div>
        <div><strong>Su Computer (Chrome / Edge):</strong> clicca l'icona di installazione nella barra degli indirizzi in alto a destra.</div>`;
      $("miniguida-modal").classList.remove("hidden");
      document.body.classList.add("modal-open");
      return;
    }
    title.innerHTML = `${SVG.compass} Miniguida · Dirigente 2027`;
    body.innerHTML = `
      <div><strong>1 · Indice:</strong> apri <em>Indice</em> dalla barra in basso per cercare una scheda o filtrare per Area.</div>
      <div><strong>2 · Modalità di studio:</strong> dalla barra in basso passi in un attimo tra <em>Completo</em> (guida + mappa in sequenza come nel manuale), <em>Mappe</em> e <em>Discorsiva</em>.</div>
      <div><strong>3 · Audio integrato:</strong> premi Play nella barra verde in testa a ogni scheda o mappa per ascoltare mentre studi.</div>
      <div><strong>4 · QR Code &amp; App:</strong> inquadra il QR delle schede del PDF per aprirle subito sul telefono; aggiungi il sito alla schermata Home da Safari o Chrome.</div>`;
    $("miniguida-modal").classList.remove("hidden");
    document.body.classList.add("modal-open");
  }

  function closeModals() {
    $("login-modal").classList.add("hidden");
    $("miniguida-modal").classList.add("hidden");
    document.body.classList.remove("modal-open");
  }

  // ---------------- INIT ----------------
  function init() {
    if (!window.DIRIGENTE_DATA) {
      $("catalog-grid").innerHTML = '<p style="color:#be123c;font-weight:800;">Errore caricamento data/manuale-data.js.</p>';
      return;
    }
    state.data = window.DIRIGENTE_DATA;
    state.data.schede.forEach(s => { state.schedeById[s.id] = s; });
    state.data.domande.forEach(q => { state.domandeById[q.qid] = q; });
    state.updates = [...(state.data.novita_base || [])];

    parseQueryParams();
    loadCodeSession();
    loadLocalState();
    updateUserHeaderUI();
    syncDockIndicators();

    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
    });

    $("btnHomeBrand").addEventListener("click", () => handleDockNav("home"));
    $("btnCenterLogo").addEventListener("click", () => handleDockNav("home"));
    $("user-menu-trigger").addEventListener("click", (e) => {
      e.stopPropagation();
      $("user-dropdown").classList.toggle("hidden");
    });
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".user-menu-container")) $("user-dropdown").classList.add("hidden");
    });
    $("btn-open-login").addEventListener("click", openLoginModal);
    $("btn-share-colleague").addEventListener("click", () => {
      openInfoModal("invita");
    });
    async function triggerInstallApp() {
      $("user-dropdown").classList.add("hidden");
      if (deferredInstallPrompt) {
        deferredInstallPrompt.prompt();
        await deferredInstallPrompt.userChoice.catch(() => {});
        deferredInstallPrompt = null;
      } else {
        openInfoModal("installa");
      }
    }
    $("btn-install-pwa").addEventListener("click", triggerInstallApp);
    if ($("btn-home-install-pwa")) $("btn-home-install-pwa").addEventListener("click", triggerInstallApp);
    $("btn-open-miniguida").addEventListener("click", () => openInfoModal("miniguida"));
    $("btn-open-novita-dd").addEventListener("click", () => { $("user-dropdown").classList.add("hidden"); state.novitaTab = "updates"; handleDockNav("novita"); });
    $("btn-open-admin").addEventListener("click", () => { $("user-dropdown").classList.add("hidden"); state.novitaTab = "admin"; handleDockNav("novita"); });
    $("btn-logout-dropdown").addEventListener("click", async () => {
      $("user-dropdown").classList.add("hidden");
      stopAudio(true);
      if (FB.auth) await FB.auth.signOut().catch(() => {});
      try {
        localStorage.removeItem("dirigente_code_session_v1");
        localStorage.removeItem("dirigente_nav_state_v1");
      } catch (_) {}
      state.user = null;
      state.selectedId = null;
      state.studyMode = "completo";
      state.areaFilter = "ALL";
      updateUserHeaderUI();
      showView("view-welcome");
      renderWelcome();
      try { localStorage.removeItem("dirigente_nav_state_v1"); } catch (_) {}
    });

    $("closeLoginModalBtn").addEventListener("click", closeModals);
    $("closeMiniguidaBtn").addEventListener("click", closeModals);
    $("login-modal").addEventListener("click", (e) => { if (e.target === $("login-modal")) closeModals(); });
    $("miniguida-modal").addEventListener("click", (e) => { if (e.target === $("miniguida-modal")) closeModals(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModals(); });

    document.querySelectorAll("[data-legal-modal]").forEach(btn => {
      btn.addEventListener("click", () => openInfoModal(btn.dataset.legalModal));
    });
    document.querySelectorAll(".bottom-bar .tab-item[data-nav]").forEach(btn => {
      btn.addEventListener("click", () => handleDockNav(btn.dataset.nav));
    });
    $("searchInput").addEventListener("input", (e) => { state.searchQuery = e.target.value; renderIndice(); });
    $("clearSearchBtn").addEventListener("click", () => { state.searchQuery = ""; $("searchInput").value = ""; renderIndice(); });
    $("liveAlertBtn").addEventListener("click", () => { state.novitaTab = "updates"; handleDockNav("novita"); });

    $("miniBackBtn").addEventListener("click", () => seekAudio(-10));
    $("miniPlayBtn").addEventListener("click", () => togglePlayForScheda(state.audio.activeId || state.selectedId || "001", state.audio.playlistArea));
    $("miniFwdBtn").addEventListener("click", () => seekAudio(10));
    $("miniSpeedBtn").addEventListener("click", cycleSpeed);
    $("miniNextBtn").addEventListener("click", playNextScheda);
    $("miniCloseBtn").addEventListener("click", () => stopAudio(true));
    $("miniPlayerInfo").addEventListener("click", () => { if (state.audio.activeId) openScheda(state.audio.activeId); });

    $("loginForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const msg = $("authMessage");
      msg.classList.remove("hidden", "err", "ok");
      const rawCode = ($("loginCode").value || "").trim();
      const customName = ($("loginName").value || "").trim();
      const match = CODE_HASHES[hashAccessCode(rawCode)];
      if (!match) {
        msg.classList.add("err");
        msg.textContent = "Codice personale non valido. Verifica e riprova.";
        return;
      }
      state.user = {
        uid: "code-" + match.role,
        nome: customName || match.defaultName,
        role: match.role,
        authorized: true
      };
      try { localStorage.setItem("dirigente_code_session_v1", JSON.stringify(state.user)); } catch (_) {}
      updateUserHeaderUI();
      $("loginForm").reset();
      closeModals();
      if (state.activeView === "view-studio") renderStudio();
      else if (state.activeView === "view-indice") renderIndice();
      else if (state.activeView === "view-novita") renderNovita();
    });

    renderWelcome();
    if (state.selectedId) {
      // Deep-link da QR Code (?scheda=XXX)
      openScheda(state.selectedId);
    } else {
      // Ripristina esattamente l'ultima pagina / modalità aperta prima del reload
      const saved = loadNavState();
      if (saved) {
        if (saved.studyMode && ["completo", "mappe", "discorsiva"].includes(saved.studyMode)) state.studyMode = saved.studyMode;
        if (saved.areaFilter) state.areaFilter = saved.areaFilter;
        if (saved.novitaTab) state.novitaTab = saved.novitaTab;
        if (saved.selectedId && state.schedeById[saved.selectedId]) state.selectedId = saved.selectedId;
        if (saved.activeView === "view-studio" && state.selectedId) {
          showView("view-studio");
          renderStudio();
        } else if (saved.activeView === "view-indice") {
          showView("view-indice");
          renderIndice();
        } else if (saved.activeView === "view-novita") {
          showView("view-novita");
          renderNovita();
        }
      }
    }

    if (FB.auth) {
      FB.auth.onAuthStateChanged(async (fbUser) => {
        if (!fbUser) return;
        const check = await FB.checkAuthorization(fbUser);
        if (check.authorized) {
          state.user = { uid: fbUser.uid, email: fbUser.email, nome: check.nome, role: check.role, authorized: true };
          updateUserHeaderUI();
          if (state.activeView === "view-studio") renderStudio();
        }
      });
    }
    if ("serviceWorker" in navigator && window.location.protocol === "https:") {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }
  }

  init();
})();
