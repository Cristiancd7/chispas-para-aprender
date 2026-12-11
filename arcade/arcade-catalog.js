(() => {
  const group = document.querySelector('.language-tabs');
  const cards = [...document.querySelectorAll('[data-language]')];
  const count = document.querySelector('#arcade-count');
  if (!group || !count || !cards.length) return;
  group.hidden = false;
  group.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-arcade-lang]');
    if (!button) return;
    const language = button.dataset.arcadeLang;
    group.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
    cards.forEach((card) => {card.hidden = language !== 'all' && card.dataset.language !== language;});
    const total = cards.filter((card) => !card.hidden).length;
    count.textContent = total + (total === 1 ? ' juego disponible' : ' juegos disponibles');
  });
})();
