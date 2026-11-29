import Phaser from 'phaser';
import { OUTFITS } from '@ttg/core';

/** Màu áo nhân vật (cosmetic), và màu hào quang theo Đại Cảnh (vẽ vector bằng code, không dùng ảnh ngoài). */
export const ROBE: Record<string, number> = {
  tap: 0x8d99a6, song: 0x58a37a, tam: 0x4e8fd1, thien: 0x9a6bd6, di: 0xd9663d, tien: 0xe3b341, thanhthe: 0xf2f2ff,
};
/** Màu cột sáng đột phá theo Đại Cảnh (đậm, rõ trên nền sáng): bạc, lục, lam, tím, hồng, cam, vàng, đỏ, tím đậm, vàng kim. */
export const BEAM_COLORS = [0xc9d3e0, 0x2fd67a, 0x2f8fff, 0x8a5cff, 0xff4fa3, 0xff8a1f, 0xffcf1f, 0xff3b30, 0xc41fff, 0xfff0a0];
export const AURA = [0xcfd8e3, 0x9fe0b5, 0x7fc8ff, 0xb59cff, 0xff9ccf, 0xffc27f, 0xffe066, 0xff7a6b, 0xff4d8d, 0xfff7c2];
export const CHAR_W = 64;
export const CHAR_H = 104;

/** Nhân vật chibi: đầu to, tóc, mắt, áo choàng. Origin dưới chân (32, 100). */
/** Trang phục dùng ảnh vẽ tay (public/chars/<id>.png). Ảnh được thu về khung 128x208 (gấp đôi khung thường), cảnh sẽ thu 0,5 khi vẽ. */
export const PAINTED = new Set<string>(); // tạm tắt (PO 29/11: phong cách ảnh AI không đạt); bật lại khi có ảnh gốc đúng mẫu
/** Tạm thời cả 6 trang phục dùng chung 1 ảnh (chars/tam.png), đổi màu bằng bộ lọc để phân biệt. */
const PAINT_FILTER: Record<string, string> = { tap: 'saturate(0.15)', song: 'hue-rotate(-70deg)', tam: 'none', thien: 'hue-rotate(60deg)', di: 'sepia(1) saturate(2.5) hue-rotate(-15deg)', tien: 'sepia(1) saturate(3) hue-rotate(10deg) brightness(1.1)' };
export const PAINT_SCALE = 0.5;

export function makeCharTextures(scene: Phaser.Scene) {
  for (const l of OUTFITS.map((id) => ({ id }))) {
    if (PAINTED.has(l.id) && scene.textures.exists('paint_tam')) {
      const src = scene.textures.get('paint_tam').getSourceImage() as HTMLImageElement;
      const k = Math.min((CHAR_W * 2) / src.width, (CHAR_H * 2 - 8) / src.height);
      const w = src.width * k, h = src.height * k;
      const ct = scene.textures.createCanvas('ch_' + l.id, CHAR_W * 2, CHAR_H * 2)!;
      ct.context.imageSmoothingQuality = 'high'; ct.context.filter = PAINT_FILTER[l.id] ?? 'none';
      ct.context.drawImage(src, (CHAR_W * 2 - w) / 2, CHAR_H * 2 - 8 - h, w, h);
      ct.refresh();
      const ac = scene.textures.createCanvas('arm_' + l.id, 16, 36)!; // ảnh đã có tay, cánh tay rời để trong suốt
      ac.refresh();
      continue;
    }
    const g = scene.make.graphics({ x: 0, y: 0 }, false);
    const robe = ROBE[l.id]!;
    const dark = Phaser.Display.Color.ValueToColor(robe).darken(30).color;
    // áo choàng
    g.fillStyle(dark, 1); g.fillTriangle(10, 98, 54, 98, 32, 44);
    g.fillStyle(robe, 1); g.fillTriangle(14, 96, 50, 96, 32, 46);
    g.fillStyle(0xffffff, 0.35); g.fillRect(28, 56, 8, 40); // dải thắt
    g.fillStyle(0x2a2f45, 1); g.fillRoundedRect(20, 92, 10, 8, 3); g.fillRoundedRect(34, 92, 10, 8, 3); // giày
    // đầu
    g.fillStyle(0x1d1b2b, 1); g.fillCircle(32, 28, 24); // tóc sau
    g.fillStyle(0xf6dcc6, 1); g.fillCircle(32, 32, 20);
    g.fillStyle(0x1d1b2b, 1); g.slice(32, 30, 22, Math.PI * 1.05, Math.PI * 1.95, false); g.fillPath(); // mái
    g.fillStyle(0x1d1b2b, 1); g.fillCircle(32, 6, 6); // búi tóc
    g.fillStyle(robe, 1); g.fillRect(28, 10, 8, 3); // dây buộc
    // mắt + má
    g.fillStyle(0x23202e, 1); g.fillCircle(24.5, 36, 3); g.fillCircle(39.5, 36, 3);
    g.fillStyle(0xffffff, 1); g.fillCircle(25.5, 35, 1.1); g.fillCircle(40.5, 35, 1.1);
    g.fillStyle(0xff9aa8, 0.55); g.fillCircle(19, 42, 3.2); g.fillCircle(45, 42, 3.2);
    g.fillStyle(0xc0605a, 1); g.fillRoundedRect(29.5, 44, 5, 2, 1);
    g.generateTexture('ch_' + l.id, CHAR_W, CHAR_H);
    g.destroy();
    // cánh tay riêng (vai ở đỉnh, buông xuống): ống tay áo + bàn tay, xoay quanh vai để ra chiêu
    const a = scene.make.graphics({ x: 0, y: 0 }, false);
    a.fillStyle(dark, 1); a.fillRoundedRect(1, 0, 14, 27, 6);
    a.fillStyle(robe, 1); a.fillRoundedRect(2, 0, 11, 25, 5);
    a.fillStyle(0xffffff, 0.35); a.fillRect(2, 21, 11, 3);
    a.fillStyle(0xf3d6bd, 1); a.fillCircle(8, 30, 4.4);
    a.generateTexture('arm_' + l.id, 16, 36);
    a.destroy();
  }
}

