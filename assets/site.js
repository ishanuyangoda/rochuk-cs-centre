// Shared behaviour for every page.
(function () {
  const menu = document.querySelector('.rk-menu');
  const links = document.querySelector('.rk-links');
  if (menu) menu.addEventListener('click', function () {
    menu.setAttribute('aria-expanded', links.classList.toggle('open'));
  });

  const toast = document.createElement('div');
  toast.className = 'rk-toast';
  toast.setAttribute('role', 'status');
  document.body.appendChild(toast);
  let timer;
  window.demoNote = function (text) {
    toast.textContent = text;
    toast.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(function () { toast.classList.remove('show'); }, 3500);
  };

  // Links that would leave the demo explain themselves instead of doing nothing.
  document.addEventListener('click', function (e) {
    const a = e.target.closest('a[data-demo]');
    if (!a) return;
    e.preventDefault();
    window.demoNote(a.dataset.demo);
  });

  // Click-only blocks (FAQ rows, tool chips) also work from the keyboard.
  document.querySelectorAll('div[onclick]').forEach(function (el) {
    el.tabIndex = 0;
    el.setAttribute('role', 'button');
  });
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('div[onclick]')) {
      e.preventDefault();
      e.target.click();
    }
  });
})();
