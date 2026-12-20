function showInputError(input, config) {
  input.classList.add(config.inputErrorClass);
  input.setAttribute('aria-invalid', 'true');
  input.parentElement.querySelector(config.errorSelector).textContent = input.validationMessage;
}

function hideInputError(input, config) {
  input.classList.remove(config.inputErrorClass);
  input.removeAttribute('aria-invalid');
  input.parentElement.querySelector(config.errorSelector).textContent = '';
}

function checkInputValidity(input, config) {
  input.setCustomValidity('');
  if (input.value && !input.value.trim()) input.setCustomValidity('Введите текст');
  if (input.validity.patternMismatch) {
    input.setCustomValidity(input.type === 'url' ? 'Введите ссылку с http:// или https://' :
      'Разрешены только латинские, кириллические буквы, знаки дефиса и пробелы');
  }
  if (input.validity.valid) hideInputError(input, config);
  else showInputError(input, config);
}

const hasInvalidInput = inputs => inputs.some(input => !input.validity.valid);

function disableSubmitButton(button, config) {
  button.disabled = true;
  button.classList.add(config.inactiveButtonClass);
}

function enableSubmitButton(button, config) {
  button.disabled = false;
  button.classList.remove(config.inactiveButtonClass);
}

function toggleButtonState(inputs, button, config) {
  if (hasInvalidInput(inputs)) disableSubmitButton(button, config);
  else enableSubmitButton(button, config);
}

function setEventListeners(form, config) {
  const inputs = Array.from(form.querySelectorAll(config.inputSelector));
  const button = form.querySelector(config.submitButtonSelector);
  inputs.forEach(input => input.addEventListener('input', () => {
    checkInputValidity(input, config);
    if (!form.hasAttribute('aria-busy')) toggleButtonState(inputs, button, config);
  }));
  disableSubmitButton(button, config);
}

export function clearValidation(form, config) {
  form.querySelectorAll(config.inputSelector).forEach(input => {
    input.setCustomValidity('');
    hideInputError(input, config);
  });
  disableSubmitButton(form.querySelector(config.submitButtonSelector), config);
}

export function enableValidation(config) {
  document.querySelectorAll(config.formSelector).forEach(form => setEventListeners(form, config));
}
