/* ==========================================================================
   Glonetech Solutions | Selected Motion Animation Works
   Add your 6 video files inside assets/videos/ and update `src` below.
   ========================================================================== */

const VIDEOS = [
  {
    number: "01",
    title: "ResoBridge",
    src: "./assets/videos/sfx 2_1 (2).mp4"
  },
  {
    number: "02",
    title: "Ricavi",
    src: "./assets/videos/5850697088760816260.mp4"
  },
  {
    number: "03",
    title: "VISA",
    src: "./assets/videos/VISA SPEC AD.mp4"
  },
  {
    number: "04",
    title: "MacEx",
    src: "./assets/videos/MacEx.mp4"
  },
  {
    number: "05",
    title: "FruityLife",
    src: "./assets/videos/FRUITY.mp4"
  },
  {
    number: "06",
    title: "New Age Mobile Concepts Limited",
    src: "./assets/videos/POWER BANK ANIMATION.mp4"
  }
];

const SPEEDS = [0.5, 1, 1.25, 1.5, 2];

/* ==========================================================================
   Helpers
   ========================================================================== */

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const pad = (n) => String(n).padStart(2, "0");
  return hrs > 0 ? `${hrs}:${pad(mins)}:${pad(secs)}` : `${mins}:${pad(secs)}`;
}

let activePlayer = null;
const previewVideos = [];

/* ==========================================================================
   Pop-up VLC-Style Player Component (Only used inside the modal)
   ========================================================================== */

