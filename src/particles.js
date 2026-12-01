import { ARENA_SIZE } from './config.js';

export class FXSystem {
  constructor() {
    this.particles = [];
    this.rings = [];
    this.bolts = [];
    this.floatingTexts = [];
    this.casings = [];
    this.afterimages = [];
    this.acidPools = [];
    this.orbitalBeams = [];
    this.blackholes = [];
    this.healZones = [];

    // Offscreen decal layer at 0.5x scale (keeps 4800x4800 mega-map 60fps smooth!)
    this.decalScale = 0.5;
    this.decalCanvas = document.createElement('canvas');
    this.decalCanvas.width = Math.round(ARENA_SIZE * this.decalScale);
    this.decalCanvas.height = Math.round(ARENA_SIZE * this.decalScale);
    this.decalCtx = this.decalCanvas.getContext('2d');
  }

  reset() {
    this.particles.length = 0;
    this.rings.length = 0;
    this.bolts.length = 0;
    this.floatingTexts.length = 0;
    this.casings.length = 0;
    this.afterimages.length = 0;
    this.acidPools.length = 0;
    this.orbitalBeams.length = 0;
    this.blackholes.length = 0;
    this.healZones.length = 0;
    this.decalCtx.clearRect(0, 0, this.decalCanvas.width, this.decalCanvas.height);
  }

  addSplatter(x, y, color, count = 6, maxRadius = 8) {
    const ctx = this.decalCtx;
    const s = this.decalScale;
    ctx.save();
    ctx.globalAlpha = 0.34;
    ctx.fillStyle = color;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const dist = Math.random() * 22;
      const r = (2 + Math.random() * maxRadius) * s;
      ctx.beginPath();
      ctx.arc((x + Math.cos(a) * dist) * s, (y + Math.sin(a) * dist) * s, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  addScorch(x, y, radius) {
    const ctx = this.decalCtx;
    const s = this.decalScale;
    const sx = x * s;
    const sy = y * s;
    const sr = radius * s;
    ctx.save();
    const grad = ctx.createRadialGradient(sx, sy, 2, sx, sy, sr);
    grad.addColorStop(0, 'rgba(10, 12, 18, 0.55)');
    grad.addColorStop(0.6, 'rgba(20, 24, 34, 0.28)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  spawnBurst(x, y, color, count = 12, speed = 220, size = 3.5, life = 0.45) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = speed * (0.3 + Math.random() * 0.9);
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        size: size * (0.5 + Math.random() * 0.8),
        color,
        life: life * (0.6 + Math.random() * 0.6),
        maxLife: life,
        drag: 0.92,
      });
    }
  }

