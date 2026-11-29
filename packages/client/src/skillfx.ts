import Phaser from 'phaser';

/**
 * Kho hiệu ứng kỹ năng (PO 29/11): mỗi Đại Cảnh một kiểu chiêu riêng, cùng Đại Cảnh thì chiêu và hiệu ứng giống nhau.
 * Hiệu ứng bao quanh nhân vật (không có tia bắn lên trời; tia lên trời chỉ dành cho đột phá).
 * `bump` cộng/trừ bộ đếm hiệu ứng đang sống của cảnh để giới hạn khi đông người.
 */
type Bump = (d: number) => void;
const ADD = Phaser.BlendModes.ADD;

function go(sc: Phaser.Scene, o: Phaser.GameObjects.GameObject, props: object, bump: Bump, duration: number, ease = 'Quad.Out', delay = 0) {
  bump(1);
  sc.tweens.add({ targets: o, ...props, duration, delay, ease, onComplete: () => { o.destroy(); bump(-1); } });
}
const img = (sc: Phaser.Scene, x: number, y: number, key: string, tint: number, scale: number, alpha = 1) =>
  sc.add.image(x, y, key).setTint(tint).setBlendMode(ADD).setDepth(8001).setScale(scale).setAlpha(alpha);

/** Tia điện ngắn ziczac quanh tâm (không dài quá `len`). */
function arc(sc: Phaser.Scene, x: number, y: number, ang: number, len: number, col: number, bump: Bump) {
  const g = sc.add.graphics().setDepth(8002).setBlendMode(ADD);
  const pts: { x: number; y: number }[] = [{ x, y }];
  const n = 5;
  for (let i = 1; i <= n; i++) {
    const d = (len * i) / n, j = (Math.random() - 0.5) * len * 0.35;
    pts.push({ x: x + Math.cos(ang) * d - Math.sin(ang) * j, y: y + Math.sin(ang) * d * 0.7 + Math.cos(ang) * j * 0.7 });
  }
  for (const [w, c, a] of [[5, col, 0.7], [2, 0xffffff, 1]] as const) {
    g.lineStyle(w, c, a); g.beginPath(); g.moveTo(pts[0]!.x, pts[0]!.y);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i]!.x, pts[i]!.y);
    g.strokePath();
  }
  go(sc, g, { alpha: 0 }, bump, 260 + Math.random() * 120);
}


/** Tia sét thật: ziczac từ trên trời đánh xuống (x, y), có nhánh phụ, chớp sáng chỗ trúng. */
export function skyBolt(sc: Phaser.Scene, x: number, y: number, col: number, bump: Bump, h = 260) {
  const g = sc.add.graphics().setDepth(8003).setBlendMode(ADD);
  const pts: { x: number; y: number }[] = [];
  const n = 9; let cx = x + (Math.random() - 0.5) * 60;
  for (let i = 0; i <= n; i++) {
    const t = i / n; cx += ((x - cx) * 0.25) + (Math.random() - 0.5) * 34 * (1 - t * 0.7);
    pts.push({ x: i === n ? x : cx, y: y - h + h * t });
  }
  const draw = (arr: { x: number; y: number }[], w: number, c: number, a: number) => {
    g.lineStyle(w, c, a); g.beginPath(); g.moveTo(arr[0]!.x, arr[0]!.y); for (let i = 1; i < arr.length; i++) g.lineTo(arr[i]!.x, arr[i]!.y); g.strokePath();
  };
  const br = (from: number) => { const p = pts[from]!, d = Math.random() < 0.5 ? -1 : 1; return [p, { x: p.x + d * 22, y: p.y + 26 }, { x: p.x + d * 40, y: p.y + 40 + Math.random() * 20 }]; };
  const b1 = br(3), b2 = br(6);
  draw(pts, 9, col, 0.35); draw(pts, 4, col, 0.9); draw(pts, 1.6, 0xffffff, 1);
  for (const b of [b1, b2]) { draw(b, 3, col, 0.8); draw(b, 1, 0xffffff, 1); }
  go(sc, g, { alpha: 0 }, bump, 280);
  go(sc, img(sc, x, y, 'soft', 0xffffff, 0.7), { scale: 1.3, alpha: 0 }, bump, 220);
}

