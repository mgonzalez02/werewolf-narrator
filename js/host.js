/* Host page: game setup + automated narrator. Depends on roles.js and narration.js. */
(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const STORAGE_KEY = "werewolf-narrator-settings-v1";
  const NOTES_KEY = "werewolf-narrator-notes";
  const CENTER_CARDS = 3;

  const DEFAULTS = {
    mode: "classic",
    counts: {
      classic: { werewolf: 2, seer: 1, doctor: 1, villager: 4 },
      onenight: { werewolf: 2, seer: 1, robber: 1, troublemaker: 1, insomniac: 1, villager: 2 },
    },
    nights: 3,
    untilWin: true,
    actionSeconds: 15,
    pauseSeconds: 3,
    discussionMinutes: 5,
    voteSeconds: 60,
    voiceSource: "clips", // "clips" (recorded audio) or "tts" (device voice)
    voiceByLang: { en: "", es: "" },
    rate: 0.9,
    pitch: 0.85,
    allLanguages: false,
    sampleLine: 0,
    narrate: true,
    chime: true,
  };

  /* ------------------------------------------------------------------ */
  /* Settings persistence                                                */
  /* ------------------------------------------------------------------ */
  function loadSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      // Older versions stored a single `voice` for English.
      const voiceByLang = { ...DEFAULTS.voiceByLang, ...saved.voiceByLang };
      if (saved.voice && !voiceByLang.en) voiceByLang.en = saved.voice;
      delete saved.voice;
      // The language now comes from the site-wide switch (see i18n.js).
      delete saved.language;
      return {
        ...DEFAULTS,
        ...saved,
        voiceByLang,
        counts: {
          classic: { ...DEFAULTS.counts.classic, ...(saved.counts && saved.counts.classic) },
          onenight: { ...DEFAULTS.counts.onenight, ...(saved.counts && saved.counts.onenight) },
        },
      };
    } catch (e) {
      return structuredClone(DEFAULTS);
    }
  }

  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (e) {
      /* storage unavailable: settings just won't persist */
    }
  }

  const settings = loadSettings();
  const counts = () => settings.counts[settings.mode];

  /* ---------- Language helpers ---------- */
  // During a game, use the game's language; otherwise the site language.
  const lang = () => (state.game ? state.game.language : getSiteLang());
  const T = (key, vars) => uiText(key, lang(), vars);
  const L = (id) => narrationText(id, lang());
  const voiceName = () => settings.voiceByLang[lang()] || "";
  const setVoiceName = (name) => (settings.voiceByLang[lang()] = name);
  const useClips = () => (state.game || settings).voiceSource === "clips";

  /* ------------------------------------------------------------------ */
  /* Setup view                                                          */
  /* ------------------------------------------------------------------ */
  function totals() {
    const c = counts();
    const cards = rolesForMode(settings.mode).reduce((sum, r) => sum + (c[r.id] || 0), 0);
    const players = settings.mode === "onenight" ? Math.max(0, cards - CENTER_CARDS) : cards;
    return { cards, players };
  }

  function renderPickers() {
    const c = counts();
    const language = getSiteLang();
    $("role-pickers").innerHTML = rolesForMode(settings.mode)
      .map((role) => {
        const n = c[role.id] || 0;
        const name = roleName(role, language, false);
        return `
          <div class="picker ${n ? "active" : ""}" style="--team-color:${TEAMS[role.team].color}">
            <div class="role-icon" aria-hidden="true">${role.icon}</div>
            <div class="picker-name">
              <strong>${name}</strong>
              <small>${roleText(role, "short", language)}</small>
            </div>
            <div class="stepper">
              <button type="button" data-role="${role.id}" data-delta="-1" aria-label="${t("setup.remove", { role: name })}" ${n <= 0 ? "disabled" : ""}>−</button>
              <output aria-live="polite">${n}</output>
              <button type="button" data-role="${role.id}" data-delta="1" aria-label="${t("setup.add", { role: name })}" ${n >= role.max ? "disabled" : ""}>+</button>
            </div>
          </div>`;
      })
      .join("");

    $("roles-hint").textContent =
      settings.mode === "onenight" ? t("setup.hintOneNight", { n: CENTER_CARDS }) : t("setup.hintClassic");
  }

  function validate() {
    const c = counts();
    const { cards, players } = totals();
    const errors = [];
    const warnings = [];
    const info = [];
    const wolves = c.werewolf || 0;

    if (!wolves) errors.push(t("setup.errNoWolf"));
    if (players < 3) errors.push(t("setup.errPlayers"));
    if ((c.mason || 0) === 1) warnings.push(t("setup.warnMason"));

    if (settings.mode === "classic") {
      if (wolves && wolves >= players - wolves) warnings.push(t("setup.warnWolves"));
      if (players && players < 5) info.push(t("setup.infoClassicSize"));
      if (!settings.untilWin && (!settings.nights || settings.nights < 1)) errors.push(t("setup.errNights"));
    } else {
      if (cards) info.push(t("setup.infoDeal", { cards, players, center: CENTER_CARDS }));
    }
    return { errors, warnings, info };
  }

  function renderSummary() {
    const c = counts();
    const { cards, players } = totals();
    const inPlay = rolesForMode(settings.mode).filter((r) => c[r.id]);

    $("player-count").textContent = players;
    $("card-count").textContent =
      settings.mode === "onenight"
        ? t("setup.cardsOneNight", { cards, players, center: CENTER_CARDS })
        : t("setup.cardsClassic", { cards });

    const byTeam = { village: 0, werewolf: 0, neutral: 0 };
    inPlay.forEach((r) => (byTeam[r.team] += c[r.id]));
    $("balance").innerHTML = cards
      ? Object.keys(byTeam)
          .map((t) => `<span style="width:${(byTeam[t] / cards) * 100}%;background:${TEAMS[t].color}"></span>`)
          .join("")
      : "";
    $("balance-label").textContent = cards
      ? t("setup.balance", byTeam) + (byTeam.neutral ? t("setup.balanceNeutral", byTeam) : "")
      : "";

    $("summary-list").innerHTML = inPlay.length
      ? inPlay.map((r) => `<li><span>${r.icon} ${roleName(r, getSiteLang(), false)}</span><strong>× ${c[r.id]}</strong></li>`).join("")
      : `<li class="muted">${t("setup.noRoles")}</li>`;

    const { errors, warnings, info } = validate();
    $("warnings").innerHTML = [
      ...errors.map((t) => `<li>⛔ ${t}</li>`),
      ...warnings.map((t) => `<li>⚠️ ${t}</li>`),
      ...info.map((t) => `<li class="info">ℹ️ ${t}</li>`),
    ].join("");
    $("start-btn").disabled = errors.length > 0;
  }

  function renderSetup() {
    document.querySelector(`input[name="mode"][value="${settings.mode}"]`).checked = true;
    $("nights-field").classList.toggle("hidden", settings.mode !== "classic");
    $("nights").value = settings.nights;
    $("nights").disabled = settings.untilWin;
    $("until-win").checked = settings.untilWin;
    $("action-seconds").value = settings.actionSeconds;
    $("pause-seconds").value = settings.pauseSeconds;
    $("discussion-minutes").value = settings.discussionMinutes;
    $("vote-seconds").value = settings.voteSeconds;
    $("vote-seconds").closest(".field").classList.toggle("hidden", settings.mode === "onenight");
    $("rate").value = settings.rate;
    $("rate-value").textContent = Number(settings.rate).toFixed(2);
    document.querySelector(`input[name="voice-source"][value="${settings.voiceSource}"]`).checked = true;
    $("tts-options").classList.toggle("hidden", settings.voiceSource !== "tts");
    $("pitch").value = settings.pitch;
    $("pitch-value").textContent = Number(settings.pitch).toFixed(2);
    $("all-languages").checked = settings.allLanguages;
    $("narrate").checked = settings.narrate;
    $("chime").checked = settings.chime;
    renderPickers();
    renderSummary();
  }

  function suggestRoles(n) {
    const next = {};
    const add = (id, k = 1) => {
      const role = getRole(id);
      next[id] = Math.min(role.max, (next[id] || 0) + k);
    };

    if (settings.mode === "classic") {
      add("werewolf", Math.max(1, Math.round(n / 4.5)));
      const specials = [
        ["seer", 4],
        ["doctor", 6],
        ["hunter", 8],
        ["witch", 10],
        ["cupid", 12],
        ["minion", 14],
        ["mason", 16, 2],
      ];
      specials.forEach(([id, min, k]) => n >= min && add(id, k || 1));
    } else {
      const order = ["werewolf", "werewolf", "seer", "robber", "troublemaker", "villager", "insomniac", "drunk", "minion", "hunter", "mason", "mason", "tanner"];
      order.slice(0, n + CENTER_CARDS).forEach((id) => add(id));
      // Masons only make sense in pairs.
      if (next.mason === 1) {
        delete next.mason;
        add("villager");
      }
    }

    const target = settings.mode === "onenight" ? n + CENTER_CARDS : n;
    const used = Object.values(next).reduce((a, b) => a + b, 0);
    if (target > used) add("villager", target - used);
    settings.counts[settings.mode] = next;
  }

  function bindSetup() {
    document.querySelectorAll('input[name="mode"]').forEach((input) =>
      input.addEventListener("change", () => {
        settings.mode = input.value;
        saveSettings();
        renderSetup();
      })
    );

    $("role-pickers").addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-role]");
      if (!btn) return;
      const id = btn.dataset.role;
      const role = getRole(id);
      const c = counts();
      c[id] = Math.max(0, Math.min(role.max, (c[id] || 0) + Number(btn.dataset.delta)));
      saveSettings();
      renderPickers();
      renderSummary();
    });

    $("suggest-btn").addEventListener("click", () => {
      const n = Math.max(3, Math.min(30, parseInt($("suggest-count").value, 10) || 8));
      $("suggest-count").value = n;
      suggestRoles(n);
      saveSettings();
      renderSetup();
    });

    $("clear-btn").addEventListener("click", () => {
      settings.counts[settings.mode] = {};
      saveSettings();
      renderSetup();
    });

    const numberFields = {
      nights: "nights",
      "action-seconds": "actionSeconds",
      "pause-seconds": "pauseSeconds",
      "discussion-minutes": "discussionMinutes",
      "vote-seconds": "voteSeconds",
    };
    Object.entries(numberFields).forEach(([id, key]) =>
      $(id).addEventListener("input", () => {
        const input = $(id);
        let v = parseFloat(input.value);
        if (Number.isNaN(v)) return;
        v = Math.max(Number(input.min), Math.min(Number(input.max), v));
        settings[key] = v;
        saveSettings();
        renderSummary();
      })
    );

    $("until-win").addEventListener("change", (e) => {
      settings.untilWin = e.target.checked;
      $("nights").disabled = settings.untilWin;
      saveSettings();
      renderSummary();
    });

    $("rate").addEventListener("input", (e) => {
      settings.rate = Number(e.target.value);
      $("rate-value").textContent = settings.rate.toFixed(2);
      saveSettings();
    });
    document.querySelectorAll('input[name="voice-source"]').forEach((input) =>
      input.addEventListener("change", () => {
        settings.voiceSource = input.value;
        saveSettings();
        renderSetup();
        auditionVoice();
      })
    );
    $("voice").addEventListener("change", (e) => {
      setVoiceName(e.target.value);
      saveSettings();
      updateVoiceHint();
      auditionVoice();
    });
    $("narrate").addEventListener("change", (e) => {
      settings.narrate = e.target.checked;
      saveSettings();
    });
    $("chime").addEventListener("change", (e) => {
      settings.chime = e.target.checked;
      saveSettings();
    });

    $("pitch").addEventListener("input", (e) => {
      settings.pitch = Number(e.target.value);
      $("pitch-value").textContent = settings.pitch.toFixed(2);
      saveSettings();
    });
    $("all-languages").addEventListener("change", (e) => {
      settings.allLanguages = e.target.checked;
      saveSettings();
      loadVoices();
    });
    $("sample-line").addEventListener("change", (e) => {
      settings.sampleLine = Number(e.target.value);
      saveSettings();
      auditionVoice();
    });

    $("test-voice").addEventListener("click", auditionVoice);
    $("next-voice").addEventListener("click", () => {
      const select = $("voice");
      // Skip "Browser default" (index 0) when cycling.
      const next = select.selectedIndex + 1 < select.options.length ? select.selectedIndex + 1 : 1;
      select.selectedIndex = Math.min(next, select.options.length - 1);
      setVoiceName(select.value);
      saveSettings();
      updateVoiceHint();
      auditionVoice();
    });
    $("reset-voice").addEventListener("click", () => {
      settings.rate = DEFAULTS.rate;
      settings.pitch = DEFAULTS.pitch;
      saveSettings();
      renderSetup();
    });

    $("start-btn").addEventListener("click", startGame);
  }

  /* ------------------------------------------------------------------ */
  /* Voice + audio                                                       */
  /* ------------------------------------------------------------------ */
  const synth = "speechSynthesis" in window ? window.speechSynthesis : null;
  let voices = [];

  // Lines used to audition voices on the setup screen.
  const SAMPLE_LINES = ["night-falls-first", "werewolf-open-classic", "seer-open-classic", "dawn", "win-werewolves"];

  // Higher-quality voices usually advertise themselves in their names.
  const QUALITY = /(premium|enhanced|neural|natural|google|siri)/i;
  const isQuality = (v) => QUALITY.test(v.name) || v.localService === false;

  function voiceLabel(v) {
    const tags = [];
    if (isQuality(v)) tags.push("★");
    if (v.localService === false) tags.push(t("voice.online"));
    return `${v.name} (${v.lang})${tags.length ? " " + tags.join(" ") : ""}`;
  }

  function updateVoiceHint() {
    const v = voices.find((x) => x.name === voiceName());
    const count = voices.filter((x) => x.lang.toLowerCase().startsWith(lang())).length;
    const language = t("lang.name." + lang());
    $("voice-hint").textContent = !v
      ? count
        ? t("voice.count", { count, language })
        : t("voice.none", { language })
      : v.localService === false
        ? t("voice.hintOnline")
        : isQuality(v)
          ? t("voice.hintQuality")
          : t("voice.hintStandard");
  }

  function loadVoices() {
    if (!synth) {
      $("voice").innerHTML = `<option>${t("voice.unsupported")}</option>`;
      ["voice", "next-voice"].forEach((id) => ($(id).disabled = true));
      renderSampleLines();
      return;
    }
    voices = synth.getVoices();
    const code = lang();
    const mine = (v) => v.lang.toLowerCase().startsWith(code);
    const byName = (a, b) => a.name.localeCompare(b.name);

    // Keep a previously chosen voice visible even if it's in another language.
    const visible = voices.filter((v) => settings.allLanguages || mine(v) || v.name === voiceName());
    const groups = [
      [t("voice.groupBest"), visible.filter((v) => isQuality(v) && mine(v)).sort(byName)],
      [t("voice.groupStandard"), visible.filter((v) => !isQuality(v) && mine(v)).sort(byName)],
      [t("voice.groupBestOther"), visible.filter((v) => isQuality(v) && !mine(v)).sort(byName)],
      [t("voice.groupOther"), visible.filter((v) => !isQuality(v) && !mine(v)).sort(byName)],
    ].filter(([, list]) => list.length);

    $("voice").innerHTML =
      `<option value="">${t("voice.default")}</option>` +
      groups
        .map(
          ([label, list]) =>
            `<optgroup label="${label}">${list
              .map((v) => `<option value="${esc(v.name)}">${esc(voiceLabel(v))}</option>`)
              .join("")}</optgroup>`
        )
        .join("");
    $("voice").value = voices.some((v) => v.name === voiceName()) ? voiceName() : "";
    renderSampleLines();
    updateVoiceHint();
  }

  const esc = (text) => text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

  function renderSampleLines() {
    $("sample-line").innerHTML = SAMPLE_LINES.map(
      (id, i) => `<option value="${i}">${esc(narrationText(id, lang()))}</option>`
    ).join("");
    $("sample-line").value = String(Math.min(settings.sampleLine || 0, SAMPLE_LINES.length - 1));
  }

  /** Read a line through the device voice, one sentence at a time. */
  function speakWithDevice(text) {
    if (!synth) return;
    synth.cancel();
    (text.match(/[^.!?]+[.!?]*/g) || [text]).forEach((sentence) => speakOne(sentence.trim(), true));
  }

  function auditionVoice() {
    unlockAudio();
    if (synth) synth.cancel();
    const id = SAMPLE_LINES[Number($("sample-line").value) || 0];
    if (settings.voiceSource === "clips") {
      playClip(id).then((result) => result === "failed" && speakWithDevice(narrationText(id, lang())));
    } else {
      stopClip();
      speakWithDevice(narrationText(id, lang()));
    }
  }

  /* ---------- Recorded clips (audio/<lang>/<id>.mp3) ---------- */
  // One shared element: once a tap has started it, mobile browsers let it keep playing.
  const clipPlayer = new Audio();
  clipPlayer.preload = "auto";
  const missingClips = new Set();
  let finishClip = null; // settles the clip that is currently playing
  let clipWaiting = false; // the current clip is still downloading

  /**
   * Play one narration clip in the current language. Resolves "ended" when it
   * finishes, "stopped" if it was cut off, or "failed" if it couldn't play
   * (missing file or blocked by the browser), so the caller can fall back to
   * the device voice. While the game is paused the clip waits to start.
   */
  /* Preloaded clips: url -> object URL of the downloaded file (or null if the
     download failed), plus the downloads still in flight. */
  const clipBlobs = new Map();
  const clipDownloads = new Map();

  function clipUrl(id) {
    return `audio/${lang()}/${id}.mp3`;
  }

  function downloadClip(url) {
    if (clipBlobs.has(url)) return Promise.resolve(clipBlobs.get(url));
    if (!clipDownloads.has(url)) {
      const job = fetch(url)
        .then((res) => {
          if (res.status === 404) missingClips.add(url);
          if (!res.ok) throw new Error(res.status);
          return res.blob();
        })
        .then((blob) => URL.createObjectURL(blob))
        .catch(() => null)
        .then((objectUrl) => {
          clipDownloads.delete(url);
          // Keep failures out of the cache so a later attempt can retry.
          if (objectUrl) clipBlobs.set(url, objectUrl);
          return objectUrl;
        });
      clipDownloads.set(url, job);
    }
    return clipDownloads.get(url);
  }

  /** Every clip this game can play, in roughly the order it will need them. */
  function clipsForGame() {
    const g = state.game;
    const ids = [];
    const rounds = g.mode === "onenight" ? [1] : [1, 2, g.untilWin ? 3 : Math.max(1, g.nights)];
    rounds.forEach((n) =>
      buildRound(n).forEach((seg) => {
        ids.push(seg.open, seg.close);
        if (seg.announce) ids.push("one-minute", "ten-seconds");
      })
    );
    ENDINGS.filter((e) => !e.role || g.counts[e.role]).forEach((e) => ids.push(e.line));
    return [...new Set(ids.filter(Boolean))];
  }

  /** Download the game's clips in the background, a few at a time, earliest first. */
  function preloadClips() {
    if (!state.game || !useClips() || !state.game.narrate) return;
    const queue = clipsForGame().map(clipUrl).filter((url) => !clipBlobs.has(url) && !missingClips.has(url));
    if (!queue.length) return;
    const worker = async () => {
      while (queue.length) await downloadClip(queue.shift());
    };
    // The opening line gets the connection to itself, then four at a time.
    downloadClip(queue.shift()).then(() => {
      for (let i = 0; i < 4; i++) worker();
    });
  }

  // A fraction of a second of silence: played from the "Begin" tap so mobile
  // browsers let the clip player start later clips without another tap.
  const SILENCE = (() => {
    const samples = 800;
    const bytes = new Uint8Array(44 + samples);
    const view = new DataView(bytes.buffer);
    const text = (at, str) => [...str].forEach((c, i) => (bytes[at + i] = c.charCodeAt(0)));
    text(0, "RIFF");
    view.setUint32(4, 36 + samples, true);
    text(8, "WAVEfmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true); // PCM
    view.setUint16(22, 1, true); // mono
    view.setUint32(24, 8000, true);
    view.setUint32(28, 8000, true);
    view.setUint16(32, 1, true);
    view.setUint16(34, 8, true);
    text(36, "data");
    view.setUint32(40, samples, true);
    bytes.fill(128, 44);
    return "data:audio/wav;base64," + btoa(String.fromCharCode(...bytes));
  })();

  function primeClipPlayer() {
    clipPlayer.src = SILENCE;
    clipPlayer.play().catch(() => {});
  }

  function playClip(id) {
    stopClip();
    const url = clipUrl(id);
    if (missingClips.has(url)) return Promise.resolve("failed");
    return new Promise((resolve) => {
      const finish = (result) => {
        if (finishClip !== finish) return;
        finishClip = null;
        clipPlayer.onended = clipPlayer.onerror = null;
        if (result === "failed") missingClips.add(url);
        resolve(result);
      };
      finishClip = finish;
      clipPlayer.onended = () => finish("ended");
      clipPlayer.onerror = () => finish("failed");
      const start = (source) => {
        if (finishClip !== finish) return; // replaced or stopped while downloading
        clipWaiting = false;
        clipPlayer.src = source || url;
        if (!state.paused) resumeClip();
      };
      // Use the preloaded copy; if it is still downloading, wait for just that one.
      if (clipBlobs.has(url)) start(clipBlobs.get(url));
      else {
        clipWaiting = true;
        downloadClip(url).then(start);
      }
    });
  }

  function resumeClip() {
    if (clipWaiting) return; // start() plays it once the download is in
    const current = finishClip;
    clipPlayer.play().catch((err) => {
      // AbortError means a newer clip replaced this one; anything else is a real failure.
      if (err.name !== "AbortError" && finishClip === current && current) current("failed");
    });
  }

  function stopClip() {
    clipWaiting = false;
    clipPlayer.pause();
    if (finishClip) finishClip("stopped");
  }

  let audioCtx = null;
  function unlockAudio() {
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
  }

  function chime() {
    if (!settings.chime || !audioCtx) return;
    const now = audioCtx.currentTime;
    [523.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      const start = now + i * 0.12;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.25, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.6);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(start);
      osc.stop(start + 1.7);
    });
  }

  function estimateMs(text) {
    const words = text.split(/\s+/).filter(Boolean).length;
    return Math.max(1200, (words * 380) / (settings.rate || 1));
  }

  /**
   * Speak one sentence. Resolves true if it was cut off by a pause,
   * false if it finished normally.
   */
  function speakOne(text, force) {
    return new Promise((resolve) => {
      if (!synth || (!settings.narrate && !force)) {
        resolve(false);
        return;
      }
      const u = new SpeechSynthesisUtterance(text);
      const voice = voices.find((v) => v.name === voiceName());
      if (voice) {
        u.voice = voice;
        u.lang = voice.lang;
      } else {
        // No voice picked: let the browser choose one for the language.
        u.lang = LANGUAGES[lang()].speechLang;
      }
      u.rate = settings.rate;
      u.pitch = settings.pitch;
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        clearTimeout(safety);
        resolve(state.paused);
      };
      // Some browsers occasionally never fire `end`; don't let the game hang.
      const safety = setTimeout(finish, estimateMs(text) * 3 + 5000);
      u.onend = finish;
      u.onerror = finish;
      synth.speak(u);
    });
  }

  /* ------------------------------------------------------------------ */
  /* Game engine                                                         */
  /* ------------------------------------------------------------------ */
  const state = {
    game: null, // snapshot of settings for the running game
    night: 1,
    script: [],
    index: 0,
    paused: false,
    token: null,
    holdResolve: null,
  };

  function newToken() {
    cancelCurrent();
    state.token = { cancelled: false };
    return state.token;
  }

  function cancelCurrent() {
    if (state.token) state.token.cancelled = true;
    if (synth) synth.cancel();
    stopClip();
    if (state.holdResolve) {
      state.holdResolve(null);
      state.holdResolve = null;
    }
    $("hold-actions").innerHTML = "";
    hideTimer();
  }

  function tick(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }

  async function waitWhilePaused(token) {
    while (state.paused && !token.cancelled) await tick(150);
  }

  async function wait(ms, token) {
    let left = ms;
    while (left > 0 && !token.cancelled) {
      await tick(100);
      if (!state.paused) left -= 100;
    }
  }

  /** Speak a narration line (by id) and show its text on the stage. */
  async function speak(id, token) {
    const text = L(id);
    const el = $("step-text");
    el.textContent = text;
    if (!state.game.narrate || (!useClips() && !synth)) {
      // Give the host time to read the line aloud themselves.
      await wait(Math.min(estimateMs(text), 4000), token);
      return;
    }
    el.classList.add("speaking");
    if (useClips()) {
      // play() starts before the first await, so a tap on "Begin" counts for it.
      const result = await playClip(id);
      if (result !== "failed" || token.cancelled || !synth) {
        el.classList.remove("speaking");
        return;
      }
    }
    const sentences = text.match(/[^.!?]+[.!?]*/g) || [text];
    for (const sentence of sentences) {
      for (;;) {
        await waitWhilePaused(token);
        if (token.cancelled) break;
        const interrupted = await speakOne(sentence.trim());
        if (token.cancelled || !interrupted) break;
      }
      if (token.cancelled) break;
    }
    el.classList.remove("speaking");
  }

  const RING = 2 * Math.PI * 70;

  function showTimer(remaining, total) {
    const timer = $("timer");
    timer.classList.remove("hidden");
    timer.classList.toggle("urgent", remaining <= 5);
    const progress = $("timer-progress");
    progress.setAttribute("stroke-dasharray", RING.toFixed(2));
    progress.setAttribute("stroke-dashoffset", (RING * (1 - remaining / total)).toFixed(2));
    const secs = Math.ceil(remaining);
    $("timer-value").textContent = secs >= 60 ? `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}` : secs;
  }

  function hideTimer() {
    $("timer").classList.add("hidden");
  }

  async function countdown(seconds, token, warnings) {
    let remaining = seconds;
    const spoken = new Set();
    showTimer(remaining, seconds);
    while (remaining > 0 && !token.cancelled) {
      await tick(250);
      if (state.paused || token.cancelled) continue;
      remaining = Math.max(0, remaining - 0.25);
      showTimer(remaining, seconds);
      if (warnings) {
        if (seconds > 90 && remaining <= 60 && !spoken.has(60)) {
          spoken.add(60);
          announce("one-minute");
        }
        if (seconds >= 30 && remaining <= 10 && !spoken.has(10)) {
          spoken.add(10);
          announce("ten-seconds");
        }
      }
    }
    if (!token.cancelled) chime();
    hideTimer();
  }

  /** Timer warning: plays over the countdown without waiting for it. */
  function announce(id) {
    if (!state.game.narrate) return;
    if (useClips()) playClip(id).then((result) => result === "failed" && speakOne(L(id)));
    else speakOne(L(id));
  }

  function hold(token, text, actions) {
    if (text) $("step-text").textContent = text;
    return new Promise((resolve) => {
      if (token.cancelled) return resolve(null);
      state.holdResolve = resolve;
      const box = $("hold-actions");
      box.innerHTML = "";
      actions.forEach((a, i) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn" + (i > 0 ? " ghost" : "");
        btn.textContent = a.label;
        btn.addEventListener("click", () => {
          box.innerHTML = "";
          state.holdResolve = null;
          resolve(a.value);
        });
        box.appendChild(btn);
      });
    });
  }

  /* ---------- Script builder ---------- */
  function buildRound(n) {
    const g = state.game;
    const mode = g.mode;
    const segs = [];
    const nightLabel = mode === "onenight" ? T("theNight") : T("night", { n });
    const dayLabel = mode === "onenight" ? T("theDay") : T("day", { n });
    const action = g.actionSeconds;
    const gap = g.pauseSeconds;

    if (n === 1) {
      segs.push({
        phase: "night",
        label: nightLabel,
        icon: "🃏",
        title: T("checkRole"),
        open: "welcome",
        timer: 10,
      });
    }

    segs.push({
      phase: "night",
      label: nightLabel,
      icon: "🌙",
      title: T("nightFalls"),
      open: n === 1 ? "night-falls-first" : "night-falls-again",
      after: gap,
    });

    const wakers = ROLES.filter((r) => g.counts[r.id] && r.wake && r.wake[mode])
      .filter((r) => mode === "onenight" || r.wake[mode].nights === "every" || n === 1)
      .sort((a, b) => a.wake[mode].order - b.wake[mode].order);

    wakers.forEach((role) => {
      const script = role.script[mode];
      const count = g.counts[role.id];
      segs.push({
        phase: "night",
        label: nightLabel,
        icon: role.icon,
        title: roleName(role, lang(), count > 1),
        open: script.open,
        timer: action,
        close: script.close,
        after: gap,
      });
      const follow = role.followUp && role.followUp[mode];
      if (follow && (mode === "onenight" || n === 1)) {
        segs.push({
          phase: "night",
          label: nightLabel,
          icon: role.icon,
          title: T(follow.titleKey),
          open: follow.open,
          timer: action,
          close: follow.close,
          after: gap,
        });
      }
    });

    const discussion = Math.round(g.discussionMinutes * 60);

    if (mode === "onenight") {
      segs.push(
        {
          phase: "day",
          label: dayLabel,
          icon: "🌅",
          title: T("wakeUp"),
          open: "wake-up",
          after: 1,
        },
        {
          phase: "day",
          label: dayLabel,
          icon: "🗣️",
          title: T("discussion"),
          open: "onenight-discussion-start",
          timer: discussion,
          announce: true,
          close: "time-up",
        },
        {
          phase: "day",
          label: dayLabel,
          icon: "☝️",
          title: T("vote"),
          open: "onenight-vote",
          hold: {
            text: T("holdOneNightVote"),
            actions: [{ label: T("declareWinner"), value: "end" }],
          },
        }
      );
      return segs;
    }

    const voteSeconds = g.voteSeconds;
    const lastNight = !g.untilWin && n >= g.nights;

    segs.push(
      {
        phase: "day",
        label: dayLabel,
        icon: "🌅",
        title: T("dawn"),
        open: "dawn",
        hold: {
          text: T("holdDawn"),
          actions: [{ label: T("continue"), value: "next" }],
        },
      },
      {
        phase: "day",
        label: dayLabel,
        icon: "🗣️",
        title: T("discussion"),
        open: "discussion-start",
        timer: discussion,
        announce: true,
        close: "discussion-end",
      },
      {
        phase: "day",
        label: dayLabel,
        icon: "⚖️",
        title: T("vote"),
        open: "vote-start",
        timer: voteSeconds,
        announce: true,
        close: "vote-end",
        hold: {
          text: T("holdVote"),
          actions: [{ label: T("continue"), value: "next" }],
        },
      },
      lastNight
        ? {
            phase: "day",
            label: dayLabel,
            icon: "🏁",
            title: T("finalDay"),
            open: "final-night",
            hold: { text: "", actions: [{ label: T("declareWinner"), value: "end" }] },
          }
        : {
            phase: "day",
            label: dayLabel,
            icon: "🌆",
            title: T("dusk"),
            hold: {
              text: T("holdDusk"),
              actions: [
                { label: T("beginNight", { n: n + 1 }), value: "nextNight" },
                { label: T("teamWon"), value: "end" },
              ],
            },
          }
    );
    return segs;
  }

  /* ---------- Rendering ---------- */
  function renderStage(seg) {
    $("stage").className = `panel stage ${seg.phase}`;
    $("phase-label").textContent = seg.label;
    $("step-icon").textContent = seg.icon;
    $("step-title").textContent = seg.title;
    $("step-text").textContent = "";
    $("hold-actions").innerHTML = "";
    $("back-btn").disabled = state.index === 0;
    $("skip-btn").disabled = state.index >= state.script.length - 1;
  }

  function renderScriptList() {
    const g = state.game;
    $("script-heading").textContent = g.mode === "onenight" ? T("theScript") : T("round", { n: state.night });
    $("script-list").innerHTML = state.script
      .map((s, i) => {
        const cls = i < state.index ? "done" : i === state.index ? "current" : "";
        return `<li class="${cls}" data-index="${i}" style="cursor:pointer"><span class="li-icon">${s.icon}</span>${s.title}</li>`;
      })
      .join("");
    const current = $("script-list").querySelector(".current");
    if (current) current.scrollIntoView({ block: "nearest" });
  }

  function renderGameRoles() {
    const g = state.game;
    $("game-roles").innerHTML = ROLES.filter((r) => g.counts[r.id] && r.modes.includes(g.mode))
      .map((r) => `<li><span>${r.icon} ${roleName(r, lang(), false)}</span><strong>× ${g.counts[r.id]}</strong></li>`)
      .join("");
  }

  // Static labels on the game screen follow the game's language.
  function renderGameLabels() {
    $("back-btn").textContent = T("back");
    $("skip-btn").textContent = T("skip");
    $("replay-btn").textContent = T("repeat");
    $("end-btn").textContent = T("endGame");
    $("notes-heading").textContent = T("moderatorNotes");
    $("notes").placeholder = T("notesPlaceholder");
    $("inplay-heading").textContent = T("inPlay");
    document.documentElement.lang = lang();
  }

  function setPaused(p) {
    state.paused = p;
    $("pause-btn").textContent = p ? T("resume") : T("pause");
    if (p && synth) synth.cancel();
    if (finishClip) {
      if (p) clipPlayer.pause();
      else resumeClip();
    }
    $("phase-label").dataset.paused = p ? "1" : "";
    if (p) $("phase-label").textContent = T("paused");
    else if (state.script[state.index]) $("phase-label").textContent = state.script[state.index].label;
  }

  /* ---------- Running segments ---------- */
  async function runSegment(index) {
    if (index < 0 || index >= state.script.length) return;
    const token = newToken();
    if (state.paused) setPaused(false);
    state.index = index;
    const seg = state.script[index];
    renderStage(seg);
    renderScriptList();

    if (seg.open) await speak(seg.open, token);
    if (token.cancelled) return;

    if (seg.timer !== undefined) {
      if (seg.timer > 0) {
        await countdown(seg.timer, token, seg.announce);
      } else {
        await hold(token, null, [{ label: T("continue"), value: "next" }]);
      }
      if (token.cancelled) return;
    }

    if (seg.close) await speak(seg.close, token);
    if (token.cancelled) return;

    let result = "next";
    if (seg.hold) {
      result = await hold(token, seg.hold.text || null, seg.hold.actions);
      if (token.cancelled || result === null) return;
    }

    if (seg.after) await wait(seg.after * 1000, token);
    if (token.cancelled) return;

    if (result === "nextNight") startRound(state.night + 1);
    else if (result === "end") showEnd();
    else runSegment(index + 1);
  }

  function startRound(n) {
    state.night = n;
    state.script = buildRound(n);
    runSegment(0);
  }

  function showGameView(show) {
    $("setup-view").classList.toggle("hidden", show);
    $("game-view").classList.toggle("hidden", !show);
    window.scrollTo({ top: 0 });
  }

  function startGame() {
    if (validate().errors.length) return;
    unlockAudio();
    // Prime speech synthesis inside the click so mobile browsers allow it.
    if (synth && settings.narrate && settings.voiceSource === "tts") {
      synth.cancel();
      synth.speak(new SpeechSynthesisUtterance(""));
    }
    state.game = {
      ...structuredClone(settings),
      language: getSiteLang(),
      counts: { ...counts() },
    };
    state.paused = false;
    $("pause-btn").textContent = T("pause");
    document.querySelector(".controls").classList.remove("hidden");
    $("notes").value = sessionStorage.getItem(NOTES_KEY) || "";
    if (state.game.narrate && state.game.voiceSource === "clips") {
      primeClipPlayer();
      preloadClips();
    }
    renderGameRoles();
    renderGameLabels();
    showGameView(true);
    requestWakeLock();
    startRound(1);
  }

  const ENDINGS = [
    { value: "village", labelKey: "villageWins", line: "win-village", icon: "🧑‍🌾" },
    { value: "werewolf", labelKey: "werewolvesWin", line: "win-werewolves", icon: "🐺" },
    { value: "tanner", labelKey: "tannerWins", line: "win-tanner", icon: "🪢", role: "tanner" },
    { value: "lovers", labelKey: "loversWin", line: "win-lovers", icon: "💘", role: "cupid" },
  ];

  async function showEnd() {
    const token = newToken();
    setPaused(false);
    const g = state.game;
    $("stage").className = "panel stage day";
    $("phase-label").textContent = T("gameOver");
    $("step-icon").textContent = "🏆";
    $("step-title").textContent = T("whoWon");
    $("step-text").textContent = T("revealPrompt");
    document.querySelector(".controls").classList.add("hidden");
    $("script-heading").textContent = T("gameOver");
    $("script-list").innerHTML = "";

    const options = ENDINGS.filter((e) => !e.role || g.counts[e.role]);
    const choice = await hold(token, null, options.map((e) => ({ label: `${e.icon} ${T(e.labelKey)}`, value: e.value })));
    if (!choice) return;
    const ending = ENDINGS.find((e) => e.value === choice);
    $("step-icon").textContent = ending.icon;
    $("step-title").textContent = T(ending.labelKey);
    chime();
    await speak(ending.line, token);
    if (token.cancelled) return;

    const next = await hold(token, L(ending.line), [
      { label: T("playAgain"), value: "again" },
      { label: T("backToSetup"), value: "setup" },
    ]);
    if (next === "again") {
      document.querySelector(".controls").classList.remove("hidden");
      startRound(1);
    } else if (next === "setup") {
      exitGame();
    }
  }

  function exitGame() {
    cancelCurrent();
    state.game = null;
    document.documentElement.lang = SITE_LANGS[getSiteLang()].htmlLang;
    releaseWakeLock();
    showGameView(false);
    renderSetup();
  }

  /* ---------- Screen wake lock ---------- */
  let wakeLock = null;
  async function requestWakeLock() {
    try {
      if ("wakeLock" in navigator) wakeLock = await navigator.wakeLock.request("screen");
    } catch (e) {
      wakeLock = null;
    }
  }
  function releaseWakeLock() {
    if (wakeLock) wakeLock.release().catch(() => {});
    wakeLock = null;
  }
  document.addEventListener("visibilitychange", () => {
    if (state.game && document.visibilityState === "visible") requestWakeLock();
  });

  /* ---------- Game controls ---------- */
  function bindGame() {
    $("pause-btn").addEventListener("click", () => setPaused(!state.paused));
    $("skip-btn").addEventListener("click", () => runSegment(state.index + 1));
    $("back-btn").addEventListener("click", () => runSegment(state.index - 1));
    $("replay-btn").addEventListener("click", () => runSegment(state.index));
    $("script-list").addEventListener("click", (e) => {
      const li = e.target.closest("li[data-index]");
      if (li) runSegment(Number(li.dataset.index));
    });
    $("end-btn").addEventListener("click", () => {
      if (confirm(T("endConfirm"))) showEnd();
    });
    $("notes").addEventListener("input", (e) => sessionStorage.setItem(NOTES_KEY, e.target.value));

    document.addEventListener("keydown", (e) => {
      if (!state.game || e.target.matches("input, textarea, select")) return;
      if (document.querySelector(".controls").classList.contains("hidden")) return;
      if (e.code === "Space") {
        e.preventDefault();
        setPaused(!state.paused);
      } else if (e.key === "ArrowRight") {
        runSegment(state.index + 1);
      } else if (e.key === "ArrowLeft") {
        runSegment(state.index - 1);
      }
    });

    window.addEventListener("beforeunload", (e) => {
      if (state.game) {
        e.preventDefault();
        e.returnValue = "";
      }
    });
  }

  /* ---------- Language switch (nav bar) ---------- */
  document.addEventListener("sitelangchange", () => {
    stopClip();
    if (synth) synth.cancel();
    if (!state.game) {
      renderSetup();
      loadVoices();
      return;
    }
    // Mid-game: relabel everything now; the narrator switches from the next line.
    state.game.language = getSiteLang();
    if (state.script.length) {
      const fresh = buildRound(state.night);
      if (fresh.length === state.script.length) state.script = fresh;
    }
    preloadClips(); // the other language's clips
    renderGameLabels();
    renderGameRoles();
    const seg = state.script[state.index];
    const onEndScreen = document.querySelector(".controls").classList.contains("hidden");
    if (seg && !onEndScreen) {
      renderScriptList();
      $("step-title").textContent = seg.title;
      $("pause-btn").textContent = state.paused ? T("resume") : T("pause");
      $("phase-label").textContent = state.paused ? T("paused") : seg.label;
    }
  });

  /* ------------------------------------------------------------------ */
  loadVoices();
  if (synth) synth.addEventListener("voiceschanged", loadVoices);
  bindSetup();
  bindGame();
  renderSetup();
})();
