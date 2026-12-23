// The short silent videos beside each project. Each comes in a light and a dark version,
// so that changing the theme changes them too. One is fetched when it is about to come into
// view, and plays only while it can be seen. Whoever asks for less motion gets a still
// picture and a play button.
(() => {
  "use strict";
  const NEARBY = "300px";
  const ENOUGH_TO_WATCH = 0.4;
  const ICONS =
    '<span><svg class="pause" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 1h3v10H2zM7 1h3v10H7z"/></svg>' +
    '<svg class="play" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 1v10l8-5z"/></svg></span>';
  const root = document.documentElement;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const version = () => (root.dataset.theme === "light" ? "light" : "dark");

  const demos = [...document.querySelectorAll(".demo")].map((figure) => {
    const video = document.createElement("video");
    Object.assign(video, { width: 1280, height: 800, muted: true, loop: true, playsInline: true, preload: "none" });
    video.setAttribute("aria-label", figure.dataset.label);
    const button = document.createElement("button");
    button.type = "button";
    button.innerHTML = ICONS;
    const demo = { figure, video, wanted: !still, visible: false, shown: "" };

    const update = () => {
      figure.classList.toggle("paused", !demo.wanted);
      button.setAttribute("aria-label", demo.wanted ? "Pause the video" : "Play the video");
      if (demo.shown && demo.wanted && demo.visible && !document.hidden) {
        // Some browsers refuse, for example to save power. Then the button has to say "play".
        video.play().catch((error) => { if (error.name === "NotAllowedError") { demo.wanted = false; update(); } });
      } else video.pause();
    };
    demo.update = update;
    demo.load = () => {
      if (demo.shown === version()) return;
      const at = video.currentTime;
      demo.shown = version();
      const file = `media/${figure.dataset.demo}-${demo.shown}`;
      video.poster = `${file}.webp`;
      video.src = `${file}.mp4`;
      if (at) video.addEventListener("loadedmetadata", () => { video.currentTime = at; }, { once: true });
      update();
    };
    button.addEventListener("click", () => { demo.wanted = !demo.wanted; update(); });
    figure.append(video, button);
    update();
    return demo;
  });

  const of = (entry) => demos.find((demo) => demo.figure === entry.target);
  const near = new IntersectionObserver((entries) => {
    for (const entry of entries) if (entry.isIntersecting) { of(entry).load(); near.unobserve(entry.target); }
  }, { rootMargin: NEARBY });
  const seen = new IntersectionObserver((entries) => {
    for (const entry of entries) { const demo = of(entry); demo.visible = entry.intersectionRatio >= ENOUGH_TO_WATCH; demo.update(); }
  }, { threshold: [0, ENOUGH_TO_WATCH] });
  for (const demo of demos) { near.observe(demo.figure); seen.observe(demo.figure); }

  document.addEventListener("quinn:theme", () => { for (const demo of demos) if (demo.shown) demo.load(); });
  document.addEventListener("visibilitychange", () => { for (const demo of demos) demo.update(); });
})();