function createModalPlayer(item) {
  const root = document.createElement("div");
  root.className = "vlc-player";
  root.setAttribute("tabindex", "0");

  const hasSrc = Boolean(item.src && item.src.trim());

  root.innerHTML = `
    <div class="vlc-player__media">
      ${hasSrc
        ? `<video class="vlc-player__video" src="${item.src}" preload="auto" playsinline></video>`
        : `<div class="vlc-player__placeholder">
             <span class="vlc-player__placeholder-num">${item.number}</span>
             <p>Add video path to <code>src</code> in <code>script.js</code></p>
           </div>`
      }
      <div class="vlc-player__osd" aria-live="polite"></div>
    </div>

    <div class="vlc-controls" aria-label="Video controls">
      <div class="vlc-progress" role="slider" aria-label="Seek" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" tabindex="0">
        <div class="vlc-progress__track">
          <div class="vlc-progress__buffered"></div>
          <div class="vlc-progress__filled"></div>
          <div class="vlc-progress__thumb"></div>
        </div>
        <span class="vlc-progress__tooltip">0:00</span>
      </div>

      <div class="vlc-controls__row">
        <div class="vlc-controls__left">
          <button type="button" class="vlc-btn" data-action="toggle" aria-label="Play / Pause (Space)">
            <svg class="icon-play" viewBox="0 0 20 20" width="18" height="18" fill="currentColor"><path d="M6 4.5v11l9-5.5L6 4.5z"/></svg>
            <svg class="icon-pause" viewBox="0 0 20 20" width="18" height="18" fill="currentColor"><path d="M5.5 4h3v12h-3V4zm6 0h3v12h-3V4z"/></svg>
          </button>

          <button type="button" class="vlc-btn" data-action="mute" aria-label="Mute (M)">
            <svg class="icon-vol" viewBox="0 0 20 20" width="18" height="18" fill="none"><path d="M3 8v4h3.2L10 15.2V4.8L6.2 8H3z" fill="currentColor"/><path d="M13 7.2a4 4 0 0 1 0 5.6M15.2 5a7 7 0 0 1 0 10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
            <svg class="icon-muted" viewBox="0 0 20 20" width="18" height="18" fill="none"><path d="M3 8v4h3.2L10 15.2V4.8L6.2 8H3z" fill="currentColor"/><path d="M13 7.5l4 5M17 7.5l-4 5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
          </button>

          <input type="range" class="vlc-volume" min="0" max="1" step="0.05" value="1" aria-label="Volume (Up/Down arrows)">

          <span class="vlc-time">
            <span data-time="current">0:00</span> / <span data-time="duration">0:00</span>
          </span>
        </div>

        <div class="vlc-controls__right">
          <button type="button" class="vlc-btn vlc-btn--text" data-action="speed" title="Playback speed ([ / ])">1x</button>

          <button type="button" class="vlc-btn" data-action="loop" aria-label="Toggle loop (L)" title="Loop (L)">
            <svg viewBox="0 0 20 20" width="17" height="17" fill="none">
              <path d="M14.5 5.5H6a3 3 0 0 0-3 3V10M5.5 14.5H14a3 3 0 0 0 3-3V10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
              <path d="M13 3.5l2 2-2 2M7 12.5l-2 2 2 2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>

          <button type="button" class="vlc-btn" data-action="fullscreen" aria-label="Fullscreen (F)" title="Fullscreen (F)">
            <svg viewBox="0 0 20 20" width="17" height="17" fill="none">
              <path d="M3 7.5V3h4.5M17 7.5V3h-4.5M3 12.5V17h4.5M17 12.5V17h-4.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  `;

  const video = root.querySelector(".vlc-player__video");
  const osd = root.querySelector(".vlc-player__osd");
  const btnToggle = root.querySelector('[data-action="toggle"]');
  const btnMute = root.querySelector('[data-action="mute"]');
  const btnSpeed = root.querySelector('[data-action="speed"]');
  const btnLoop = root.querySelector('[data-action="loop"]');
  const btnFs = root.querySelector('[data-action="fullscreen"]');
  const volSlider = root.querySelector(".vlc-volume");
  const progress = root.querySelector(".vlc-progress");
  const filled = root.querySelector(".vlc-progress__filled");
  const buffered = root.querySelector(".vlc-progress__buffered");
  const thumb = root.querySelector(".vlc-progress__thumb");
  const tooltip = root.querySelector(".vlc-progress__tooltip");
  const timeCurrent = root.querySelector('[data-time="current"]');
  const timeDuration = root.querySelector('[data-time="duration"]');

  let osdTimer = null;
  let hideCtrlTimer = null;
  let isSeeking = false;

  function showOSD(text) {
    osd.textContent = text;
    osd.classList.add("is-visible");
    clearTimeout(osdTimer);
    osdTimer = setTimeout(() => osd.classList.remove("is-visible"), 850);
  }

  function updatePlayState() {
    if (!video) return;
    const playing = !video.paused && !video.ended;
    root.classList.toggle("is-playing", playing);
    if (playing) {
      scheduleHideControls();
    } else {
      root.classList.remove("is-controls-hidden");
      clearTimeout(hideCtrlTimer);
    }
  }

  function updateVolumeUI() {
    if (!video) return;
    const muted = video.muted || video.volume === 0;
    root.classList.toggle("is-muted", muted);
    volSlider.value = muted ? 0 : video.volume;
  }

  function updateSpeedUI() {
    if (!video) return;
    btnSpeed.textContent = `${video.playbackRate}x`;
  }

  function updateLoopUI() {
    if (!video) return;
    btnLoop.classList.toggle("is-active", video.loop);
  }

  function updateProgressUI() {
    if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return;
    const pct = (video.currentTime / video.duration) * 100;
    filled.style.width = `${pct}%`;
    thumb.style.left = `${pct}%`;
    progress.setAttribute("aria-valuenow", String(Math.round(pct)));
    timeCurrent.textContent = formatTime(video.currentTime);

    if (video.buffered.length > 0) {
      const bufEnd = video.buffered.end(video.buffered.length - 1);
      buffered.style.width = `${Math.min(100, (bufEnd / video.duration) * 100)}%`;
    }
  }

  function scheduleHideControls() {
    clearTimeout(hideCtrlTimer);
    root.classList.remove("is-controls-hidden");
    if (video && !video.paused) {
      hideCtrlTimer = setTimeout(() => {
        if (!isSeeking && video && !video.paused) {
          root.classList.add("is-controls-hidden");
        }
      }, 2400);
    }
  }

  function seekToClientX(clientX) {
    if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return;
    const rect = progress.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    video.currentTime = ratio * video.duration;
    updateProgressUI();
  }

  const controller = {
    root,
    video,
    togglePlay() {
      if (!video) return;
      if (video.paused || video.ended) {
        video.play().catch(() => {});
        showOSD("Playing");
      } else {
        video.pause();
        showOSD("Paused");
      }
    },
    pause() {
      if (!video) return;
      video.pause();
    },
    seekRelative(delta) {
      if (!video || !Number.isFinite(video.duration)) return;
      video.currentTime = Math.max(0, Math.min(video.duration, video.currentTime + delta));
      updateProgressUI();
      showOSD(delta > 0 ? `+${delta}s` : `${delta}s`);
    },
    seekPercent(pct) {
      if (!video || !Number.isFinite(video.duration)) return;
      video.currentTime = (pct / 100) * video.duration;
      updateProgressUI();
      showOSD(`${pct}%`);
    },
    changeVolume(delta) {
      if (!video) return;
      video.muted = false;
      video.volume = Math.max(0, Math.min(1, Math.round((video.volume + delta) * 20) / 20));
      updateVolumeUI();
      showOSD(`Volume ${Math.round(video.volume * 100)}%`);
    },
    toggleMute() {
      if (!video) return;
      video.muted = !video.muted;
      updateVolumeUI();
      showOSD(video.muted ? "Muted" : `Volume ${Math.round(video.volume * 100)}%`);
    },
    cycleSpeed(direction = 1) {
      if (!video) return;
      const idx = SPEEDS.indexOf(video.playbackRate);
      let nextIdx;
      if (direction === 0) {
        nextIdx = (idx + 1) % SPEEDS.length;
      } else {
        nextIdx = Math.max(0, Math.min(SPEEDS.length - 1, (idx === -1 ? 1 : idx) + direction));
      }
      video.playbackRate = SPEEDS[nextIdx];
      updateSpeedUI();
      showOSD(`Speed ${video.playbackRate}x`);
    },
    toggleLoop() {
      if (!video) return;
      video.loop = !video.loop;
      updateLoopUI();
      showOSD(video.loop ? "Loop On" : "Loop Off");
    },
    toggleFullscreen() {
      if (document.fullscreenElement === root) {
        document.exitFullscreen().catch(() => {});
      } else if (root.requestFullscreen) {
        root.requestFullscreen().catch(() => {});
      }
    }
  };

  root.addEventListener("pointermove", scheduleHideControls);

  if (video) {
    video.addEventListener("click", () => controller.togglePlay());
    video.addEventListener("dblclick", () => controller.toggleFullscreen());
    video.addEventListener("play", updatePlayState);
    video.addEventListener("pause", updatePlayState);
    video.addEventListener("ended", () => {
      updatePlayState();
      if (!video.loop) showOSD("Ended");
    });
    video.addEventListener("loadedmetadata", () => {
      timeDuration.textContent = formatTime(video.duration);
      updateProgressUI();
    });
    video.addEventListener("timeupdate", updateProgressUI);
    video.addEventListener("progress", updateProgressUI);
    video.addEventListener("volumechange", updateVolumeUI);

    btnToggle.addEventListener("click", () => controller.togglePlay());
    btnMute.addEventListener("click", () => controller.toggleMute());

    volSlider.addEventListener("input", () => {
      video.muted = false;
      video.volume = Number(volSlider.value);
      updateVolumeUI();
      showOSD(`Volume ${Math.round(video.volume * 100)}%`);
    });

    btnSpeed.addEventListener("click", () => controller.cycleSpeed(0));
    btnLoop.addEventListener("click", () => controller.toggleLoop());
    btnFs.addEventListener("click", () => controller.toggleFullscreen());

    progress.addEventListener("pointerdown", (e) => {
      isSeeking = true;
      progress.setPointerCapture(e.pointerId);
      seekToClientX(e.clientX);
    });

    progress.addEventListener("pointermove", (e) => {
      if (!Number.isFinite(video.duration) || video.duration <= 0) return;
      const rect = progress.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      tooltip.textContent = formatTime(ratio * video.duration);
      tooltip.style.left = `${ratio * 100}%`;
      if (isSeeking) seekToClientX(e.clientX);
    });

    progress.addEventListener("pointerup", () => {
      isSeeking = false;
      scheduleHideControls();
    });

    // Play with sound as soon as the user taps a card to open the pop-up
    video.play().catch(() => {});
  }

  return controller;
}

