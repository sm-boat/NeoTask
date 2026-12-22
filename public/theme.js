// Applies the saved appearance before the first paint, so the page never flashes the wrong theme.
(function () {
  try {
    var pref = localStorage.getItem('neotask-theme') || 'light';
    var dark = pref === 'dark' || (pref === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', dark);
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#000000' : '#F5F5F7');
  } catch (e) {}
})();
