// The Gallery lightbox. Without JavaScript, each Gallery photo links to its
// own full-screen view (see gallery.css). With it, clicks open this lightbox
// instead, which adds arrow keys, Escape and keeping focus inside.

interface Photo {
  link: HTMLAnchorElement;
  full: HTMLImageElement; // the large copy, hidden in the page until needed
  caption: string;
}

const COPIED_ATTRIBUTES = ['src', 'srcset', 'sizes', 'alt', 'width', 'height'];

function buildLightbox() {
  const dialog = document.createElement('dialog');
  dialog.className = 'lightbox';
  dialog.setAttribute('aria-label', 'Photo viewer');
  dialog.innerHTML = `
    <div class="lightbox-bar">
      <p class="lightbox-counter" aria-live="polite"></p>
      <button type="button" class="lightbox-close" aria-label="Close">×</button>
    </div>
    <div class="lightbox-stage">
      <figure class="lightbox-figure">
        <img class="lightbox-img" alt="" />
        <figcaption class="lightbox-caption"></figcaption>
      </figure>
      <button type="button" class="lightbox-prev" aria-label="Previous photo">‹</button>
      <button type="button" class="lightbox-next" aria-label="Next photo">›</button>
    </div>`;
  document.body.append(dialog);

  const get = <T extends Element>(selector: string) => dialog.querySelector<T>(selector)!;
  return {
    dialog,
    img: get<HTMLImageElement>('.lightbox-img'),
    caption: get<HTMLElement>('.lightbox-caption'),
    counter: get<HTMLElement>('.lightbox-counter'),
    close: get<HTMLButtonElement>('.lightbox-close'),
    prev: get<HTMLButtonElement>('.lightbox-prev'),
    next: get<HTMLButtonElement>('.lightbox-next'),
    stage: get<HTMLElement>('.lightbox-stage'),
  };
}

function setUpGalleries() {
  const galleries = [...document.querySelectorAll<HTMLElement>('.gallery')];
  if (galleries.length === 0) return;

  const box = buildLightbox();
  let photos: Photo[] = [];
  let current = 0;

  function show(index: number) {
    current = (index + photos.length) % photos.length;
    const { full, caption } = photos[current];
    // Clear first so the previous photo never flashes with the new caption.
    box.img.removeAttribute('srcset');
    for (const name of COPIED_ATTRIBUTES) {
      const value = full.getAttribute(name);
      if (value === null) box.img.removeAttribute(name);
      else box.img.setAttribute(name, value);
    }
    box.caption.textContent = caption;
    box.caption.hidden = caption === '';
    box.counter.textContent = `${current + 1} / ${photos.length}`;
  }

  function open(galleryPhotos: Photo[], index: number) {
    photos = galleryPhotos;
    const single = photos.length === 1;
    box.prev.hidden = single;
    box.next.hidden = single;
    show(index);
    box.dialog.showModal();
    box.close.focus();
  }

  for (const gallery of galleries) {
    const galleryPhotos: Photo[] = [];
    for (const link of gallery.querySelectorAll<HTMLAnchorElement>('.gallery-link')) {
      const view = document.getElementById(link.hash.slice(1));
      const full = view?.querySelector<HTMLImageElement>('.gallery-full');
      if (!view || !full) continue;
      galleryPhotos.push({ link, full, caption: view.querySelector('figcaption')?.textContent ?? '' });
    }
    galleryPhotos.forEach((photo, index) => {
      photo.link.addEventListener('click', (event) => {
        event.preventDefault();
        open(galleryPhotos, index);
      });
    });
  }

  box.close.addEventListener('click', () => box.dialog.close());
  box.prev.addEventListener('click', () => show(current - 1));
  box.next.addEventListener('click', () => show(current + 1));

  // A click on the dark area around the photo (not the photo or buttons) closes.
  box.dialog.addEventListener('click', (event) => {
    if (event.target === box.dialog || event.target === box.stage) box.dialog.close();
  });

  box.dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' && photos.length > 1) {
      event.preventDefault();
      show(current - 1);
    } else if (event.key === 'ArrowRight' && photos.length > 1) {
      event.preventDefault();
      show(current + 1);
    } else if (event.key === 'Tab') {
      // Keep focus on the lightbox's own buttons while it's open.
      const buttons = [box.close, box.prev, box.next].filter((b) => !b.hidden);
      const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
      const step = event.shiftKey ? -1 : 1;
      event.preventDefault();
      buttons[(at + step + buttons.length) % buttons.length].focus();
    }
  });

  // Escape closes the dialog by itself; either way, focus goes back to the
  // photo that was opened (the current one, if the visitor stepped through).
  box.dialog.addEventListener('close', () => {
    photos[current]?.link.focus();
  });
}

setUpGalleries();
