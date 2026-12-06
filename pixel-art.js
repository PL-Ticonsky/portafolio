export function registerPixelArt(name, width, height, paint, { responsive = false } = {}) {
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
        ctx.clearRect(0, 0, canvas.width, canvas.height);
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

      let resize;
      if (responsive) {
        resize = new ResizeObserver(([{contentRect}]) => {
          canvas.width = Math.max(1, Math.round(contentRect.width));
          canvas.height = Math.max(1, Math.round(contentRect.height));
          draw(reducedMotion.matches || start === undefined ? null : lastPaint - start);
        });
        resize.observe(this);
      }
      draw(null);
      observer.observe(this);
      reducedMotion.addEventListener('change', update);
      this.#stop = () => {
        observer.disconnect();
        resize?.disconnect();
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
