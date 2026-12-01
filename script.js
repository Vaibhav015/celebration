(() => {
  'use strict';
  // Engagement celebration: Tuesday, 15 December 2026.
  const eventDate = new Date('2026-12-15T00:00:00+05:30');
  const $ = (s) => document.querySelector(s);
  const pad = (n) => String(n).padStart(2, '0');

  function updateCountdown() {
    const diff = eventDate.getTime() - Date.now();
    if (diff <= 0) {
      $('#countdown').innerHTML = '<p class="countdown-note">Today is the day. We can’t wait to celebrate with you.</p>';
      $('#countdown-note').textContent = '15 December 2026';
      return;
    }
    const total = Math.floor(diff / 1000);
    $('#days').textContent = pad(Math.floor(total / 86400));
    $('#hours').textContent = pad(Math.floor((total % 86400) / 3600));
    $('#minutes').textContent = pad(Math.floor((total % 3600) / 60));
    $('#seconds').textContent = pad(total % 60);
    setTimeout(updateCountdown, 1000 - (Date.now() % 1000));
  }
  updateCountdown();
})();
