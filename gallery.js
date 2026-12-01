(() => {
  const links = Array.from(document.querySelectorAll('[data-gallery]'));
  const viewer = document.querySelector('.photo-viewer');
  if (!links.length || !viewer || typeof viewer.showModal !== 'function') return;

  const image = viewer.querySelector('.viewer-image');
  const caption = viewer.querySelector('.viewer-caption');
  const count = viewer.querySelector('#viewer-count');
  let current = 0;
  let opener;

  function showPhoto(index) {
    current = (index + links.length) % links.length;
    const link = links[current];
    image.alt = link.querySelector('img').alt;
    image.src = link.href;
    caption.textContent = link.closest('figure').querySelector('figcaption p').textContent;
    count.textContent = `Photo ${current + 1} of ${links.length}`;
  }

  links.forEach((link, index) => {
    link.addEventListener('click', event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      showPhoto(index);
      viewer.showModal();
    });
  });

  viewer.querySelector('.viewer-close').addEventListener('click', () => viewer.close());
  viewer.querySelector('.viewer-prev').addEventListener('click', () => showPhoto(current - 1));
  viewer.querySelector('.viewer-next').addEventListener('click', () => showPhoto(current + 1));
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      showPhoto(current + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  viewer.addEventListener('click', event => {
    if (event.target !== viewer) return;
    const bounds = viewer.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) viewer.close();
  });
  viewer.addEventListener('close', () => opener?.focus({ preventScroll: true }));
})();