/** Đám mây đen trên đầu mục tiêu, sét đánh xuống liên tục trong `ms`. */
export function stormCloud(sc: Phaser.Scene, x: number, y: number, col: number, bump: Bump, ms: number, every: number) {
  const cy = y - 270, parts: Phaser.GameObjects.Image[] = [];
  // mây xù: nhiều cụm nhỏ chồng nhau, giữa dày hai bên mỏng, mép trên sáng hơn
  const rows = [[-2, 0], [-1, -10], [0, -14], [1, -10], [2, 0], [-1, 8], [0, 12], [1, 8], [-0.5, -2], [0.5, -2]] as const;
  rows.forEach(([cx, dy], i) => {
    const o = sc.add.image(x + cx * 30 + (Math.random() - 0.5) * 8, cy + dy + (Math.random() - 0.5) * 6, 'soft').setTint(dy < -5 ? 0x3a4064 : i % 2 ? 0x161a30 : 0x232844).setDepth(8004).setScale(0.8 + Math.random() * 0.3, 0.6).setAlpha(0);
    parts.push(o); bump(1);
    sc.tweens.add({ targets: o, alpha: 0.95, duration: 180, yoyo: true, hold: ms - 360, onComplete: () => { o.destroy(); bump(-1); } });
  });
  for (let t = 120; t < ms - 100; t += every) {
    sc.time.delayedCall(t, () => {
      skyBolt(sc, x + (Math.random() - 0.5) * 36, y, col, bump, 270);
      for (const o of parts) if (o.active) { o.setTint(0x9aa4e0); sc.time.delayedCall(80, () => o.active && o.setTint(0x232844)); }
    });
  }
}

/** Nhiều thanh kiếm bay từ tay người ra chiêu sang mục tiêu (quạt ra rồi hội tụ). */
export function swordVolley(sc: Phaser.Scene, sx: number, sy: number, tx: number, ty: number, bump: Bump, light: boolean, dur: number) {
  const n = light ? 3 : 7, base = Math.atan2(ty - sy, tx - sx);
  for (let i = 0; i < n; i++) {
    const spread = (i - (n - 1) / 2) * 0.16;
    const o = sc.add.image(sx, sy, 'sword').setDepth(8002).setRotation(base + spread).setScale(0.55).setAlpha(0);
    const ex = tx + (Math.random() - 0.5) * 36, ey = ty + (Math.random() - 0.5) * 26;
    bump(1);
    sc.tweens.add({ targets: o, x: ex, y: ey, rotation: Math.atan2(ey - sy, ex - sx), alpha: 1, duration: dur * 0.9, delay: i * 45, ease: 'Quad.In', onComplete: () => { o.destroy(); bump(-1); } });
    go(sc, img(sc, sx, sy, 'soft', 0xfff1a8, 0.12), { x: ex, y: ey, alpha: 0 }, bump, dur * 0.9, 'Quad.In', i * 45);
  }
}

