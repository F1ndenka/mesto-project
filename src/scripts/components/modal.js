export function openModalWindow(popup) {
  popup.showModal();
}

export function closeModalWindow(popup) {
  popup.close();
}

export function setupModals() {
  document.querySelectorAll('.popup').forEach(popup => {
    popup.querySelector('.popup__close').addEventListener('click', () => closeModalWindow(popup));
    popup.addEventListener('click', event => {
      if (event.target !== popup) return;
      const rect = popup.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom) closeModalWindow(popup);
    });
  });
}
