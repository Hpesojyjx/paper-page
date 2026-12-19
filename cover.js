// A self-contained cover. Animation time stops while the cover is off screen.
(() => {
  const cover = document.querySelector(".cover");
  const canvas = cover.querySelector("canvas");
  const control = cover.querySelector(".motion");
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  let paused = preference.matches;
  let visible = true;
  let video, frame, previous, width, height, texture;
  let time = 0;
  const { sin, cos, PI } = Math;
  const context = canvas.getContext("2d");
  let seed = 431;
  function random() {
    seed = seed * 16807 % 2147483647;
    return seed / 2147483647;
  }
  const dust = Array.from({ length: 1950 }, () => [random(), random(), random(), random()]);
  function resize() {
    width = cover.clientWidth;
    height = cover.clientHeight;
    const scale = Math.min(2, window.devicePixelRatio, 2100 / Math.max(width, height));
    canvas.width = width * scale;
    canvas.height = height * scale;
    context.setTransform(scale, 0, 0, scale, 0, 0);
    texture = document.createElement("canvas");
    texture.width = texture.height = 160;
    const ctx = texture.getContext("2d");
    const grain = ctx.createImageData(160, 160);
    for (let i = 0; i < grain.data.length; i += 4) {
      grain.data[i] = grain.data[i+1] = grain.data[i+2] = 255;
      grain.data[i+3] = random() * 10;
    }
    ctx.putImageData(grain, 0, 0);
    draw();
  }
  function glow(x, y, w, h, color) {
    context.save();
    context.translate(x * width, y * height);
    context.scale(w * width, h * height);
    const gradient = context.createRadialGradient(0, 0, 0, 0, 0, 1);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, "transparent");
    context.fillStyle = gradient;
    context.fillRect(-1,-1,2,2);
    context.restore();
  }
  // Trace a folded surface with fine threads and scattered points of light.
  function ribbon(upper, count, colors, amplitude) {
    const gradient = context.createLinearGradient(0, 0, width, 0);
    colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
    context.strokeStyle = context.fillStyle = gradient;
    const steps = Math.max(85, Math.ceil(width / 9));
    const t = time * .27;
    for (let i = 0; i < count; i++) {
      const u = i / count;
      const phase = 1.85 * u + .24 * sin(t * 1.15 + 3 * u);
      const bright = .35 + .65 * Math.pow(cos(7 * u - t * .5), 4);
      context.beginPath();
      for (let j = 0; j <= steps; j++) {
        const x = j / steps;
        const wave = upper
          ? .08 + .20 * cos(4.8 * x + phase - .42 + .23 * sin(t))
            + .12 * sin(8 * x - phase - .9 + .4 * cos(t)) - .18 * u
          : .73 + .155 * sin(6.4 * x - phase - 1.52 + .38 * sin(t))
            + .085 * sin(11 * x + phase - 1.7 + .46 * cos(t)) + .125 * u;
        const ripple = .017 * cos(15 * x + 6 * u + t) + .008 * sin(22 * x - phase * 4 + t);
        const y = (wave + ripple) * height;
        context.lineTo(x * width, y);
        if ((i * 31 + j * 43) % 67 < 2) {
          const s = .45 + ((i + j * 7) % 9) * .115;
          context.globalAlpha = amplitude * .72;
          context.fillRect(x * width + sin(i * 72 + j) * 6, y + cos(i * 47 + j) * 5, s, s);
        }
      }
      context.globalAlpha = amplitude * bright * (i % 17 ? .24 : .58);
      context.lineWidth = i % 11 ? .62 : 1.08;
      context.stroke();
    }
    context.globalAlpha = 1;
  }
  function draw() {
    context.clearRect(0, 0, width, height);
    context.globalCompositeOperation = "lighter";
    glow(.02, .18, .62, .54, "#1e39996b");
    glow(.96, .65, .45, .55, "#a3496557");
    glow(.24, .79, .58, .39, "#1343ad90");
    glow(.62, .82, .38, .37, "#43399566");
    ribbon(true, 104, ["#77caff","#6188ef","#b0acff","#cc8acc","#ffb393"], .52);
    ribbon(false, 159, ["#6cfaff","#50a6ff","#95afff","#ffa6cc","#ffc191"], .93);
    context.fillStyle = "#effaff";
    for (const [x,y,r,p] of dust) {
      context.globalAlpha = (.25 + .17 * sin(time * .7 + PI * 2 * p)) * r;
      const size = .42 + 1.32 * r * r;
      context.fillRect(x * width + 5 * cos(time * .23 + p * 6), y * height + 8 * sin(time * .32 + x * 9), size, size);
    }
    context.globalCompositeOperation = "source-over";
    context.globalAlpha = 1;
    context.fillStyle = context.createPattern(texture, "repeat");
    context.fillRect(0, 0, width, height);
  }
  function tick(now) {
    if (now - previous >= 32) {
      time += Math.min(80, now - previous) / 1000;
      previous = now;
      draw();
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    const running = !paused && visible && !document.hidden;
    control.setAttribute("aria-label", paused ? "Play animation" : "Pause animation");
    control.querySelector("path").setAttribute("d", paused ? "M7 5l11 7-11 7z" : "M9 6v12m6-12v12");
    if (video) {
      if (running) video.play().catch(() => {
        if (!video.error && visible && !document.hidden) { paused = true; sync(); }
      });
      else video.pause();
      return;
    }
    cancelAnimationFrame(frame);
    previous = performance.now();
    if (running) frame = requestAnimationFrame(tick);
  }
  const source = paper.cover;
  if (source.video || source.image) {
    const media = document.createElement(source.video ? "video" : "img");
    cover.classList.add("custom");
    if (source.video) {
      video = media;
      video.muted = video.loop = video.playsInline = true;
      if (source.image) video.poster = source.image;
    } else media.alt = "";
    canvas.replaceWith(media);
    media.src = source.video || source.image;
    if (!video) return;
  } else {
    resize();
    new ResizeObserver(resize).observe(cover);
  }
  control.hidden = false;
  control.onclick = () => { paused = !paused; sync(); };
  preference.addEventListener("change", () => { paused = preference.matches; sync(); });
  document.addEventListener("visibilitychange", sync);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(cover);
  sync();
})();
