/**
 * Zero-dependency UI motion and stepper helpers.
 * Respects prefers-reduced-motion.
 */

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

export function prefersReducedMotion() {
  return typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/**
 * Re-triggers entrance transition when switching cards or lesson headings.
 */
export function animateContentEnter(element, className = 'rb-fade-enter') {
  if (!element || prefersReducedMotion()) return;
  element.classList.remove(className);
  // Force style flush so repeated transitions replay reliably.
  void element.offsetWidth;
  element.classList.add(className);
}

/**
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

/**
 * Measures active segmented pill geometry and moves the indicator cleanly.
 */
export function syncSegmentedGlider(groupEl) {
  if (!groupEl) return;
  const glider = groupEl.querySelector('.ms-glider');
  const active = groupEl.querySelector('.active');
  if (!glider || !active) return;

  if (active.offsetWidth === 0) {
    glider.style.opacity = '0';
    return;
  }

  glider.style.opacity = '1';
  glider.style.width = `${active.offsetWidth}px`;
  glider.style.transform = `translate3d(${active.offsetLeft - 4}px, 0, 0)`;
}

/**
 * Assigns incremental --stagger-i indices for visible card sections.
 */
export function choreographChildren(container, selector = '.ms-stagger') {
  if (!container || prefersReducedMotion()) return;
  const items = Array.from(container.querySelectorAll(selector))
    .filter((el) => !el.classList.contains('hidden'));
  items.forEach((el, idx) => {
    el.style.setProperty('--stagger-i', String(idx));
    el.classList.remove('ms-stagger-enter');
  });
  void container.offsetWidth;
  items.forEach((el) => el.classList.add('ms-stagger-enter'));
}
