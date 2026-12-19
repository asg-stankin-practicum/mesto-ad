// Валидация форм

var validationSettings;

// Отображает сообщение об ошибке под невалидным полем и добавляет соответствующие классы
const showInputError = (formElement, inputElement, errorMessage) => {
  const errorElement = formElement.querySelector(`#${inputElement.id}-error`);
  inputElement.classList.add(validationSettings.inputErrorClass);
  if (errorMessage == 'patternMismatch')
    { errorMessage = inputElement.getAttribute('data-error-message'); };
  errorElement.textContent = errorMessage;
  errorElement.classList.add(validationSettings.errorClass);
};

// Скрывает сообщение об ошибке и удаляет классы, связанные с ошибкой
const hideInputError = (formElement, inputElement) => {
  const errorElement = formElement.querySelector(`#${inputElement.id}-error`);
  inputElement.classList.remove(validationSettings.inputErrorClass);
  errorElement.classList.remove(validationSettings.errorClass);
  errorElement.textContent = '';
};

// Проверяет валидность конкретного поля.
const checkInputValidity = (formElement, inputElement) => {
  console.log('checkInputValidity');
  if (!inputElement.validity.valid) {
    var errMessage = inputElement.validationMessage;
    if (inputElement.validity.patternMismatch) { errMessage = 'patternMismatch'; };
    showInputError(formElement, inputElement, errMessage);
    console.log(inputElement.validity);
    console.log(inputElement.validationMessage);
  } else {
    hideInputError(formElement, inputElement);
  }
};

// Возвращает значение true, если хотя бы одно поле формы не прошло валидацию
const hasInvalidInput = (inputList) => {
  return inputList.some((inputElement) => { return !inputElement.validity.valid; });
};

// Делает кнопку формы неактивной
const disableSubmitButton = (buttonElement) => {
    buttonElement.classList.add(validationSettings.inactiveButtonClass);
    buttonElement.disabled = true;
};

// Включает кнопку формы
const enableSubmitButton = (buttonElement) => {
    buttonElement.classList.remove(validationSettings.inactiveButtonClass);
    buttonElement.disabled = false;
};

// Включает или отключает кнопку формы в зависимости от валидности всех полей
const toggleButtonState = (inputList, buttonElement) => {
    if (hasInvalidInput(inputList))
        disableSubmitButton(buttonElement);
    else
        enableSubmitButton(buttonElement);
};

// Добавляет обработчики события input для всех полей формы
const setEventListeners = (formElement) => {
    const inputList = Array.from(formElement.querySelectorAll(validationSettings.inputSelector));
    const buttonElement = formElement.querySelector(validationSettings.submitButtonSelector);
    inputList.forEach((inputElement) => {
        inputElement.addEventListener('input', function () {
          checkInputValidity(formElement, inputElement);
          toggleButtonState(inputList, buttonElement);
        });
    });
};

// Очищает ошибки валидации формы и делает кнопку неактивной
export const clearValidation = (formElement, settings) => {
  const inputList = Array.from(formElement.querySelectorAll(validationSettings.inputSelector));
  const buttonElement = formElement.querySelector(validationSettings.submitButtonSelector);
  inputList.forEach((inputElement) => {
    hideInputError(formElement, inputElement);
  });
  disableSubmitButton(buttonElement);
};

// Отвечает за включение валидации всех форм
export const enableValidation = (settings) => {
    validationSettings = settings;
    var formList = Array.from(document.querySelectorAll(validationSettings.formSelector));
    formList.forEach((formElement) => {
        formElement.addEventListener('submit', (evt) => {
            evt.preventDefault();
        });
        setEventListeners(formElement);
    });
};
