"use strict";
// ---------- мини-кнопки: полный экран и панель чит-кодов ----------
(function () {
  const root = document.documentElement, stage = document.getElementById("stage");
  const el = (tag, cls, text) => { const e = document.createElement(tag); e.className = cls; if (text) e.textContent = text; return e; };
  // кнопка не забирает фокус, чтобы пробел в игре не нажимал её повторно
  const btn = (cls, text, label, fn) => {
    const b = el("button", cls, text); b.type = "button"; b.setAttribute("aria-label", label);
    b.addEventListener("pointerdown", e => e.preventDefault());
    b.addEventListener("click", () => { initAudio(); fn(); b.blur(); });
    return b;
  };

  // --- полный экран ---
  const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
  function setFs(on) { root.classList.toggle("fs", on); fitStage(); }
  function toggleFs() {
    if (root.classList.contains("fs")) {
      if (fsEl()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      setFs(false); return;
    }
    setFs(true);
    const req = root.requestFullscreen || root.webkitRequestFullscreen;
    const fail = () => { if (TM) toast("Браузер не даёт полный экран. Добавь игру на экран «Домой».", 5); };
    if (!req) { fail(); return; }
    Promise.resolve(req.call(root)).then(() => {
      if (TM && screen.orientation && screen.orientation.lock) screen.orientation.lock("landscape").catch(() => {});
    }).catch(fail);
  }
  for (const ev of ["fullscreenchange", "webkitfullscreenchange"]) document.addEventListener(ev, () => setFs(!!fsEl()));

  // --- панель кода ---
  let code = "";
  const panel = el("div", "cheat"), box = el("div", "cheat-box"), screenEl = el("div", "cheat-screen"), pad = el("div", "cheat-pad");
  panel.hidden = true;
  const show = msg => { screenEl.textContent = msg || code || "Введи код"; };
  function openPanel(open) {
    panel.hidden = !open; G.panel = open; code = ""; show();
    for (const k in input.down) input.down[k] = false;
    input.pressed = {};
  }
  function type(d) { if (code.length < 8) code += d; show(); }
  function erase() { code = code.slice(0, -1); show(); }
  function submit() {
    const c = code.replace("-", "");
    if (c !== "1133" && c !== "7777") { code = ""; show("Неверный код"); return; }
    if (G.state === "title" || G.state === "win") newGame();
    if (G.state !== "play") { show("Подожди возрождения"); return; }
    openPanel(false); toggleArmor(c === "7777" ? "pony" : "exo");
  }
  for (const k of ["1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0", "OK"])
    pad.append(btn("cheat-key", k, k === "⌫" ? "Стереть" : k, () => k === "OK" ? submit() : k === "⌫" ? erase() : type(k)));
  box.append(screenEl, pad, btn("cheat-close", "Закрыть", "Закрыть", () => openPanel(false)));
  panel.append(box);

  const bar = el("div", "minibar");
  bar.append(btn("mini", "⛶", "Полный экран", toggleFs), btn("mini", "⌨", "Чит-код", () => openPanel(panel.hidden)));
  stage.append(bar, panel);

  // пока панель открыта, клавиши идут в неё, а не в игру
  addEventListener("keydown", e => {
    if (panel.hidden) return;
    e.stopImmediatePropagation(); e.preventDefault();
    if (/^[0-9-]$/.test(e.key)) type(e.key);
    else if (e.key === "Backspace") erase();
    else if (e.key === "Enter" && !e.repeat) submit();
    else if (e.key === "Escape") openPanel(false);
  }, true);
})();