/* ==========================================================================
   Theme Switcher (Light / Dark with Directional Curtain)
   Light -> Dark: curtain drops top to bottom
   Dark -> Light: curtain lifts bottom to top
   ========================================================================== */

const THEME_KEY = "glonetech_theme";
const themeToggle = document.getElementById("themeToggle");
const themeCurtain = document.getElementById("themeCurtain");
let isTransitioningTheme = false;

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  themeToggle.setAttribute(
    "aria-label",
    theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
  );
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore storage restriction
  }
}

function transitionTheme(nextTheme) {
  if (isTransitioningTheme || !themeCurtain) {
    applyTheme(nextTheme);
    return;
  }

  isTransitioningTheme = true;
  themeCurtain.classList.remove("is-to-dark", "is-to-light");
  void themeCurtain.offsetWidth;
  themeCurtain.classList.add(nextTheme === "dark" ? "is-to-dark" : "is-to-light");

  // Swap theme cleanly while the curtain covers the viewport
  setTimeout(() => {
    applyTheme(nextTheme);
  }, 350);

  setTimeout(() => {
    themeCurtain.classList.remove("is-to-dark", "is-to-light");
    isTransitioningTheme = false;
  }, 760);
}

function initTheme() {
  let saved = null;
  try {
    saved = localStorage.getItem(THEME_KEY);
  } catch {
    saved = null;
  }
  const initial = saved === "dark" || saved === "light" ? saved : "light";
  applyTheme(initial);

  themeToggle.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme") || "light";
    transitionTheme(current === "dark" ? "light" : "dark");
  });
}

