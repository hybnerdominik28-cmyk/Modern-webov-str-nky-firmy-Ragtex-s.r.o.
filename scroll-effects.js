// Subtle scroll zoom: visuals approach as they enter the viewport, then ease back
// as they pass it. Keeps the effect gentle and disables it for reduced-motion users.
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) return;

  const style = document.createElement('style');
  style.textContent = `
    .scroll-zoom-target { will-change: transform; }
    .js-ready .reveal.scroll-zoom-target { transform: translateY(22px) scale(var(--scroll-scale, .94)); }
    .js-ready .reveal.scroll-zoom-target.is-visible { transform: translateY(0) scale(var(--scroll-scale, .94)); }
    .scroll-zoom-target:not(.reveal) { transform: scale(var(--scroll-scale, .94)); }
  `;
  document.head.append(style);

  const targets = document.querySelectorAll(
    '.hero-visual img, .features article, .use-grid article, .about-art img, .contact-card'
  );
  if (!targets.length) return;

  let scheduled = false;
  const updateZoom = () => {
    const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
    targets.forEach((element) => {
      const rect = element.getBoundingClientRect();
      const center = rect.top + rect.height / 2;
      // 0 at the lower edge, 1 at the upper edge; peak zoom is near viewport center.
      const progress = Math.max(0, Math.min(1, (viewportHeight - center) / (viewportHeight + rect.height)));
      const pulse = Math.sin(progress * Math.PI);
      const scale = 0.94 + pulse * 0.12;
      element.style.setProperty('--scroll-scale', scale.toFixed(3));
    });
    scheduled = false;
  };
  const scheduleUpdate = () => {
    if (scheduled) return;
    scheduled = true;
    window.requestAnimationFrame(updateZoom);
  };

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate, { passive: true });
  scheduleUpdate();
})();
