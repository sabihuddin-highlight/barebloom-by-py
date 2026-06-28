/* BAREBLOOM mega-nav — accessible disclosure for the "shop" panel.
   Enhances the CSS :hover behavior with a real keyboard/AT toggle:
   - "shop" is a <button aria-expanded aria-controls> (see goop-mega-nav.liquid)
   - Enter/Space toggles the panel; Escape closes and returns focus to the button
   - tabbing focus out of the item, or clicking outside, closes it
   Mouse hover still opens the panel via CSS; this only manages the keyboard/state path. */
(function () {
  function init() {
    var nav = document.querySelector('.goop-nav');
    if (!nav) return;

    var btn = nav.querySelector('.goop-nav__link[aria-controls]');
    if (!btn) return;

    var item = btn.closest('.goop-nav__item');
    var panel = document.getElementById(btn.getAttribute('aria-controls'));
    if (!item || !panel) return;

    function open() {
      item.classList.add('is-open');
      btn.setAttribute('aria-expanded', 'true');
    }
    function close() {
      item.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
    }

    btn.addEventListener('click', function () {
      if (item.classList.contains('is-open')) close();
      else open();
    });

    // Escape closes the panel and returns focus to the trigger.
    item.addEventListener('keydown', function (e) {
      if ((e.key === 'Escape' || e.key === 'Esc') && item.classList.contains('is-open')) {
        close();
        btn.focus();
      }
    });

    // Closing when keyboard focus leaves the whole item (e.g. tabbing past the last link).
    item.addEventListener('focusout', function () {
      window.requestAnimationFrame(function () {
        if (!item.contains(document.activeElement)) close();
      });
    });

    // Clicking anywhere outside the item closes an open panel.
    document.addEventListener('click', function (e) {
      if (item.classList.contains('is-open') && !item.contains(e.target)) close();
    });
  }

  if (document.readyState !== 'loading') init();
  else document.addEventListener('DOMContentLoaded', init);
})();
