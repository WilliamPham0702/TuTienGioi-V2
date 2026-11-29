/**
 * Nút xem thử cho PO: bật tay Boss hoặc Ma Vực Sâm Lấn. Chỉ là một nút nhỏ ở mép phải dưới, bấm mới mở
 * (nguyên tắc "game là chính"). Không phải tính năng cho người xem LIVE: ẩn bằng ?test=0.
 */
export type TestEvent = 'boss' | 'invasion';

export interface TestPanelApi {
  trigger(kind: TestEvent): boolean;
  busy(): boolean;
}

const BTN = 'font:600 12px system-ui,sans-serif;color:#fff;background:rgba(7,11,22,.72);border:1px solid rgba(191,243,255,.4);border-radius:14px;padding:7px 12px;cursor:pointer;touch-action:manipulation';

export function mountTestPanel(api: TestPanelApi, root: HTMLElement = document.body) {
  const box = document.createElement('div');
  box.id = 'testpanel';
  box.style.cssText = 'position:fixed;right:calc(8px + env(safe-area-inset-right));bottom:calc(8px + env(safe-area-inset-bottom));z-index:10;display:flex;flex-direction:column;align-items:flex-end;gap:6px';
  const button = (label: string) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = label; b.style.cssText = BTN;
    return b;
  };
  const menu = document.createElement('div');
  menu.style.cssText = 'display:none;flex-direction:column;align-items:flex-end;gap:6px';
  const note = document.createElement('div');
  note.style.cssText = 'display:none;font:12px system-ui,sans-serif;color:#ffe9a8;background:rgba(7,11,22,.72);border-radius:10px;padding:5px 10px;max-width:220px;text-align:right';
  const toggle = button('Thử sự kiện');
  let open = false, noteTimer = 0;
  const setOpen = (v: boolean) => { open = v; menu.style.display = v ? 'flex' : 'none'; };
  const say = (text: string) => {
    note.textContent = text; note.style.display = 'block';
    window.clearTimeout(noteTimer);
    noteTimer = window.setTimeout(() => { note.style.display = 'none'; }, 2500);
  };
  const add = (label: string, kind: TestEvent) => {
    const b = button(label);
    b.dataset.event = kind;
    b.onclick = () => {
      setOpen(false);
      if (api.trigger(kind)) note.style.display = 'none';
      else say(api.busy() ? 'Đang có sự kiện, chờ xong đã' : 'Chưa đủ người, thử lại sau ít giây');
    };
    menu.appendChild(b);
  };
  add('Gọi Boss', 'boss');
  add('Ma Vực Sâm Lấn', 'invasion');
  toggle.onclick = () => setOpen(!open);
  box.append(note, menu, toggle);
  root.appendChild(box);
}