  spawnDirectionalSparks(x, y, dirAngle, spread, color, count = 8, speed = 340) {
    for (let i = 0; i < count; i++) {
      const a = dirAngle + (Math.random() - 0.5) * spread;
      const spd = speed * (0.45 + Math.random() * 0.75);
      const life = 0.18 + Math.random() * 0.22;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: 2 + Math.random() * 2.5,
        color,
        life,
        maxLife: life,
        drag: 0.9,
      });
    }
  }

  spawnCasing(x, y, gunAngle) {
    const ejectAngle = gunAngle + Math.PI / 2 + (Math.random() - 0.5) * 0.5;
    const spd = 95 + Math.random() * 80;
    this.casings.push({
      x,
      y,
      vx: Math.cos(ejectAngle) * spd,
      vy: Math.sin(ejectAngle) * spd,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 18,
      life: 1.6,
      maxLife: 1.6,
    });
  }

  spawnRing(x, y, maxRadius, color, lineWidth = 4, duration = 0.35) {
    this.rings.push({
      x,
      y,
      radius: 8,
      maxRadius,
      color,
      lineWidth,
      life: duration,
      maxLife: duration,
    });
  }

  spawnLightning(x1, y1, x2, y2, color = '#7dd3fc') {
    const segments = 6;
    const pts = [{ x: x1, y: y1 }];
    for (let i = 1; i < segments; i++) {
      const t = i / segments;
      const jitter = 18;
      pts.push({
        x: x1 + (x2 - x1) * t + (Math.random() - 0.5) * jitter,
        y: y1 + (y2 - y1) * t + (Math.random() - 0.5) * jitter,
      });
    }
    pts.push({ x: x2, y: y2 });
    this.bolts.push({ pts, color, life: 0.16, maxLife: 0.16 });
  }

  spawnText(x, y, text, color = '#fff', size = 14) {
    this.floatingTexts.push({
      x: x + (Math.random() - 0.5) * 16,
      y: y - 10,
      vy: -56,
      text: String(text),
      color,
      size,
      life: 0.72,
      maxLife: 0.72,
    });
  }

  spawnAfterimage(x, y, angle, radius, color = '#38bdf8') {
    this.afterimages.push({
      x,
      y,
      angle,
      radius,
      color,
      life: 0.28,
      maxLife: 0.28,
    });
  }

  spawnAcidPool(x, y, radius = 44, duration = 4.2) {
    this.acidPools.push({
      x,
      y,
      radius,
      life: duration,
      maxLife: duration,
      tickTimer: 0,
    });
  }

  spawnOrbitalBeam(x, y, radius = 125) {
    this.orbitalBeams.push({
      x,
      y,
      radius,
      delay: 0.45,
      activeTime: 0.45,
      triggered: false,
      life: 0.9,
    });
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const d = Math.pow(p.drag, dt * 60);
      p.vx *= d;
      p.vy *= d;
    }

    for (let i = this.casings.length - 1; i >= 0; i--) {
      const c = this.casings[i];
      c.life -= dt;
      if (c.life <= 0) {
        this.casings.splice(i, 1);
        continue;
      }
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.vx *= Math.pow(0.88, dt * 60);
      c.vy *= Math.pow(0.88, dt * 60);
      c.rot += c.vrot * dt;
      c.vrot *= Math.pow(0.88, dt * 60);
    }

    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.life -= dt;
      if (r.life <= 0) {
        this.rings.splice(i, 1);
        continue;
      }
      const t = 1 - r.life / r.maxLife;
      r.radius = 8 + (r.maxRadius - 8) * (1 - Math.pow(1 - t, 3));
    }

    for (let i = this.bolts.length - 1; i >= 0; i--) {
      this.bolts[i].life -= dt;
      if (this.bolts[i].life <= 0) this.bolts.splice(i, 1);
    }

    for (let i = this.afterimages.length - 1; i >= 0; i--) {
      this.afterimages[i].life -= dt;
      if (this.afterimages[i].life <= 0) this.afterimages.splice(i, 1);
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life -= dt;
      if (ft.life <= 0) {
        this.floatingTexts.splice(i, 1);
        continue;
      }
      ft.y += ft.vy * dt;
      ft.vy *= Math.pow(0.95, dt * 60);
    }
  }

  drawGroundEffects(ctx) {
    // Persistent splatters & scorches (scaled onto full 4800x4800 world)
    ctx.drawImage(this.decalCanvas, 0, 0, ARENA_SIZE, ARENA_SIZE);

    // Nano Med Beacons (Healing zones)
    for (const hz of this.healZones) {
      const alpha = Math.min(1, hz.life / 0.8) * 0.45;
      ctx.save();
      ctx.globalAlpha = alpha;
      const grad = ctx.createRadialGradient(hz.x, hz.y, 10, hz.x, hz.y, hz.radius);
      grad.addColorStop(0, 'rgba(74, 222, 128, 0.5)');
      grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(hz.x, hz.y, hz.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();
    }

    // Blackhole vortexes
    for (const bh of this.blackholes) {
      ctx.save();
      ctx.translate(bh.x, bh.y);
      ctx.rotate(performance.now() * 0.005);
      const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, bh.radius);
      grad.addColorStop(0, '#000000');
      grad.addColorStop(0.35, 'rgba(168, 85, 247, 0.75)');
      grad.addColorStop(1, 'rgba(168, 85, 247, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, bh.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#e879f9';
      ctx.lineWidth = 2;
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.arc(0, 0, bh.radius * 0.7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Acid pools
    for (const pool of this.acidPools) {
      const alpha = Math.min(1, pool.life / 0.8) * 0.52;
      ctx.save();
      ctx.globalAlpha = alpha;
      const grad = ctx.createRadialGradient(pool.x, pool.y, 4, pool.x, pool.y, pool.radius);
      grad.addColorStop(0, '#bef264');
      grad.addColorStop(0.65, '#65a30d');
      grad.addColorStop(1, 'rgba(101, 163, 13, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(pool.x, pool.y, pool.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Shell casings
    for (const c of this.casings) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, c.life * 1.4);
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-3, -1.3, 6, 2.6);
      ctx.restore();
    }

    // Dash afterimages
    for (const img of this.afterimages) {
      const a = img.life / img.maxLife;
      ctx.save();
      ctx.globalAlpha = a * 0.45;
      ctx.translate(img.x, img.y);
      ctx.rotate(img.angle);
      ctx.fillStyle = img.color;
      ctx.beginPath();
      ctx.arc(0, 0, img.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawTopEffects(ctx) {
    // Shockwave Rings
    for (const r of this.rings) {
      const alpha = Math.max(0, r.life / r.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = r.lineWidth * alpha;
      ctx.shadowColor = r.color;
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Orbital Beams
    for (const b of this.orbitalBeams) {
      ctx.save();
      if (b.delay > 0) {
        const prog = 1 - b.delay / 0.45;
        ctx.strokeStyle = '#fb7185';
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = 'rgba(244, 63, 94, 0.18)';
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius * prog, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const alpha = Math.max(0, b.life / 0.45);
        ctx.globalAlpha = alpha;
        // Vertical laser column
        const grad = ctx.createLinearGradient(b.x - b.radius * 0.6, 0, b.x + b.radius * 0.6, 0);
        grad.addColorStop(0, 'rgba(56, 189, 248, 0)');
        grad.addColorStop(0.5, 'rgba(255, 255, 255, 0.95)');
        grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(b.x - b.radius * 0.6, b.y - 900, b.radius * 1.2, 900);

        const impact = ctx.createRadialGradient(b.x, b.y, 4, b.x, b.y, b.radius);
        impact.addColorStop(0, '#ffffff');
        impact.addColorStop(0.45, '#38bdf8');
        impact.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = impact;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Lightning Bolts
    for (const bolt of this.bolts) {
      const alpha = bolt.life / bolt.maxLife;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = bolt.color;
      ctx.lineWidth = 2.6;
      ctx.shadowColor = bolt.color;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      bolt.pts.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();
      ctx.restore();
    }

    // Particles
    for (const p of this.particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Floating Damage / Status Numbers
    for (const ft of this.floatingTexts) {
      const alpha = Math.min(1, (ft.life / ft.maxLife) * 1.4);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = `800 ${ft.size}px "Segoe UI", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(0,0,0,0.65)';
      ctx.fillText(ft.text, ft.x + 1.5, ft.y + 1.5);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
  }
}
