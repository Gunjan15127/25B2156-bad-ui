/* =========================================================
   BrightnessMAX 9000 — logic layer.
   It DOES adjust "brightness" (the #screen-overlay opacity,
   plus the sun size/spin and the readout). It just makes
   sure that doing so is as unpleasant as possible.
   ========================================================= */

(function () {
  "use strict";

  // ---------- State ----------
  let brightness = 50;       // the real, authoritative value (0-100)
  let dragging = false;
  let dodgeCount = 0;
  const MAX_DODGES = 4;
  let adjustCount = 0;
  const CAPTCHA_EVERY = 3;
  let flickerTimer = null;
  let audioCtx = null;
  let oscillator = null;
  let gainNode = null;

  // ---------- Elements ----------
  const termsModal = document.getElementById("terms-modal");
  const agreeCheckbox = document.getElementById("agree-checkbox");
  const checkboxLabel = document.getElementById("checkbox-label");
  const acceptBtn = document.getElementById("accept-btn");

  const screenOverlay = document.getElementById("screen-overlay");
  const marqueeText = document.getElementById("marquee-text");

  const fakeAd = document.getElementById("fake-ad");
  const adClose = document.getElementById("ad-close");

  const sun = document.getElementById("sun");
  const readout = document.getElementById("readout");
  const track = document.getElementById("track");
  const fill = document.getElementById("fill");
  const handle = document.getElementById("handle");
  const hintText = document.getElementById("hint-text");
  const app = document.querySelector(".app");

  const captchaModal = document.getElementById("captcha-modal");
  const captchaCheckbox = document.getElementById("captcha-checkbox");
  const captchaConfirm = document.getElementById("captcha-confirm");

  const confettiLayer = document.getElementById("confetti-layer");

  // ---------- Marquee messages ----------
  const marqueeMessages = [
    "Loading passive-aggressive commentary engine...",
    "Did you really need to change that?",
    "Most users don't even need this much light.",
    "Your eyes will adjust. Probably.",
    "Warning: do not adjust brightness too quickly.",
    "This message is scrolling slightly too fast on purpose.",
    "We sold your brightness preferences to three ad networks.",
    "Please remain calm.",
    "42% of users rage-quit at this exact step.",
  ];
  let marqueeIndex = 0;
  function nextMarqueeMessage() {
    marqueeIndex = (marqueeIndex + 1) % marqueeMessages.length;
    marqueeText.textContent = marqueeMessages[marqueeIndex];
  }
  setInterval(nextMarqueeMessage, 4000);

  // ---------- Terms modal (deliberately broken checkbox) ----------
  let agreeClicks = 0;
  agreeCheckbox.addEventListener("click", function (e) {
    agreeClicks++;
    if (agreeClicks < 3) {
      e.preventDefault();
      agreeCheckbox.checked = false;
      checkboxLabel.textContent =
        "Nice try (" + agreeClicks + "/3). That click didn't count. Try again.";
    } else {
      agreeCheckbox.checked = true;
      checkboxLabel.textContent = "Fine. You agree. (3/3) ✅";
      acceptBtn.disabled = false;
    }
  });

  acceptBtn.addEventListener("click", function () {
    acceptBtn.disabled = true;
    acceptBtn.textContent = "Verifying your agreement...";
    setTimeout(function () {
      acceptBtn.textContent = "Still verifying...";
    }, 700);
    setTimeout(function () {
      termsModal.classList.add("hidden");
      flashScreen();
    }, 1800);
  });

  // ---------- Fake unskippable ad ----------
  let adCountdown = 5;
  adClose.textContent = "✕ wait (" + adCountdown + ")";
  const adTimer = setInterval(function () {
    adCountdown--;
    if (adCountdown <= 0) {
      clearInterval(adTimer);
      adClose.textContent = "✕ Close";
      adClose.disabled = false;
    } else {
      adClose.textContent = "✕ wait (" + adCountdown + ")";
    }
  }, 1000);
  adClose.addEventListener("click", function () {
    if (!adClose.disabled) {
      fakeAd.style.display = "none";
    }
  });

  // ---------- Helpers ----------
  function flashScreen() {
    app.classList.add("shake");
    setTimeout(function () { app.classList.remove("shake"); }, 400);
  }

  function spawnConfetti(count) {
    const emoji = ["🎉", "✨", "☀️", "💡", "🌈", "🔆"];
    for (let i = 0; i < count; i++) {
      const piece = document.createElement("span");
      piece.className = "confetti-piece";
      piece.textContent = emoji[Math.floor(Math.random() * emoji.length)];
      piece.style.left = Math.random() * 100 + "vw";
      const duration = 1.2 + Math.random() * 1.3;
      piece.style.animationDuration = duration + "s";
      confettiLayer.appendChild(piece);
      setTimeout(function () {
        piece.remove();
      }, duration * 1000 + 100);
    }
  }

  function ensureAudio() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      oscillator = audioCtx.createOscillator();
      gainNode = audioCtx.createGain();
      oscillator.type = "sawtooth";
      gainNode.gain.value = 0;
      oscillator.connect(gainNode).connect(audioCtx.destination);
      oscillator.start();
    }
  }

  function setSiren(on, value) {
    if (!audioCtx) return;
    const freq = 120 + (value / 100) * 700; // higher value = higher pitch
    oscillator.frequency.setTargetAtTime(freq, audioCtx.currentTime, 0.02);
    gainNode.gain.setTargetAtTime(on ? 0.05 : 0, audioCtx.currentTime, 0.05);
  }

  // ---------- Core: applying brightness (the part that actually works) ----------
  function applyVisuals(value, opts) {
    opts = opts || {};
    // Overlay: laggy + slightly inaccurate "real" brightness effect
    const overlayOpacity = 0.92 - (value / 100) * 0.85;
    screenOverlay.style.opacity = overlayOpacity.toFixed(2);

    // Sun grows and spins faster as brightness increases
    const scale = 0.7 + (value / 100) * 0.9;
    const spinDuration = Math.max(0.15, 6 - (value / 100) * 5.8);
    sun.style.setProperty("--sun-scale", scale.toFixed(2));
    sun.style.setProperty("--spin-duration", spinDuration.toFixed(2) + "s");

    // Track fill + handle position
    fill.style.width = value + "%";
    handle.style.left = value + "%";

    if (!opts.silentReadout) {
      lyingReadout(value);
    }
  }

  function lyingReadout(finalValue) {
    clearInterval(flickerTimer);
    let ticks = 0;
    flickerTimer = setInterval(function () {
      ticks++;
      if (ticks < 6) {
        const fakeValue = Math.max(
          0,
          Math.min(100, finalValue + Math.floor(Math.random() * 21) - 10)
        );
        readout.textContent = "~ " + fakeValue + "% ~";
      } else {
        clearInterval(flickerTimer);
        readout.textContent = finalValue + "% (probably)";
      }
    }, 80);
  }

  function setBrightness(value, opts) {
    brightness = Math.max(0, Math.min(100, Math.round(value)));
    applyVisuals(brightness, opts);
  }

  // ---------- Evasive handle (dodges you before it lets you grab it) ----------
  handle.addEventListener("pointerenter", function () {
    if (dragging) return;
    if (dodgeCount < MAX_DODGES) {
      dodgeCount++;
      const trackRect = track.getBoundingClientRect();
      const handleHalf = handle.offsetWidth / 2;
      const minPct = (handleHalf / trackRect.width) * 100;
      const maxPct = 100 - minPct;
      const randomPct = minPct + Math.random() * (maxPct - minPct);
      handle.style.left = randomPct + "%";
      hintText.textContent =
        "Nice try! 🏃 (" + dodgeCount + "/" + MAX_DODGES + " escapes used)";
      if (dodgeCount === MAX_DODGES) {
        setTimeout(function () {
          hintText.textContent = "Fine. You may grab it now. I'm tired.";
          handle.style.left = brightness + "%";
        }, 500);
      }
    }
  });

  // ---------- Dragging (the part that has to actually work) ----------
  function pointerToValue(clientX) {
    const rect = track.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    return Math.max(0, Math.min(100, pct));
  }

  handle.addEventListener("pointerdown", function (e) {
    dragging = true;
    handle.setPointerCapture(e.pointerId);
    handle.style.transition = "none";
    fill.style.transition = "none";
    ensureAudio();
    setSiren(true, brightness);
    hintText.textContent = "Don't let go, don't let go, don't let go...";
  });

  handle.addEventListener("pointermove", function (e) {
    if (!dragging) return;
    // jitter: the slider visually wobbles while dragging, just because
    const rawValue = pointerToValue(e.clientX);
    const jitter = (Math.random() - 0.5) * 4;
    const jittered = Math.max(0, Math.min(100, rawValue + jitter));
    setBrightness(jittered, { silentReadout: true });
    readout.textContent = "~ " + Math.round(jittered) + "% ~ (shaky)";
    setSiren(true, jittered);
  });

  function endDrag(e) {
    if (!dragging) return;
    dragging = false;
    handle.style.transition = "";
    fill.style.transition = "";
    setSiren(false, brightness);

    // snap to the actual released position (no more jitter) — this is
    // the moment the component "actually works"
    const finalValue = pointerToValue(e.clientX);
    setBrightness(finalValue);

    adjustCount++;
    flashScreen();
    spawnConfetti(14);
    nextMarqueeMessage();
    hintText.textContent = "Adjustment #" + adjustCount + " logged. Was it worth it?";

    if (adjustCount % CAPTCHA_EVERY === 0) {
      setTimeout(function () {
        captchaModal.classList.remove("hidden");
      }, 600);
    }
  }

  handle.addEventListener("pointerup", endDrag);
  handle.addEventListener("pointercancel", endDrag);

  // Clicking the track itself also nudges the value (and still dodges first)
  track.addEventListener("pointerdown", function (e) {
    if (e.target === handle) return;
    if (dodgeCount < MAX_DODGES) {
      dodgeCount = MAX_DODGES; // clicking the track skips remaining dodges, mercifully
    }
    const value = pointerToValue(e.clientX);
    setBrightness(value);
    handle.style.left = value + "%";
    adjustCount++;
    flashScreen();
    spawnConfetti(8);
    if (adjustCount % CAPTCHA_EVERY === 0) {
      setTimeout(function () {
        captchaModal.classList.remove("hidden");
      }, 400);
    }
  });

  // ---------- Captcha gate ----------
  captchaCheckbox.addEventListener("change", function () {
    captchaConfirm.disabled = !captchaCheckbox.checked;
  });
  captchaConfirm.addEventListener("click", function () {
    captchaModal.classList.add("hidden");
    captchaCheckbox.checked = false;
    captchaConfirm.disabled = true;
    hintText.textContent = "Humanity confirmed. For now.";
  });

  // ---------- Init ----------
  setBrightness(brightness, { silentReadout: true });
  readout.textContent = brightness + "% (probably)";
})();