/** Chiêu trúng đích: hiệu ứng riêng của Đại Cảnh r, bao quanh mục tiêu tại (x, y). */
export function skillImpact(sc: Phaser.Scene, x: number, y: number, r: number, col: number, bump: Bump, light: boolean) {
  const k = light ? 0.5 : 1;
  const N = (n: number) => Math.max(2, Math.round(n * k));
  const ring = (s0: number, s1: number, tint = col, ms = 380, delay = 0) => {
    const o = img(sc, x, y + 10, 'ring', tint, s0).setScale(s0, s0 * 0.4);
    go(sc, o, { scaleX: s1, scaleY: s1 * 0.4, alpha: 0 }, bump, ms, 'Quad.Out', delay);
  };
  switch (r) {
    case 0: { // Linh Khí Châu: gợn nước + đốm khí tỏa ra
      ring(0.12, 0.5); ring(0.1, 0.34, 0xffffff, 320, 90);
      for (let i = 0; i < N(7); i++) { const a = Math.random() * 6.28, d = 30 + Math.random() * 30;
        go(sc, img(sc, x, y, 'soft', col, 0.12), { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d * 0.7, alpha: 0 }, bump, 480); }
      break;
    }
    case 1: { // Cơ Thạch Chấn: mảnh đá văng ra rơi xuống + bụi
      ring(0.1, 0.45, 0xb8935a, 320);
      for (let i = 0; i < N(8); i++) { const a = Math.random() * 6.28, d = 25 + Math.random() * 35;
        const s = sc.add.rectangle(x, y, 5 + Math.random() * 4, 4 + Math.random() * 3, i % 2 ? 0x8a6a3a : col).setDepth(8001).setRotation(Math.random() * 3);
        go(sc, s, { x: x + Math.cos(a) * d, y: [y - 30 - Math.random() * 20, y + 22], alpha: 0, rotation: 5 }, bump, 520); }
      go(sc, img(sc, x, y + 8, 'soft', 0xd9c08a, 0.7, 0.5), { scale: 1.1, alpha: 0 }, bump, 520);
      break;
    }
    case 2: { // Kim Đan Hoàn: ba viên kim đan xoay quanh rồi nổ vàng
      for (let i = 0; i < 3; i++) {
        const o = img(sc, x, y, 'soft', col, 0.2), a0 = (i / 3) * 6.28; bump(1);
        sc.tweens.add({ targets: { a: a0 }, a: a0 + 6.28, duration: 420, onUpdate: (tw) => { const a = (tw.targets[0] as { a: number }).a; o.setPosition(x + Math.cos(a) * 34, y + Math.sin(a) * 14 - 8); }, onComplete: () => { o.destroy(); bump(-1); } });
      }
      ring(0.1, 0.6, 0xfff0a0, 420, 380); go(sc, img(sc, x, y, 'soft', 0xffe27a, 0.3), { scale: 1.6, alpha: 0 }, bump, 400, 'Quad.Out', 380);
      break;
    }
    case 3: { // Anh Hỏa Liên: sen lửa hồng nở quanh
      for (let i = 0; i < N(8); i++) { const a = (i / N(8)) * 6.28;
        const p = sc.add.image(x, y, 'petal').setTint(i % 2 ? 0xff9ccf : 0xff6fa8).setDepth(8001).setScale(0.8).setRotation(a);
        go(sc, p, { x: x + Math.cos(a) * 44, y: y + Math.sin(a) * 20, scale: 1.7, alpha: 0 }, bump, 520); }
      go(sc, img(sc, x, y - 6, 'soft', 0xff8fb8, 0.3), { scale: 1.3, alpha: 0, y: y - 26 }, bump, 480); ring(0.1, 0.5, 0xffc0dc);
      break;
    }
    case 4: { // Thần Lôi Chú: sét thật từ trời đánh xuống + tia điện nhỏ quanh người
      skyBolt(sc, x, y, col, bump, 300);
      const n = N(4); for (let i = 0; i < n; i++) arc(sc, x, y - 8, (i / n) * 6.28 + Math.random() * 0.5, 34 + Math.random() * 20, col, bump);
      break;
    }
    case 5: { // Hư Không Toàn: xoáy tím hút vào
      for (let i = 0; i < 3; i++) { const o = img(sc, x, y + 6, 'ring', i === 1 ? 0x6a35d6 : col, 0.7).setScale(0.7 - i * 0.12, (0.7 - i * 0.12) * 0.4).setAlpha(0.8);
        go(sc, o, { scaleX: 0.05, scaleY: 0.02, alpha: 0, rotation: 3 }, bump, 420, 'Quad.In', i * 90); }
      go(sc, img(sc, x, y, 'soft', 0x2a0a5a, 0.6, 0.8).setBlendMode(Phaser.BlendModes.NORMAL), { scale: 0.1, alpha: 0 }, bump, 520, 'Quad.In');
      for (let i = 0; i < N(6); i++) { const a = Math.random() * 6.28; const s = img(sc, x + Math.cos(a) * 48, y + Math.sin(a) * 20, 'star', col, 0.4);
        go(sc, s, { x, y, alpha: 0, rotation: 4 }, bump, 420, 'Quad.In'); }
      break;
    }
    case 6: { // Hợp Thể Phong: gió xanh cuộn xoắn tỏa ra
      for (let i = 0; i < N(10); i++) { const a0 = (i / N(10)) * 6.28; const o = img(sc, x, y, 'soft', i % 2 ? col : 0xffffff, 0.14); bump(1);
        sc.tweens.add({ targets: { t: 0 }, t: 1, duration: 520, onUpdate: (tw) => { const t = (tw.targets[0] as { t: number }).t, a = a0 + t * 3.5, d = 8 + t * 52; o.setPosition(x + Math.cos(a) * d, y - 6 + Math.sin(a) * d * 0.5).setAlpha(1 - t); }, onComplete: () => { o.destroy(); bump(-1); } }); }
      ring(0.1, 0.55, col, 420);
      break;
    }
    case 7: { // Vạn Kiếm Quy Tông: mưa kiếm từ trời rơi cắm quanh mục tiêu
      const n = N(9);
      for (let i = 0; i < n; i++) {
        const ox = (Math.random() - 0.5) * 100, oy = (Math.random() - 0.5) * 30, d = i * 45;
        const sw = sc.add.image(x + ox, y + oy - 280, 'sword').setDepth(8002).setRotation(Math.PI / 2 + (Math.random() - 0.5) * 0.2).setScale(0.6).setAlpha(0);
        bump(1);
        sc.tweens.add({ targets: sw, y: y + oy - 6, alpha: 1, duration: 200, delay: d, ease: 'Quad.In', onComplete: () => {
          ring(0.05, 0.16, 0xfff1a8, 240);
          sc.tweens.add({ targets: sw, alpha: 0, duration: 380, delay: 160, onComplete: () => { sw.destroy(); bump(-1); } }); } });
      }
      ring(0.1, 0.55, 0xfff1a8, 420, 200);
      break;
    }
    case 8: { // Thiên Kiếp Lôi: mây đen trên đầu, sét đánh xuống liên tục + vòng lôi đỏ
      stormCloud(sc, x, y, 0xff6b6b, bump, light ? 800 : 1500, light ? 260 : 170);
      ring(0.12, 0.85, 0xff4a4a, 460, 150); ring(0.1, 0.55, 0xffffff, 300, 300);
      break;
    }
    default: { // Tiên Quang Liên Hoa: sen trắng nở, cánh bay xoáy, quầng sáng
      for (let i = 0; i < N(10); i++) { const a = (i / N(10)) * 6.28;
        const p = sc.add.image(x, y - 4, 'petal').setTint(i % 2 ? 0xffffff : 0xfffbe0).setDepth(8001).setScale(1.1).setRotation(a);
        go(sc, p, { x: x + Math.cos(a + 0.8) * 58, y: y - 4 + Math.sin(a + 0.8) * 26, scale: 2, alpha: 0, rotation: a + 3 }, bump, 620); }
      go(sc, img(sc, x, y - 6, 'soft', 0xfffbe0, 0.4), { scale: 2.1, alpha: 0 }, bump, 520); ring(0.1, 0.7, 0xffffff, 480);
    }
  }
}

/** Người ra chiêu: linh khí hội tụ quanh bàn tay + vòng sáng dưới chân, theo màu và số hạt của Đại Cảnh. */
export function skillCharge(sc: Phaser.Scene, x: number, y: number, feetY: number, r: number, col: number, bump: Bump, light: boolean) {
  const o = img(sc, x, feetY, 'ring', col, 0.1, 0.8).setScale(0.1, 0.04);
  go(sc, o, { scaleX: 0.36 + r * 0.03, scaleY: 0.14 + r * 0.01, alpha: 0 }, bump, 360);
  const n = light ? 2 : 3 + Math.floor(r / 2);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.28 + Math.random(), d = 34 + r * 2;
    const s = img(sc, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7, r === 7 ? 'star' : 'soft', col, 0.14);
    go(sc, s, { x, y, alpha: 0.2 }, bump, 140, 'Quad.In');
  }
}
