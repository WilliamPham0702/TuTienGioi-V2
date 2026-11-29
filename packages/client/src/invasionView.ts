import { INVASION } from '../../core/src/config';
import type { InvasionPhase, Side } from '../../core/src/game';

export interface InvasionView {
  title: string; // chữ to giữa màn hình ('' = không có)
  sub: string;
  color: string;
  dark: number; // độ đậm lớp phủ tối
  light: number; // độ sáng lớp phủ vàng
  rays: number; // hào quang
}

/** [PO 2026-11-29] Mỗi pha Ma Vực Xâm Lấn hiện gì trên màn hình. Hàm thuần, không phụ thuộc Phaser. */
export function invasionView(phase: InvasionPhase, t: number, winner: Side | null): InvasionView {
  const v: InvasionView = { title: '', sub: '', color: '#ffffff', dark: 0, light: 0, rays: 0 };
  if (phase === 'infect') return { ...v, title: 'MA VỰC XÂM LẤN', sub: 'Ma khí đang xâm chiếm Tu Tiên Giới!', color: '#d9a8ff', dark: Math.min(0.4, t * 0.2) };
  if (phase === 'form') return { ...v, title: 'MA VỰC XÂM LẤN', sub: 'Tu sĩ và Ma Vực chia hai bên dàn trận', color: '#d9a8ff', dark: 0.4 };
  if (phase === 'call') return { ...v, title: 'CHIẾN ĐẤU!', color: '#ffd23f', dark: 0.4 };
  if (phase === 'result') return winner === 'human'
    ? { ...v, title: 'TU SĨ CHIẾN THẮNG', sub: 'Chính đạo đẩy lùi Ma Vực!', color: '#fff3b0', light: 0.35, rays: 0.6 }
    : { ...v, title: 'MA VỰC CHIẾN THẮNG', sub: 'Ma khí bao trùm Tu Tiên Giới...', color: '#ff5c8a', dark: 0.68 };
  if (phase === 'bless') {
    const k = Math.min(1, t / INVASION.blessSeconds);
    return {
      ...v, title: 'TIÊN ĐẾ GIÁNG LÂM', sub: 'Ma khí tan biến, ban thưởng Tu Vi', color: '#ffe9a0',
      light: k < 0.15 ? 0.85 * (k / 0.15) : Math.max(0.14, 0.85 - (k - 0.15) * 1.6),
      rays: Math.min(0.9, k * 6) * (k > 0.8 ? Math.max(0, (1 - k) * 5) : 1),
    };
  }
  return v;
}
