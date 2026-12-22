// Валидация форм

// Отображает сообщение об ошибке под невалидным полем и добавляет соответствующие классы
const showInputError = (formElement, inputElement, errorMessage, validationSettings) => {
  const errorElement = formElement.querySelector(`#${inputElement.id}-error`);
  inputElement.classList.add(validationSettings.inputErrorClass);
  if (errorMessage == 'patternMismatch')
    { errorMessage = inputElement.getAttribute('data-error-message'); };
  errorElement.textContent = errorMessage;
  errorElement.classList.add(validationSettings.errorClass);
};

// Скрывает сообщение об ошибке и удаляет классы, связанные с ошибкой
const hideInputError = (formElement, inputElement, validationSettings) => {
  const errorElement = formElement.querySelector(`#${inputElement.id}-error`);
  inputElement.classList.remove(validationSettings.inputErrorClass);
  errorElement.classList.remove(validationSettings.errorClass);
  errorElement.textContent = '';
};

// Проверяет валидность конкретного поля.
const checkInputValidity = (formElement, inputElement, validationSettings) => {
  if (!inputElement.validity.valid) {
    var errMessage = inputElement.validationMessage;
    if (inputElement.validity.patternMismatch) { errMessage = 'patternMismatch'; };
    showInputError(formElement, inputElement, errMessage), validationSettings;
  } else {
    hideInputError(formElement, inputElement, validationSettings);
  }
};

// Возвращает значение true, если хотя бы одно поле формы не прошло валидацию
const hasInvalidInput = (inputList) => {
  return inputList.some((inputElement) => { return !inputElement.validity.valid; });
};

// Делает кнопку формы неактивной
export const disableSubmitButton = (buttonElement, validationSettings) => {
  buttonElement.classList.add(validationSettings.inactiveButtonClass);
  buttonElement.disabled = true;
};

// Включает кнопку формы
const enableSubmitButton = (buttonElement, validationSettings) => {
    buttonElement.classList.remove(validationSettings.inactiveButtonClass);
    buttonElement.disabled = false;
};

// Включает или отключает кнопку формы в зависимости от валидности всех полей
const toggleButtonState = (inputList, buttonElement, validationSettings) => {
    if (hasInvalidInput(inputList))
        disableSubmitButton(buttonElement, validationSettings);
    else
        enableSubmitButton(buttonElement, validationSettings);
};

// Добавляет обработчики события input для всех полей формы
const setEventListeners = (formElement, validationSettings) => {
    const inputList = Array.from(formElement.querySelectorAll(validationSettings.inputSelector));
    const buttonElement = formElement.querySelector(validationSettings.submitButtonSelector);
    inputList.forEach((inputElement) => {
        inputElement.addEventListener('input', function () {
          checkInputValidity(formElement, inputElement, validationSettings);
          toggleButtonState(inputList, buttonElement, validationSettings);
        });
    });
};

// Очищает ошибки валидации формы и делает кнопку неактивной
export const clearValidation = (formElement, validationSettings) => {
  const inputList = Array.from(formElement.querySelectorAll(validationSettings.inputSelector));
  const buttonElement = formElement.querySelector(validationSettings.submitButtonSelector);
  inputList.forEach((inputElement) => {
    hideInputError(formElement, inputElement, validationSettings);
  });
  disableSubmitButton(buttonElement, validationSettings);
};

// Отвечает за включение валидации всех форм
export const enableValidation = (validationSettings) => {
    const formList = Array.from(document.querySelectorAll(validationSettings.formSelector));
    formList.forEach((formElement) => setEventListeners(formElement, validationSettings) );
};
