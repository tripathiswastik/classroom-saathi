/**
 * Vanilla JS-CSS adaptations of React Bits (reactbits.dev) primitives.
 * Zero external dependencies; respects prefers-reduced-motion.
 */

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

export function prefersReducedMotion() {
  return typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/**
 * React Bits: SpotlightCard (JS-CSS flavor)
 * Tracks cursor coordinates to illuminate subtle surface & border spotlight.
 */
export function attachSpotlightCards(selector = '.spotlight-card') {
  if (typeof document === 'undefined') return;
  const cards = document.querySelectorAll(selector);
  cards.forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      if (prefersReducedMotion()) return;
      const rect = card.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
      card.dataset.spotlightActive = 'true';
    });
    card.addEventListener('pointerleave', () => {
      card.dataset.spotlightActive = 'false';
    });
  });
}

/**
 * React Bits: Magnet (JS-CSS flavor)
 * Subtle proximity pull on primary interactive controls.
 */
export function attachMagnet(elements, { strength = 0.16, maxOffset = 6 } = {}) {
  if (typeof document === 'undefined') return;
  const list = elements instanceof Element ? [elements] : Array.from(elements || []);
  list.forEach((el) => {
    if (!el) return;
    el.classList.add('rb-magnet');
    el.addEventListener('pointermove', (event) => {
      if (prefersReducedMotion() || el.disabled) return;
      const rect = el.getBoundingClientRect();
      const dx = (event.clientX - (rect.left + rect.width / 2)) * strength;
      const dy = (event.clientY - (rect.top + rect.height / 2)) * strength;
      const clampedX = Math.max(-maxOffset, Math.min(maxOffset, dx));
      const clampedY = Math.max(-maxOffset, Math.min(maxOffset, dy));
      el.style.setProperty('--magnet-x', `${clampedX.toFixed(1)}px`);
      el.style.setProperty('--magnet-y', `${clampedY.toFixed(1)}px`);
    });
    el.addEventListener('pointerleave', () => {
      el.style.setProperty('--magnet-x', '0px');
      el.style.setProperty('--magnet-y', '0px');
    });
  });
}

/**
 * React Bits: ClickSpark (JS-CSS flavor)
 * Emits crisp radial SVG spark lines anchored to an element or pointer event.
 */
export function triggerClickSpark(target, {
  sparkColor = '#0e6b5e',
  accentColor = '#c27803',
  sparkCount = 8,
  sparkRadius = 26,
  duration = 460
} = {}) {
  if (typeof document === 'undefined' || prefersReducedMotion() || !target) return;
  const rect = target.getBoundingClientRect();
  if (!rect || (rect.width === 0 && rect.height === 0)) return;

  const layer = document.createElement('div');
  layer.className = 'rb-spark-layer';
  layer.setAttribute('aria-hidden', 'true');
  layer.style.left = `${rect.left + rect.width / 2 + window.scrollX}px`;
  layer.style.top = `${rect.top + rect.height / 2 + window.scrollY}px`;

  for (let i = 0; i < sparkCount; i += 1) {
    const angle = (360 / sparkCount) * i;
    const spark = document.createElement('span');
    spark.className = 'rb-spark';
    spark.style.setProperty('--spark-angle', `${angle}deg`);
    spark.style.setProperty('--spark-dist', `${sparkRadius}px`);
    spark.style.setProperty('--spark-color', i % 2 === 0 ? sparkColor : accentColor);
    spark.style.setProperty('--spark-duration', `${duration}ms`);
    layer.appendChild(spark);
  }

  document.body.appendChild(layer);
  window.setTimeout(() => layer.remove(), duration + 40);
}

/**
 * React Bits: BlurText / FadeContent transition helper
 * Re-triggers crisp blur-to-sharp entrance when switching cards or languages.
 */
export function animateContentEnter(element, className = 'rb-fade-enter') {
  if (!element || prefersReducedMotion()) return;
  element.classList.remove(className);
  // Force style flush so repeated transitions replay reliably.
  void element.offsetWidth;
  element.classList.add(className);
}

/**
 * React Bits: Stepper indicator updater
 * Updates the 3-stage flow (1 Ask -> 2 Check -> 3 Learn & Practice).
 */
export function setStepperPhase(stepperRoot, activeStep) {
  if (!stepperRoot) return;
  const steps = stepperRoot.querySelectorAll('[data-step]');
  steps.forEach((stepEl) => {
    const stepNum = Number.parseInt(stepEl.dataset.step || '0', 10);
    stepEl.classList.toggle('is-active', stepNum === activeStep);
    stepEl.classList.toggle('is-done', stepNum < activeStep);
    if (stepNum === activeStep) {
      stepEl.setAttribute('aria-current', 'step');
    } else {
      stepEl.removeAttribute('aria-current');
    }
  });
}
