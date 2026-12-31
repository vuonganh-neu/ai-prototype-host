// Nội dung Về tôi mở nổi tại chỗ, không cần modal.
const aboutCards = [...document.querySelectorAll('.about-card')];
function closeAbout(card) {
  card.open = false;
  card.parentElement.classList.remove('is-open');
}
for (const card of aboutCards) {
  card.addEventListener('toggle', () => {
    card.parentElement.classList.toggle('is-open', card.open);
    if (card.open) for (const other of aboutCards) if (other !== card) closeAbout(other);
  });
  card.addEventListener('pointerleave', (event) => {
    if (event.pointerType === 'mouse' && card.open) closeAbout(card);
  });
  card.addEventListener('focusout', () => {
    requestAnimationFrame(() => {
      if (card.open && !card.contains(document.activeElement)) closeAbout(card);
    });
  });
  card.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && card.open) {
      event.preventDefault();
      closeAbout(card);
      card.querySelector('summary').focus();
    }
  });
}
document.addEventListener('pointerdown', (event) => {
  for (const card of aboutCards) if (card.open && !card.contains(event.target)) closeAbout(card);
});
