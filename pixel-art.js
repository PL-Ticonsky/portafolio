export function registerPixelArt(name, width, height, paint) {
  customElements.define(name, class extends HTMLElement {
    #stop;

    connectedCallback() {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      this.replaceChildren(canvas);

      const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
      let visible = false;
      let frame;
      let start;
      let lastPaint = -Infinity;

      function draw(time) {
        ctx.clearRect(0, 0, width, height);
        paint(ctx, time);
        ctx.globalAlpha = 1;
      }

      function tick(time) {
        start ??= time;
        if (time - lastPaint >= 40) {
          draw(time - start);
          lastPaint = time;
        }
        frame = requestAnimationFrame(tick);
      }

      function update() {
        cancelAnimationFrame(frame);
        if (visible && !reducedMotion.matches) frame = requestAnimationFrame(tick);
        else if (reducedMotion.matches) draw(null);
      }

      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        update();
      });

      draw(null);
      observer.observe(this);
      reducedMotion.addEventListener('change', update);
      this.#stop = () => {
        observer.disconnect();
        reducedMotion.removeEventListener('change', update);
        cancelAnimationFrame(frame);
      };
    }

    disconnectedCallback() {
      this.#stop?.();
      this.#stop = undefined;
    }
  });
}