/* ==========================================================================
   Clean Silent-Preview Video Cards
   ========================================================================== */

function renderGallery() {
  const gallery = document.getElementById("videoGallery");
  if (!gallery) return;

  gallery.innerHTML = "";
  previewVideos.length = 0;

  VIDEOS.forEach((video, index) => {
    const hasSrc = Boolean(video.src && video.src.trim());
    const card = document.createElement("article");
    card.className = "video-card";
    card.setAttribute("data-reveal", "");

    const frame = document.createElement("div");
    frame.className = "video-frame";
    frame.setAttribute("role", "button");
    frame.setAttribute("tabindex", "0");
    frame.setAttribute("aria-label", `Watch ${video.title}`);

    if (hasSrc) {
      const vid = document.createElement("video");
      vid.className = "video-frame__preview";
      vid.src = video.src;
      vid.muted = true;
      vid.defaultMuted = true;
      vid.loop = true;
      vid.autoplay = true;
      vid.playsInline = true;
      vid.preload = "auto";
      frame.appendChild(vid);
      previewVideos.push(vid);
    } else {
      frame.innerHTML = `
        <div class="video-frame__empty">
          <span>${video.number}</span>
          <p>Add video path to <code>src</code> in <code>script.js</code></p>
        </div>`;
    }

    frame.addEventListener("click", () => openLightbox(index));
    frame.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLightbox(index);
      }
    });

    const meta = document.createElement("div");
    meta.className = "video-card__meta";
    meta.innerHTML = `
      <span class="video-card__num">${video.number}</span>
      <h2 class="video-card__title">${video.title}</h2>
    `;

    card.appendChild(frame);
    card.appendChild(meta);
    gallery.appendChild(card);
  });
}