export const GEAR_W = 96;
const GOLD = 0xffd24a;

/** Trang phục theo Đại Cảnh, vẽ thành hai lớp (sau thân / trước thân) cùng gốc với thân: 'gb_r' và 'gf_r'. */
export function makeGearTextures(scene: Phaser.Scene) {
  const X = (GEAR_W - CHAR_W) / 2;
  // Hào quang sau đầu kiểu Phật: chỉ dành cho người đứng đầu bảng (Top 1)
  const hg = scene.make.graphics({ x: 0, y: 0 }, false);
  hg.fillStyle(0xffd56a, 0.16); hg.fillCircle(60, 60, 58);
  hg.fillStyle(0xfff0b0, 0.22); hg.fillCircle(60, 60, 44);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; hg.lineStyle(3, 0xffe08a, 0.85); hg.lineBetween(60 + Math.cos(a) * 46, 60 + Math.sin(a) * 46, 60 + Math.cos(a) * 58, 60 + Math.sin(a) * 58); }
  hg.lineStyle(4, 0xffd56a, 0.95); hg.strokeCircle(60, 60, 42);
  hg.lineStyle(2, 0xffffff, 0.8); hg.strokeCircle(60, 60, 36);
  hg.generateTexture('halo', 120, 120); hg.destroy();
  for (let r = 0; r < 10; r++) {
    const c = AURA[r]!;
    const gb = scene.make.graphics({ x: 0, y: 0 }, false);
    if (r >= 8) { // cánh
      gb.fillStyle(c, 0.75); gb.fillTriangle(X + 30, 60, X - 14, 22, X - 4, 74); gb.fillTriangle(X + 34, 60, X + 78, 22, X + 68, 74);
      gb.fillStyle(0xffffff, 0.5); gb.fillTriangle(X + 28, 62, X - 2, 36, X + 6, 70); gb.fillTriangle(X + 36, 62, X + 66, 36, X + 58, 70);
    }
    if (r >= 5) { gb.fillStyle(c, 0.6); gb.fillTriangle(X + 4, 100, X + 60, 100, X + 32, 44); } // áo choàng
    gb.generateTexture('gb_' + r, GEAR_W, CHAR_H); gb.destroy();

    const gf = scene.make.graphics({ x: 0, y: 0 }, false);
    if (r >= 2) { gf.fillStyle(r >= 6 ? GOLD : 0xffffff, 0.9); gf.fillRect(X + 18, 56, 28, 3); } // viền cổ áo
    if (r >= 3) { gf.fillStyle(c, 1); gf.fillCircle(X + 17, 62, 6); gf.fillCircle(X + 47, 62, 6); gf.lineStyle(1.5, 0xffffff, 0.8); gf.strokeCircle(X + 17, 62, 6); gf.strokeCircle(X + 47, 62, 6); } // vai áo
    if (r >= 1) { gf.fillStyle(c, 1); gf.fillRect(X + 12, 20, 40, 4); } // băng đầu
    if (r >= 2) { gf.fillStyle(GOLD, 1); gf.fillRect(X + 40, 2, 3, 14); gf.fillCircle(X + 41.5, 2, 3); } // trâm
    if (r >= 4) { gf.fillStyle(0xff4d8d, 1); gf.fillCircle(X + 32, 22, 4); gf.fillStyle(0xffffff, 0.8); gf.fillCircle(X + 31, 21, 1.2); } // ngọc trán
    if (r >= 9) { gf.lineStyle(2, GOLD, 1); gf.strokeTriangle(X + 14, 96, X + 50, 96, X + 32, 46); gf.fillStyle(0xffffff, 1); gf.fillCircle(X + 32, -4, 3); } // viền vàng
    gf.generateTexture('gf_' + r, GEAR_W, CHAR_H); gf.destroy();
  }
}

