function animateStatCounter(el: HTMLElement, target: number, duration = 2000) {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion) {
    el.textContent = target.toFixed(1);
    return;
  }

  const start = performance.now();

  const frame = (now: number) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - (1 - progress) ** 3;
    el.textContent = (target * eased).toFixed(1);

    if (progress < 1) {
      requestAnimationFrame(frame);
    } else {
      el.textContent = target.toFixed(1);
    }
  };

  requestAnimationFrame(frame);
}

export function initStatCounters() {
  const counters = document.querySelectorAll<HTMLElement>('[data-stat-counter]');

  counters.forEach((counter) => {
    if (counter.dataset.statReady === 'true') return;

    const target = Number.parseFloat(counter.dataset.target ?? '0');

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          counter.dataset.statReady = 'true';
          observer.disconnect();
          animateStatCounter(counter, target);
        });
      },
      { threshold: 0.4 },
    );

    observer.observe(counter);
  });
}