/* ==========================================================================
   Pop-up Lightbox Modal
   ========================================================================== */

const lightbox = document.getElementById("lightbox");
const lbTitle = document.getElementById("lightboxTitle");
const lbStage = document.getElementById("lightboxStage");
let activeLightboxIndex = -1;

function showLightboxVideo(index) {
  const item = VIDEOS[index];
  if (!item) return;

  activeLightboxIndex = index;
  lbTitle.textContent = `${item.number} · ${item.title}`;
  lbStage.innerHTML = "";

  // Pause background previews while watching in the pop-up
  previewVideos.forEach((v) => v.pause());

  activePlayer = createModalPlayer(item);
  lbStage.appendChild(activePlayer.root);
}

function openLightbox(index) {
  showLightboxVideo(index);
  lightbox.hidden = false;
  document.body.style.overflow = "hidden";
}

function closeLightbox() {
  if (activePlayer) {
    activePlayer.pause();
    activePlayer = null;
  }
  lightbox.hidden = true;
  lbStage.innerHTML = "";
  document.body.style.overflow = "";
  activeLightboxIndex = -1;

  // Resume silent looping previews
  previewVideos.forEach((v) => v.play().catch(() => {}));
}

function stepLightbox(delta) {
  if (activeLightboxIndex < 0) return;
  showLightboxVideo((activeLightboxIndex + delta + VIDEOS.length) % VIDEOS.length);
}

/* ==========================================================================
   VLC Keyboard Shortcuts (Active in Pop-up Modal)
   ========================================================================== */

function bindKeyboardShortcuts() {
  document.addEventListener("keydown", (e) => {
    if (lightbox.hidden) return;

    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || e.target?.isContentEditable) return;

    if (e.key === "Escape") {
      closeLightbox();
      return;
    }

    if (!activePlayer || !activePlayer.video) return;

    switch (e.code) {
      case "Space":
      case "KeyK":
        e.preventDefault();
        activePlayer.togglePlay();
        break;
      case "ArrowUp":
        e.preventDefault();
        activePlayer.changeVolume(0.05);
        break;
      case "ArrowDown":
        e.preventDefault();
        activePlayer.changeVolume(-0.05);
        break;
      case "ArrowRight":
        e.preventDefault();
        activePlayer.seekRelative(5);
        break;
      case "ArrowLeft":
        e.preventDefault();
        activePlayer.seekRelative(-5);
        break;
      case "KeyM":
        e.preventDefault();
        activePlayer.toggleMute();
        break;
      case "KeyF":
        e.preventDefault();
        activePlayer.toggleFullscreen();
        break;
      case "KeyL":
        e.preventDefault();
        activePlayer.toggleLoop();
        break;
      case "BracketRight":
        e.preventDefault();
        activePlayer.cycleSpeed(1);
        break;
      case "BracketLeft":
        e.preventDefault();
        activePlayer.cycleSpeed(-1);
        break;
      default:
        if (/^Digit[0-9]$/.test(e.code)) {
          e.preventDefault();
          activePlayer.seekPercent(Number(e.code.replace("Digit", "")) * 10);
        }
        break;
    }
  });
}

/* ==========================================================================
   Scroll Feed Reveal
   ========================================================================== */

function setupReveal() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  document.querySelectorAll("[data-reveal]").forEach((el, i) => {
    el.style.transitionDelay = `${Math.min(i, 3) * 0.06}s`;
    observer.observe(el);
  });
}

/* ==========================================================================
   Init
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  renderGallery();
  setupReveal();
  bindKeyboardShortcuts();

  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-close-lightbox]")) {
      closeLightbox();
    }
  });

  document.getElementById("lightboxPrev").addEventListener("click", () => stepLightbox(-1));
  document.getElementById("lightboxNext").addEventListener("click", () => stepLightbox(1));
});