/** Vị trí vai trong hệ tọa độ nhân vật (gốc ở chân) và độ dài tay tới bàn tay. */
export const SHOULDER = { x: 15, y: -40 };
export const ARM_LEN = 31;

export function makeFxTextures(scene: Phaser.Scene) {
  // chiếu ngồi thiền
  const mt = scene.make.graphics({ x: 0, y: 0 }, false);
  mt.fillStyle(0x7fd8f0, 0.35); mt.fillEllipse(24, 9, 48, 16);
  mt.lineStyle(2, 0xd8f6ff, 0.7); mt.strokeEllipse(24, 9, 44, 13);
  mt.generateTexture('mat', 48, 18); mt.destroy();
  // bóng dưới chân
  const sh = scene.make.graphics({ x: 0, y: 0 }, false);
  sh.fillStyle(0x000000, 0.28); sh.fillEllipse(30, 9, 56, 15);
  sh.generateTexture('shadow', 60, 18); sh.destroy();
  // hào quang dưới chân
  const a = scene.make.graphics({ x: 0, y: 0 }, false);
  a.fillStyle(0xffffff, 0.18); a.fillEllipse(48, 18, 96, 30);
  a.fillStyle(0xffffff, 0.22); a.fillEllipse(48, 18, 70, 20);
  a.lineStyle(2, 0xffffff, 0.8); a.strokeEllipse(48, 18, 90, 27);
  a.generateTexture('aura', 96, 36); a.destroy();
  // cánh hoa
  const p = scene.make.graphics({ x: 0, y: 0 }, false);
  p.fillStyle(0xffd3e2, 1); p.fillEllipse(6, 4, 12, 7);
  p.fillStyle(0xff9fc0, 1); p.fillEllipse(4, 4, 6, 4);
  p.generateTexture('petal', 12, 8); p.destroy();
  // thác: sọc trắng mờ
  const f = scene.make.graphics({ x: 0, y: 0 }, false);
  f.fillStyle(0xffffff, 0.0); f.fillRect(0, 0, 32, 64);
  for (let i = 0; i < 9; i++) { f.fillStyle(0xffffff, 0.25 + (i % 3) * 0.12); f.fillRect(i * 3.6, (i * 17) % 40, 2, 20 + (i % 4) * 6); }
  f.generateTexture('fall', 32, 64); f.destroy();
  // quầng sáng mềm (sương, đốm sáng)
  const c = scene.textures.createCanvas('soft', 128, 128)!;
  const ctx = c.getContext();
  const gr = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.3)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, 128, 128); c.refresh();
  // cổng dịch chuyển: lõi đen tím, viền tím sáng (dùng nén dẹt dưới chân)
  const pc = scene.textures.createCanvas('portal', 128, 128)!;
  const px = pc.getContext();
  const pg = px.createRadialGradient(64, 64, 0, 64, 64, 62);
  pg.addColorStop(0, 'rgba(4,0,16,1)'); pg.addColorStop(0.62, 'rgba(18,4,52,0.98)'); pg.addColorStop(0.8, 'rgba(150,90,255,0.95)'); pg.addColorStop(0.92, 'rgba(190,150,255,0.55)'); pg.addColorStop(1, 'rgba(190,150,255,0)');
  px.fillStyle = pg; px.fillRect(0, 0, 128, 128); pc.refresh();
  // thanh kiếm (mũi chỉ sang phải)
  const sg = scene.make.graphics({ x: 0, y: 0 }, false);
  sg.fillStyle(0xffffff, 1); sg.fillTriangle(14, 1, 70, 8, 14, 15); sg.fillStyle(0xdfeaff, 1); sg.fillTriangle(14, 6, 70, 8, 14, 8);
  sg.fillStyle(0xffd45e, 1); sg.fillRect(8, 0, 5, 16); sg.fillRect(0, 6, 8, 4);
  sg.generateTexture('sword', 72, 16); sg.destroy();
  // tim
  const hg = scene.make.graphics({ x: 0, y: 0 }, false);
  hg.fillStyle(0xff4f7a, 1); hg.fillCircle(9, 9, 7); hg.fillCircle(21, 9, 7); hg.fillTriangle(3, 12, 27, 12, 15, 27);
  hg.fillStyle(0xffffff, 0.5); hg.fillCircle(7, 7, 2.2);
  hg.generateTexture('heart', 30, 30); hg.destroy();
  // vòng đột phá
  const r = scene.make.graphics({ x: 0, y: 0 }, false);
  r.lineStyle(6, 0xffffff, 1); r.strokeCircle(64, 64, 58);
  r.lineStyle(2, 0xffffff, 0.6); r.strokeCircle(64, 64, 44);
  r.generateTexture('ring', 128, 128); r.destroy();
  // cột sáng: lõi trắng ở giữa, mờ dần hai bên và nhạt dần lên cao
  const bm = scene.textures.createCanvas('beam', 64, 512)!;
  const bc = bm.getContext();
  const hgrad = bc.createLinearGradient(0, 0, 64, 0);
  hgrad.addColorStop(0, 'rgba(255,255,255,0)'); hgrad.addColorStop(0.28, 'rgba(255,255,255,0.35)'); hgrad.addColorStop(0.5, 'rgba(255,255,255,1)'); hgrad.addColorStop(0.72, 'rgba(255,255,255,0.35)'); hgrad.addColorStop(1, 'rgba(255,255,255,0)');
  bc.fillStyle = hgrad; bc.fillRect(0, 0, 64, 512);
  bc.globalCompositeOperation = 'destination-in';
  const vgrad = bc.createLinearGradient(0, 0, 0, 512);
  vgrad.addColorStop(0, 'rgba(255,255,255,0.55)'); vgrad.addColorStop(1, 'rgba(255,255,255,1)');
  bc.fillStyle = vgrad; bc.fillRect(0, 0, 64, 512); bm.refresh();
  // sao bốn cánh (mưa sao)
  const st = scene.make.graphics({ x: 0, y: 0 }, false);
  st.fillStyle(0xffffff, 1); st.fillTriangle(12, 0, 15, 9, 9, 9); st.fillTriangle(24, 12, 15, 9, 15, 15); st.fillTriangle(12, 24, 15, 15, 9, 15); st.fillTriangle(0, 12, 9, 15, 9, 9); st.fillRect(9, 9, 6, 6);
  st.generateTexture('star', 24, 24); st.destroy();
}

