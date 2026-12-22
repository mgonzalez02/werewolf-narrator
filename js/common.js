/* Shared page decoration: draws a pine-forest silhouette into every .hero. */
(function () {
  // Small deterministic PRNG so the forest looks the same on every load.
  function rng(seed) {
    return function () {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
  }

  function pine(x, base, h, w) {
    // Stacked triangles for a jagged pine silhouette.
    const tiers = 4;
    let d = `M${x - w * 0.08} ${base} L${x - w * 0.08} ${base - h * 0.12} `;
    for (let i = 0; i < tiers; i++) {
      const y = base - h * 0.12 - (h * 0.88 * i) / tiers;
      const tw = w * (1 - i / (tiers + 0.5));
      d += `L${x - tw / 2} ${y} L${x - tw * 0.18} ${y - h * 0.22} `;
    }
    d += `L${x} ${base - h} `;
    for (let i = tiers - 1; i >= 0; i--) {
      const y = base - h * 0.12 - (h * 0.88 * i) / tiers;
      const tw = w * (1 - i / (tiers + 0.5));
      d += `L${x + tw * 0.18} ${y - h * 0.22} L${x + tw / 2} ${y} `;
    }
    d += `L${x + w * 0.08} ${base - h * 0.12} L${x + w * 0.08} ${base} Z`;
    return d;
  }

  function layer(seed, count, minH, maxH, base, color) {
    const r = rng(seed);
    let paths = "";
    for (let i = 0; i < count; i++) {
      const x = (i / count) * 1200 + r() * 40 - 20;
      const h = minH + r() * (maxH - minH);
      paths += pine(x, base, h, h * 0.45) + " ";
    }
    return `<path d="${paths}" fill="${color}"/><rect x="0" y="${base - 2}" width="1200" height="${240 - base + 2}" fill="${color}"/>`;
  }

  function treeline() {
    return `<svg class="treeline" viewBox="0 0 1200 240" preserveAspectRatio="none" aria-hidden="true">
      ${layer(7, 46, 70, 140, 225, "#10142a")}
      ${layer(19, 34, 90, 190, 232, "#0a0c18")}
      ${layer(31, 26, 110, 230, 240, "#05060c")}
    </svg>`;
  }

  document.querySelectorAll(".hero").forEach((hero) => {
    hero.insertAdjacentHTML("beforeend", '<div class="fog" aria-hidden="true"></div>' + treeline());
  });

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();
