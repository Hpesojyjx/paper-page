// The first gesture changes the cover. Further gestures use native page scrolling.
(() => {
  const filmSource = paper.cover.mobile &&
    (matchMedia("(max-width: 820px)").matches || navigator.connection?.saveData)
    ? paper.cover.mobile : paper.cover.video;
  const cover = document.querySelector(".cover");
  const video = cover.querySelector("video");
  const title = cover.querySelector("h1");
  const cue = cover.querySelector(".explore");
  const motion = cover.querySelector(".motion");
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  const atTop = () => window.scrollY <= 1;
  const labelled = () => cover.dataset.stage === "title";

  // Keep words together and keep one accessible name for the whole heading.
  const name = title.textContent;
  if (name.length <= 24) {
    title.setAttribute("aria-label", name);
    title.replaceChildren();
    let order = 0;
    for (const word of name.split(/\s+/)) {
      if (title.childNodes.length) title.append(" ");
      const span = document.createElement("span");
      span.setAttribute("aria-hidden", "true");
      for (const char of word) {
        const letter = document.createElement("span");
        letter.style.setProperty("--delay", Math.min(450, order++ * 56) + "ms");
        letter.textContent = char;
        span.append(letter);
      }
      title.append(span);
    }
  }
  function setStage(reveal) {
    cover.dataset.stage = reveal ? "title" : "film";
    cue.setAttribute("aria-label", reveal ? "Continue to paper" : "Reveal project title");
  }
  setStage(!atTop());
  function changeStage(direction) {
    if (!atTop() || !direction || labelled() === (direction > 0)) return false;
    setStage(direction > 0);
    return true;
  }
  cue.addEventListener("click", event => {
    if (!event.metaKey && !event.ctrlKey && changeStage(1)) event.preventDefault();
  });

  // Consume only the tail of the gesture that triggered the reveal. A separate
  // wheel action, even during the fade, can always take the reader to the paper.
  let lastWheel = -Infinity, captureUntil = 0, direction = 0;
  window.addEventListener("wheel", event => {
    if (event.ctrlKey || event.metaKey || event.defaultPrevented ||
        Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
    const now = performance.now(), sign = Math.sign(event.deltaY);
    const fresh = now - lastWheel > 175 || sign !== direction;
    lastWheel = now;
    direction = sign;
    if (!event.cancelable || !atTop()) { captureUntil = 0; return; }
    if (fresh) captureUntil = changeStage(sign) ? now + 1150 : 0;
    if (now < captureUntil) event.preventDefault();
  }, {passive:false});

  let touch;
  cover.addEventListener("touchstart", event => {
    const first = event.touches[0];
    touch = event.touches.length === 1 && atTop()
      ? {x:first.clientX, y:first.clientY, handled:null} : null;
  }, {passive:true});
  cover.addEventListener("touchmove", event => {
    if (!touch || event.touches.length !== 1 || !event.cancelable) return;
    const finger = event.touches[0];
    const dy = touch.y - finger.clientY;
    if (touch.handled === null) {
      if (Math.abs(dy) < 6) return;
      touch.handled = Math.abs(dy) > Math.abs(touch.x - finger.clientX) && changeStage(dy);
    }
    if (touch.handled) event.preventDefault();
  }, {passive:false});

  document.addEventListener("keydown", event => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey ||
        event.target.closest("input,textarea,button,select,[contenteditable]")) return;
    const down = ["ArrowDown","PageDown"].includes(event.key) || (event.key === " " && !event.shiftKey);
    const up = ["ArrowUp","PageUp","Escape"].includes(event.key) || (event.key === " " && event.shiftKey);
    if (changeStage(down ? 1 : up ? -1 : 0)) event.preventDefault();
  });
  window.addEventListener("scroll", () => {
    if (!atTop() && !labelled()) setStage(true);
    if (atTop() && location.hash === "#top" && labelled()) setStage(false);
  }, {passive:true});

  // The black opening belongs to the first visit only, never to a loop boundary.
  let paused = preference.matches, inView = cover.getBoundingClientRect().bottom > 0;
  let generation = 0, unavailable = false;
  const open = () => cover.classList.add("ready");
  function sync() {
    const id = ++generation;
    if (unavailable) return;
    motion.hidden = false;
    motion.setAttribute("aria-label", paused ? "Play video" : "Pause video");
    motion.querySelector("path").setAttribute("d", paused ? "M7 5l11 7-11 7z" : "M9 6v12m6-12v12");
    motion.classList.toggle("paused", paused);
    if (paused || !inView || document.hidden) {
      video.pause();
      open();
    } else {
      video.play().catch(() => {
        if (id !== generation || unavailable) return;
        paused = true;
        sync();
      });
    }
  }
  function still() {
    unavailable = true;
    motion.hidden = true;
    const img = new Image();
    img.alt = "";
    img.src = paper.cover.image;
    video.replaceWith(img);
    open();
  }
  if (!filmSource) { still(); return; }
  video.addEventListener("playing", () => setTimeout(open, 130), {once:true});
  video.addEventListener("error", () => {
    if (paper.cover.mobile && video.getAttribute("src") !== paper.cover.mobile) {
      video.src = paper.cover.mobile;
      sync();
    } else still();
  });
  video.autoplay = !paused && inView && !document.hidden;
  video.muted = true;
  video.poster = paper.cover.image;
  video.preload = paused || !inView ? "none" : "auto";
  video.src = filmSource;
  let hideMotion;
  function controls() {
    cover.classList.add("active");
    clearTimeout(hideMotion);
    hideMotion = setTimeout(() => cover.classList.remove("active"), 1500);
  }
  cover.addEventListener("pointermove", controls, {passive:true});
  cover.addEventListener("pointerdown", controls, {passive:true});
  motion.onclick = () => { paused = !paused; sync(); };
  preference.addEventListener("change", () => { paused = preference.matches; sync(); });
  document.addEventListener("visibilitychange", sync);
  new IntersectionObserver(([entry]) => {
    const visible = entry.intersectionRatio >= .04;
    if (inView !== visible) {
      inView = visible;
      sync();
    }
  }, {threshold:[0,.04]}).observe(cover);
  sync();
  setTimeout(open, 1800);
})();
