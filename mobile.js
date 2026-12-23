(() => {
  // Combat actions already fire on pointerdown. Cancel WebKit's
  // synthetic taps only here, preserving clicks on menus and pause.
  const fight = document.getElementById('gameScreen');
  function preventGesture(event) {
    if (event.cancelable && event.target.closest('#game, .touch-controls')) {
      event.preventDefault();
    }
  }
  for (const type of ['touchend', 'dblclick', 'gesturestart']) {
    fight.addEventListener(type, preventGesture, {capture: true, passive: false});
  }

  const install = document.getElementById('installGame');
  const standalone = matchMedia('(display-mode: standalone)');
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let pending;
  let installed = false;
  function refresh() {
    install.hidden = installed || standalone.matches || navigator.standalone ||
      !(apple || /Android/.test(navigator.userAgent));
  }
  window.addEventListener('beforeinstallprompt', event => {
    if (install.hidden) return;
    event.preventDefault();
    pending = event;
  });
  window.addEventListener('appinstalled', () => {
    installed = true;
    pending = null;
    refresh();
  });
  install.addEventListener('click', async () => {
    if (pending) {
      const request = pending;
      pending = null;
      try {
        await request.prompt();
        return;
      } catch { /* Browser menu is still available. */ }
    }
    alert(apple
      ? 'Tocá Compartir → Agregar a la pantalla principal. Si aparece «Abrir como app web», activalo y tocá Agregar.'
      : 'En Chrome, tocá ⋮ → Instalar y crear acceso directo → Instalar. En algunas versiones figura como «Agregar a la pantalla principal».');
  });
  refresh();
})();