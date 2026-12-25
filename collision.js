// collision.js — Functional collision detection helpers
window.FrescoGame = window.FrescoGame || {};

window.FrescoGame.Collision = {
  pointInRect(px, py, rect) {
    return px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h;
  },

  distance(ax, ay, bx, by) {
    return Math.hypot(bx - ax, by - ay);
  },

  circlesIntersect(ax, ay, ar, bx, by, br) {
    return Math.hypot(bx - ax, by - ay) <= ar + br;
  },

  circleRectIntersect(cx, cy, r, rect) {
    const closestX = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
    const closestY = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
    const dx = cx - closestX;
    const dy = cy - closestY;
    return dx * dx + dy * dy <= r * r;
  },

  rippleHitsSentry(ripple, sentry) {
    return this.circlesIntersect(ripple.x, ripple.y, ripple.r, sentry.x, sentry.y - 20, sentry.hearRadius * 0.58);
  },

  steamHitsLantern(particle, sentry) {
    const lx = sentry.x + sentry.facing * 26;
    const ly = sentry.y - 24;
    return this.distance(particle.x, particle.y, lx, ly) <= sentry.lanternRange * 0.42;
  },

  mistHitsTile(wave, tile) {
    return this.distance(wave.x, wave.y, tile.x, tile.y) <= wave.r;
  },

  clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  },

  getClosestPointOnRect(cx, cy, rect) {
    return {
      x: this.clamp(cx, rect.x, rect.x + rect.w),
      y: this.clamp(cy, rect.y, rect.y + rect.h)
    };
  },

  segmentCircleIntersect(ax, ay, bx, by, cx, cy, r) {
    const abx = bx - ax;
    const aby = by - ay;
    const lenSq = abx * abx + aby * aby;
    if (lenSq === 0) return this.distance(ax, ay, cx, cy) <= r;
    const t = this.clamp(((cx - ax) * abx + (cy - ay) * aby) / lenSq, 0, 1);
    const px = ax + t * abx;
    const py = ay + t * aby;
    return this.distance(px, py, cx, cy) <= r;
  }
};
