const slides = [...document.querySelectorAll('[data-slide]')];
const controls = document.querySelector('[data-controls]');
const previous = controls.querySelector('[data-previous]');
const next = controls.querySelector('[data-next]');
const nextLabel = next.querySelector('[data-next-label]');
const nextIcon = next.querySelector('[data-next-icon]');
const position = controls.querySelector('[data-position]');
const currentTitle = controls.querySelector('[data-current-title]');
let current = 0;

function showSlide(index) {
  current = index;
  const slide = slides[index];
  const last = index === slides.length - 1;

  slides.forEach((item, i) => { item.hidden = i !== index; });
  previous.disabled = index === 0;
  nextLabel.textContent = last ? 'Start over' : 'Next';
  nextIcon.textContent = last ? '↺' : '→';
  position.textContent = `${index + 1} of ${slides.length}`;
  currentTitle.textContent = `. ${slide.querySelector('h2').textContent}`;
}

function goToSlide(index) {
  if (index < 0 || index >= slides.length) return;

  showSlide(index);
  history.replaceState(null, '', `#${slides[index].id}`);
}

function slideFromHash() {
  return slides.findIndex(slide => `#${slide.id}` === location.hash);
}

previous.addEventListener('click', () => goToSlide(current - 1));
next.addEventListener('click', () => goToSlide((current + 1) % slides.length));

window.addEventListener('hashchange', () => {
  const index = slideFromHash();
  if (index !== -1) showSlide(index);
});

window.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;

  event.preventDefault();
  goToSlide(current + (event.key === 'ArrowLeft' ? -1 : 1));
});

showSlide(Math.max(0, slideFromHash()));
controls.hidden = false;
