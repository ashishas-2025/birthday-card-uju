/* ==========================================================================
   Birthday Keepsake Zine — Shared App Logic & Interactive Keepsakes
   ========================================================================== */

(() => {
  "use strict";

  const CHAPTERS = [
    {
      file: "index.html",
      num: "For You",
      title: "Happy Birthday, My Everything",
      thumb: "assets/photos/photo-cover.jpg",
    },
    {
      file: "stand-by-me.html",
      num: "My Anchor",
      title: "The One Who Stands With Me",
      thumb: "assets/photos/photo-stand-by-me.jpg",
    },
    {
      file: "good-listener.html",
      num: "Safe Space",
      title: "My Quiet Harbor & Listener",
      thumb: "assets/photos/photo-listener.jpg",
    },
    {
      file: "imperfect-us.html",
      num: "Real Love",
      title: "Imperfections & Choosing Us",
      thumb: "assets/photos/photo-imperfect-us.jpg",
    },
    {
      file: "our-goals.html",
      num: "Our Dreams",
      title: "Achieving Every Goal Together",
      thumb: "assets/photos/photo-our-goals.jpg",
    },
    {
      file: "forever-and-marry.html",
      num: "Always & Forever",
      title: "My Everything & Our Forever",
      thumb: "assets/photos/photo-forever.jpg",
    },
    {
      file: "birthday-wish.html",
      num: "Birthday Wish",
      title: "Make a Birthday Wish",
      thumb: "assets/photos/photo-cover.jpg",
    },
  ];

  const currentFile =
    window.location.pathname.split("/").pop() || "index.html";
  const currentIndex = Math.max(
    0,
    CHAPTERS.findIndex((c) => c.file === currentFile)
  );

  /* ------------------------------------------------------------------------
     1. Confetti / Golden Shimmer Canvas
     ------------------------------------------------------------------------ */
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  let particles = [];
  let animFrame = null;

  function ensureCanvas() {
    let canvas = document.querySelector(".fx-canvas");
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.className = "fx-canvas";
      canvas.setAttribute("aria-hidden", "true");
      document.body.appendChild(canvas);
    }
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(320, rect.width) * dpr;
    canvas.height = Math.max(480, rect.height) * dpr;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { canvas, ctx, width: rect.width || 420, height: rect.height || 760 };
  }

  function launchConfetti(count = 55) {
    if (prefersReducedMotion) return;
    const { ctx, width, height } = ensureCanvas();
    const palette = ["#b85d53", "#c59b5f", "#e8b4a8", "#6f7f62", "#f6d79c", "#ffffff"];

    for (let i = 0; i < count; i++) {
      const angle = (Math.random() * Math.PI) / 1.4 - Math.PI / 2.8 - Math.PI / 2;
      const speed = 4 + Math.random() * 6.5;
      particles.push({
        x: width * (0.25 + Math.random() * 0.5),
        y: height * 0.48,
        vx: Math.cos(angle) * speed * (Math.random() > 0.5 ? 1 : -1) * 0.9,
        vy: -Math.abs(Math.sin(angle) * speed) - 2,
        size: 4 + Math.random() * 5,
        color: palette[Math.floor(Math.random() * palette.length)],
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.22,
        alpha: 1,
        shape: Math.random() > 0.35 ? "rect" : "circle",
      });
    }

    if (animFrame) return;

    function tick() {
      ctx.clearRect(0, 0, width, height);
      particles = particles.filter((p) => p.alpha > 0.03 && p.y < height + 30);

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.19;
        p.vx *= 0.99;
        p.rot += p.vRot;
        p.alpha -= 0.009;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.shape === "rect") {
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.42, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (particles.length > 0) {
        animFrame = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, width, height);
        animFrame = null;
      }
    }

    animFrame = requestAnimationFrame(tick);
  }

  /* ------------------------------------------------------------------------
     2. Background Song (assets/music/song.mp3)
     ------------------------------------------------------------------------ */
  const CUSTOM_SONG_PATH = "assets/music/song.mp3";

  let customAudio = null;
  let isPlaying = false;

  function ensureSongAudio() {
    if (customAudio) return customAudio;
    customAudio = new Audio(CUSTOM_SONG_PATH);
    customAudio.preload = "auto";
    customAudio.loop = true;
    customAudio.volume = 0.6;

    const savedTime = parseFloat(sessionStorage.getItem("keepsakeSongTime") || "0");
    if (Number.isFinite(savedTime) && savedTime > 0) {
      const seekToSaved = () => {
        if (Number.isFinite(customAudio.duration) && savedTime < customAudio.duration) {
          try {
            customAudio.currentTime = savedTime;
          } catch {}
        }
      };
      customAudio.addEventListener("loadedmetadata", seekToSaved, { once: true });
      customAudio.addEventListener("canplay", seekToSaved, { once: true });
    }

    const saveTime = () => {
      if (customAudio && !customAudio.paused) {
        sessionStorage.setItem("keepsakeSongTime", String(customAudio.currentTime));
      }
    };
    window.addEventListener("pagehide", saveTime);
    document.addEventListener("visibilitychange", saveTime);
    customAudio.addEventListener("timeupdate", saveTime);
    customAudio.addEventListener("playing", () => {
      isPlaying = true;
      setPlayingUI(document.getElementById("melodyToggle"), true);
    });
    customAudio.addEventListener("pause", () => {
      isPlaying = false;
      setPlayingUI(document.getElementById("melodyToggle"), false);
    });

    return customAudio;
  }

  function setPlayingUI(btn, playing) {
    if (!btn) return;
    btn.classList.toggle("is-playing", playing);
    btn.setAttribute("aria-pressed", String(playing));
    const label = btn.querySelector("[data-melody-label]");
    if (label) label.textContent = playing ? "Playing" : "Play Song";
  }

  function startSong(btn) {
    const audio = ensureSongAudio();
    sessionStorage.setItem("keepsakeMelody", "on");
    return audio
      .play()
      .then(() => {
        isPlaying = true;
        setPlayingUI(btn, true);
        return true;
      })
      .catch(() => {
        isPlaying = false;
        setPlayingUI(btn, false);
        return false;
      });
  }

  function stopSong(btn) {
    sessionStorage.setItem("keepsakeMelody", "off");
    isPlaying = false;
    if (customAudio) {
      customAudio.pause();
      sessionStorage.setItem("keepsakeSongTime", String(customAudio.currentTime));
    }
    setPlayingUI(btn, false);
  }

  function initMelodyToggle() {
    const btn = document.getElementById("melodyToggle");
    if (!btn) return;

    setPlayingUI(btn, false);
    ensureSongAudio();

    btn.addEventListener("click", () => {
      if (isPlaying) {
        stopSong(btn);
      } else {
        startSong(btn);
      }
    });

    // Automatically play on page open unless user explicitly paused it
    if (sessionStorage.getItem("keepsakeMelody") !== "off") {
      startSong(btn).then((started) => {
        if (started) return;
        // Browser blocked unmuted autoplay before first interaction:
        // start song immediately on the very first tap/click/key anywhere
        const unlockOnFirstInteraction = (e) => {
          if (e.target && e.target.closest("#melodyToggle")) return;
          if (sessionStorage.getItem("keepsakeMelody") === "off") return;
          startSong(btn).then((ok) => {
            if (ok) removeUnlockers();
          });
        };
        const removeUnlockers = () => {
          document.removeEventListener("pointerdown", unlockOnFirstInteraction);
          document.removeEventListener("touchstart", unlockOnFirstInteraction);
          document.removeEventListener("keydown", unlockOnFirstInteraction);
        };
        document.addEventListener("pointerdown", unlockOnFirstInteraction, { passive: true });
        document.addEventListener("touchstart", unlockOnFirstInteraction, { passive: true });
        document.addEventListener("keydown", unlockOnFirstInteraction);
      });
    }
  }

  function initKeyboardButtons() {
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const target = e.target;
      if (target && target.matches('[role="button"][tabindex="0"]')) {
        e.preventDefault();
        target.click();
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Chapter Index Dialog & Progress Indicators
     ------------------------------------------------------------------------ */
  function initChapterDialog() {
    const openBtn = document.getElementById("openChaptersBtn");
    const dialog = document.getElementById("chaptersDialog");
    if (!openBtn || !dialog) return;

    const listEl = dialog.querySelector("#chapterList");
    if (listEl) {
      listEl.innerHTML = CHAPTERS.map(
        (ch, idx) => `
        <a class="chapter-link ${idx === currentIndex ? "is-active" : ""}" href="${ch.file}">
          <img src="${ch.thumb}" alt="${ch.title}" loading="lazy" />
          <div class="chapter-link-meta">
            <span class="chapter-link-num">${ch.num}</span>
            <span class="chapter-link-name">${ch.title}</span>
          </div>
        </a>`
      ).join("");
    }

    openBtn.addEventListener("click", () => dialog.showModal());

    const closeBtn = dialog.querySelector("[data-close-dialog]");
    if (closeBtn) {
      closeBtn.addEventListener("click", () => dialog.close());
    }

    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) dialog.close();
    });
  }

  function initNavDotsAndProgress() {
    const progressEl = document.getElementById("progressFill");
    if (progressEl) {
      const pct = ((currentIndex + 1) / CHAPTERS.length) * 100;
      progressEl.style.width = `${pct}%`;
    }

    const dotsWrap = document.getElementById("navDots");
    if (dotsWrap) {
      dotsWrap.innerHTML = CHAPTERS.map(
        (ch, idx) =>
          `<span class="nav-dot ${idx === currentIndex ? "is-current" : ""}" title="${ch.title}"></span>`
      ).join("");
    }
  }

  /* ------------------------------------------------------------------------
     4. Mobile Swipe Between Pages
     ------------------------------------------------------------------------ */
  function initSwipeNav() {
    let startX = 0;
    let startY = 0;
    let tracking = false;

    document.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length !== 1) return;
        const target = e.target;
        if (target.closest("button, a, dialog, .interactive-box, .flip-scene")) {
          tracking = false;
          return;
        }
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        tracking = true;
      },
      { passive: true }
    );

    document.addEventListener(
      "touchend",
      (e) => {
        if (!tracking || e.changedTouches.length !== 1) return;
        tracking = false;
        const dx = e.changedTouches[0].clientX - startX;
        const dy = e.changedTouches[0].clientY - startY;
        if (Math.abs(dx) < 75 || Math.abs(dy) > Math.abs(dx) * 0.65) return;

        if (dx < 0 && currentIndex < CHAPTERS.length - 1) {
          window.location.href = CHAPTERS[currentIndex + 1].file;
        } else if (dx > 0 && currentIndex > 0) {
          window.location.href = CHAPTERS[currentIndex - 1].file;
        }
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------------
     5. Page-Specific Interactive Modules
     ------------------------------------------------------------------------ */

  // Page 1: Cover Wax Seal Envelope
  function initCoverSeal() {
    const sealBtn = document.getElementById("waxSealBtn");
    const sealStage = document.getElementById("sealStage");
    const revealBox = document.getElementById("envelopeReveal");
    if (!sealBtn || !revealBox) return;

    const openEnvelope = () => {
      if (sealStage) sealStage.style.display = "none";
      revealBox.classList.add("is-open");
      launchConfetti(60);
    };

    sealBtn.addEventListener("click", openEnvelope);
  }

  // Page 2: Stand By Me — Tap-through Reasons Deck
  function initReasonDeck() {
    const deckBox = document.getElementById("reasonDeck");
    if (!deckBox) return;

    const reasons = [
      "Because even when the whole day feels heavy, one hug from you makes my shoulders drop and my heart breathe again.",
      "Because you don't just stand beside me when I'm smiling — you stand right there in my quietest, hardest storms too.",
      "Because whenever I doubt myself, your belief in me is louder than every fear inside my head.",
      "Because having you in my corner means I never have to face life alone anymore. You are my rock."
    ];

    let idx = 0;
    const countEl = deckBox.querySelector("#reasonCount");
    const textEl = deckBox.querySelector("#reasonText");
    const nextBtn = deckBox.querySelector("#reasonNextBtn");

    const render = () => {
      if (countEl) countEl.textContent = `Note ${idx + 1} of ${reasons.length}`;
      if (textEl) textEl.textContent = reasons[idx];
    };

    render();

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        idx = (idx + 1) % reasons.length;
        render();
        if (idx === reasons.length - 1) launchConfetti(22);
      });
    }
  }

  // Page 3: Good Listener — Interactive Whisper Notes
  function initListenerWhispers() {
    const chips = document.querySelectorAll("[data-whisper]");
    const output = document.getElementById("whisperOutput");
    if (!chips.length || !output) return;

    const messages = {
      midnight:
        "Thank you for never getting tired of my late-night overthinking — you listen softly until my mind finally feels safe enough to sleep.",
      stories:
        "I love how you listen to every tiny, random detail of my day like it actually matters — because to you, anything about me matters.",
      silence:
        "Even when I don't know how to put my feelings into words, you hear what my silence is trying to say. That kind of patience is rare.",
      worries:
        "With you, I never have to shrink my feelings or pretend I'm okay. You hold space for all of me, gently and without judgment."
    };

    chips.forEach((chip) => {
      chip.addEventListener("click", () => {
        chips.forEach((c) => c.classList.remove("is-active"));
        chip.classList.add("is-active");
        const key = chip.getAttribute("data-whisper");
        output.textContent = messages[key] || "";
      });
    });
  }

  // Page 4: Imperfect Us — 3D Flip Card
  function initImperfectFlip() {
    const scene = document.getElementById("flipScene");
    const card = document.getElementById("flipCard");
    const toggleBtn = document.getElementById("flipToggleBtn");
    if (!scene || !card) return;

    const flip = () => {
      const flipped = card.classList.toggle("is-flipped");
      if (toggleBtn) {
        toggleBtn.textContent = flipped ? "Flip back" : "Tap to see what matters";
      }
      if (flipped) launchConfetti(24);
    };

    scene.addEventListener("click", flip);
    if (toggleBtn) {
      toggleBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        flip();
      });
    }
  }

  // Page 5: Our Goals — Persistent Checkable Keepsake List
  function initGoalsChecklist() {
    const list = document.getElementById("goalsList");
    if (!list) return;

    const storageKey = "keepsakeGoalsChecked";
    let saved = {};
    try {
      saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
    } catch {
      saved = {};
    }

    const items = list.querySelectorAll("[data-goal-id]");
    const progressLabel = document.getElementById("goalsProgress");

    const updateCount = () => {
      const done = list.querySelectorAll(".goal-item.is-checked").length;
      if (progressLabel) {
        progressLabel.textContent = `${done} of ${items.length} dreams sealed`;
      }
    };

    items.forEach((item) => {
      const id = item.getAttribute("data-goal-id");
      if (saved[id]) item.classList.add("is-checked");

      item.addEventListener("click", () => {
        const nowChecked = item.classList.toggle("is-checked");
        saved[id] = nowChecked;
        try {
          localStorage.setItem(storageKey, JSON.stringify(saved));
        } catch {}
        updateCount();
        if (nowChecked) {
          const allDone = list.querySelectorAll(".goal-item.is-checked").length === items.length;
          launchConfetti(allDone ? 55 : 14);
        }
      });
    });

    updateCount();
  }

  // Page 6: Forever & Marry — Hold or Tap to Seal Promise Ring
  function initForeverPromise() {
    const btn = document.getElementById("promiseBtn");
    const ringFg = document.getElementById("promiseRingFg");
    const vowBox = document.getElementById("promiseVow");
    const statusText = document.getElementById("promiseStatus");
    if (!btn || !ringFg || !vowBox) return;

    const circumference = 276.46;
    let progress = 0;
    let holdTimer = null;
    let unlocked = false;

    const unlock = () => {
      if (unlocked) return;
      unlocked = true;
      ringFg.style.strokeDashoffset = "0";
      vowBox.classList.add("is-unlocked");
      if (statusText) statusText.textContent = "Promise Sealed Forever ♡";
      launchConfetti(70);
    };

    const startHold = () => {
      if (unlocked) return;
      if (holdTimer) clearInterval(holdTimer);
      holdTimer = setInterval(() => {
        progress = Math.min(100, progress + 8);
        ringFg.style.strokeDashoffset = String(
          circumference - (progress / 100) * circumference
        );
        if (progress >= 100) {
          clearInterval(holdTimer);
          unlock();
        }
      }, 35);
    };

    const cancelHold = () => {
      if (unlocked) return;
      if (holdTimer) clearInterval(holdTimer);
      // Also allow quick tap accessibility: if user tapped once, nudge smoothly or unlock on click
      if (progress > 0 && progress < 100) {
        progress = 0;
        ringFg.style.strokeDashoffset = String(circumference);
      }
    };

    btn.addEventListener("pointerdown", startHold);
    btn.addEventListener("pointerup", cancelHold);
    btn.addEventListener("pointerleave", cancelHold);
    btn.addEventListener("click", () => {
      // Friendly single-tap / keyboard fallback so it never frustrates anyone
      if (!unlocked) unlock();
    });
  }

  // Page 7: Birthday Wish Finale — Blow Out Candle + Photo Lightbox
  function initFinale() {
    const cakeBtn = document.getElementById("cakeBtn");
    const flame = document.getElementById("candleFlame");
    const smoke = document.getElementById("smokePuff");
    const wishResult = document.getElementById("wishResult");

    if (cakeBtn && flame) {
      let blownOut = false;
      cakeBtn.addEventListener("click", () => {
        blownOut = !blownOut;
        flame.classList.toggle("is-out", blownOut);
        if (smoke) smoke.classList.toggle("is-rising", blownOut);
        if (blownOut) {
          launchConfetti(85);
          if (wishResult) {
            wishResult.textContent =
              "Wish sent to the stars ✨ Happy Birthday, my everything! (Tap cake to relight anytime)";
          }
        } else if (wishResult) {
          wishResult.textContent = "Close your eyes, make a wish, and tap the candle to blow it out ♡";
        }
      });
    }

    // Photo Lightbox
    const lightbox = document.getElementById("photoLightbox");
    const lbImg = document.getElementById("lightboxImg");
    const lbQuote = document.getElementById("lightboxQuote");
    const triggers = document.querySelectorAll("[data-lightbox]");
    if (!lightbox || !lbImg || !triggers.length) return;

    triggers.forEach((btn) => {
      btn.addEventListener("click", () => {
        lbImg.src = btn.getAttribute("data-src") || "";
        lbImg.alt = btn.getAttribute("data-caption") || "Our memory";
        if (lbQuote) lbQuote.textContent = btn.getAttribute("data-quote") || "";
        lightbox.showModal();
      });
    });

    const closeBtn = lightbox.querySelector("[data-close-dialog]");
    if (closeBtn) closeBtn.addEventListener("click", () => lightbox.close());
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) lightbox.close();
    });
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    initMelodyToggle();
    initKeyboardButtons();
    initChapterDialog();
    initNavDotsAndProgress();
    initSwipeNav();

    initCoverSeal();
    initReasonDeck();
    initListenerWhispers();
    initImperfectFlip();
    initGoalsChecklist();
    initForeverPromise();
    initFinale();
  });
})();