/** Boss: yêu thú vẽ vector, mắt phát sáng. 320x300. */
export function makeBossTexture(scene: Phaser.Scene) {
  const g = scene.make.graphics({ x: 0, y: 0 }, false);
  g.fillStyle(0x1a0f26, 1); g.fillEllipse(160, 190, 260, 200);
  g.fillStyle(0x2b1740, 1); g.fillEllipse(160, 180, 230, 170);
  g.fillStyle(0x1a0f26, 1); g.fillTriangle(60, 90, 100, 20, 120, 100); g.fillTriangle(260, 90, 220, 20, 200, 100); // sừng
  g.fillStyle(0x3a2057, 1); g.fillEllipse(160, 120, 170, 130);
  g.fillStyle(0xff3b5c, 1); g.fillEllipse(125, 115, 36, 22); g.fillEllipse(195, 115, 36, 22);
  g.fillStyle(0xfff0a0, 1); g.fillEllipse(125, 115, 12, 16); g.fillEllipse(195, 115, 12, 16);
  g.fillStyle(0xf3e9d2, 1); for (let i = 0; i < 6; i++) g.fillTriangle(110 + i * 20, 152, 120 + i * 20, 152, 115 + i * 20, 170); // răng
  g.lineStyle(5, 0x7a4cc7, 0.8); g.strokeEllipse(160, 185, 250, 190);
  g.generateTexture('boss', 320, 300); g.destroy();
}
