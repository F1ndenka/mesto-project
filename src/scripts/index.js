import * as api from './components/api.js';
import { createCard } from './components/card.js';
import { openModalWindow, closeModalWindow, setupModals } from './components/modal.js';
import { clearValidation, enableValidation } from './components/validation.js';

const list = document.querySelector('.places__list');
const status = document.querySelector('.content__status');
const profile = document.querySelector('.profile');
const infoPopup = document.querySelector('.popup_type_info');
const imagePopup = document.querySelector('.popup_type_image');
const { edit, avatar, newCard } = document.forms;
const profileTitle = profile.querySelector('.profile__title');
const profileDescription = profile.querySelector('.profile__description');
const profileImage = profile.querySelector('.profile__image');
const previewImage = imagePopup.querySelector('.popup__image');
const caption = imagePopup.querySelector('.popup__caption');
const infoList = infoPopup.querySelector('.popup__info');
const likesTitle = infoPopup.querySelector('.popup__text');
const usersList = infoPopup.querySelector('.popup__list');
const rowTemplate = document.querySelector('#popup-info-definition-template');
const userTemplate = document.querySelector('#popup-info-user-preview-template');
let userId;

const settings = {
  formSelector: '.popup__form',
  inputSelector: '.popup__input',
  submitButtonSelector: '.popup__button',
  errorSelector: '.popup__error',
  inputErrorClass: 'popup__input_invalid',
  inactiveButtonClass: 'popup__button_disabled'
};

function showError(error) {
  status.textContent = 'Не удалось выполнить запрос. ' + error.message;
}

function renderUser(user) {
  profileTitle.textContent = user.name;
  profileDescription.textContent = user.about;
  profileImage.src = user.avatar;
}

function preview(card) {
  previewImage.src = card.link;
  previewImage.alt = card.name;
  caption.textContent = card.name;
  openModalWindow(imagePopup);
}

function createInfoString(title, value) {
  const row = rowTemplate.content.cloneNode(true);
  row.querySelector('dt').textContent = title;
  const description = row.querySelector('dd');
  description.textContent = value;
  description.title = value;
  return row;
}

function createUserPreview(person) {
  const item = userTemplate.content.firstElementChild.cloneNode(true);
  item.textContent = person.name;
  item.title = person.name;
  return item;
}

async function showCardInfo(id) {
  const cards = await api.getCards();
  const card = cards.find(item => item._id === id);
  if (!card) throw new Error('Карточка больше не доступна');
  const date = new Date(card.createdAt).toLocaleDateString('ru-RU', { dateStyle: 'long' });
  infoList.replaceChildren(
    createInfoString('Описание:', card.name),
    createInfoString('Дата создания:', date),
    createInfoString('Владелец:', card.owner.name),
    createInfoString('Количество лайков:', card.likes.length)
  );
  likesTitle.textContent = card.likes.length ? 'Лайкнули:' : 'Пока нет лайков';
  usersList.replaceChildren(...card.likes.map(createUserPreview));
  openModalWindow(infoPopup);
}

function makeCard(card) {
  return createCard(card, userId, {
    preview, info: showCardInfo, like: api.changeLike, remove: api.deleteCard, error: showError
  });
}

function openForm(form) {
  form.reset();
  clearValidation(form, settings);
  openModalWindow(form.closest('dialog'));
}

profile.querySelector('.profile__edit-button').addEventListener('click', () => {
  openForm(edit);
  edit.elements.namedItem('name').value = profileTitle.textContent;
  edit.elements.description.value = profileDescription.textContent;
});

profile.querySelector('.profile__avatar').addEventListener('click', () => {
  openForm(avatar);
});

profile.querySelector('.profile__add-button').addEventListener('click', () => {
  openForm(newCard);
});

async function saveProfile() {
  const name = edit.elements.namedItem('name').value;
  const about = edit.elements.description.value;
  const user = await api.editUser(name, about);
  renderUser(user);
}

async function saveAvatar() {
  const user = await api.editAvatar(avatar.elements.avatar.value);
  renderUser(user);
}

async function saveCard() {
  const title = newCard.elements.title.value;
  const link = newCard.elements.url.value;
  const card = await api.addCard(title, link);
  list.prepend(makeCard(card));
}

function handleSubmit(form, save) {
  const button = form.querySelector(settings.submitButtonSelector);
  const popup = form.closest('dialog');
  const buttonText = button.textContent;
  const formError = form.querySelector('.popup__form-error');
  let version = 0;
  let edited = false;

  form.addEventListener('reset', () => {
    version++;
    formError.textContent = '';
    edited = false;
  });
  form.addEventListener('input', () => {
    version++;
    edited = true;
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled || !form.checkValidity()) return;
    formError.textContent = '';
    const submittedVersion = version;
    button.disabled = true;
    button.classList.add(settings.inactiveButtonClass);
    form.setAttribute('aria-busy', 'true');
    button.textContent = form === newCard ? 'Создание...' : 'Сохранение...';
    try {
      await save();
      if (version === submittedVersion && popup.open) closeModalWindow(popup);
    } catch (error) {
      if (version === submittedVersion && popup.open) {
        formError.textContent = error.message;
      } else {
        showError(error);
      }
    } finally {
      form.removeAttribute('aria-busy');
      button.textContent = buttonText;
      button.disabled = !edited || !form.checkValidity();
      button.classList.toggle(settings.inactiveButtonClass, button.disabled);
    }
  });
}

setupModals();
enableValidation(settings);
handleSubmit(edit, saveProfile);
handleSubmit(avatar, saveAvatar);
handleSubmit(newCard, saveCard);

profile.hidden = true;
Promise.all([api.getUser(), api.getCards()])
  .then(([user, cards]) => {
    userId = user._id;
    renderUser(user);
    list.replaceChildren(...cards.map(makeCard));
    profile.hidden = false;
    status.textContent = '';
  })
  .catch(showError);
