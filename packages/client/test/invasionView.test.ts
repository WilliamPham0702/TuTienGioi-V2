import { describe, expect, it } from 'vitest';
import { invasionView } from '../src/invasionView';

describe('Màn hình sự kiện Ma Vực Xâm Lấn', () => {
  it('thông báo sự kiện: màn hình tối, chữ to đúng tên', () => {
    const v = invasionView('infect', 3, null);
    expect(v.title).toBe('MA VỰC XÂM LẤN');
    expect(v.dark).toBeGreaterThan(0.25);
    expect(v.light).toBe(0);
  });
  it('dàn trận vẫn tối; chữ CHIẾN ĐẤU hiện to', () => {
    expect(invasionView('form', 1, null).dark).toBeGreaterThan(0.25);
    const c = invasionView('call', 1, null);
    expect(c.title).toBe('CHIẾN ĐẤU!');
    expect(c.dark).toBeGreaterThan(0.25);
  });
  it('sau chữ CHIẾN ĐẤU màn hình trở về bình thường', () => {
    const b = invasionView('battle', 1, null);
    expect([b.title, b.dark, b.light, b.rays]).toEqual(['', 0, 0, 0]);
  });
  it('Tu sĩ thắng: thông báo tươi sáng', () => {
    const r = invasionView('result', 1, 'human');
    expect(r.title).toBe('TU SĨ CHIẾN THẮNG');
    expect(r.light).toBeGreaterThan(0.2);
    expect(r.dark).toBe(0);
  });
  it('Ma Vực thắng: thông báo tối tăm', () => {
    const r = invasionView('result', 1, 'demon');
    expect(r.title).toBe('MA VỰC CHIẾN THẮNG');
    expect(r.dark).toBeGreaterThan(0.5);
    expect(r.light).toBe(0);
  });
  it('sau cùng mới tới Tiên Đế Giáng Lâm, rực sáng', () => {
    const b = invasionView('bless', 1.2, 'demon');
    expect(b.title).toBe('TIÊN ĐẾ GIÁNG LÂM');
    expect(b.light).toBeGreaterThan(0.2);
    expect(b.rays).toBeGreaterThan(0.5);
    expect(b.dark).toBe(0);
  });
});
