const template = document.querySelector('#card-template').content.querySelector('.card');

export function createCard(data, userId, handlers) {
  const card = template.cloneNode(true);
  const image = card.querySelector('.card__image');
  const like = card.querySelector('.card__like-button');
  const count = card.querySelector('.card__like-count');
  const remove = card.querySelector('.card__control-button_type_delete');
  const info = card.querySelector('.card__control-button_type_info');
  image.src = data.link;
  image.alt = data.name;
  card.querySelector('.card__title').textContent = data.name;
  card.querySelector('.card__open').addEventListener('click', () => handlers.preview(data));

  function renderLikes(likes) {
    like.setAttribute('aria-pressed', likes.some(person => person._id === userId));
    count.textContent = likes.length;
    like.setAttribute('aria-label', 'Нравится: ' + likes.length);
  }

  function listen(button, action) {
    button.addEventListener('click', async () => {
      button.disabled = true;
      try {
        await action();
      } catch (error) {
        handlers.error(error);
      } finally {
        button.disabled = false;
      }
    });
  }

  renderLikes(data.likes);
  listen(info, () => handlers.info(data._id));
  listen(like, async () => {
    const updated = await handlers.like(data._id, like.getAttribute('aria-pressed') === 'true');
    renderLikes(updated.likes);
  });
  if (userId === data.owner._id) {
    listen(remove, async () => {
      await handlers.remove(data._id);
      card.remove();
    });
  } else remove.remove();
  return card;
}
