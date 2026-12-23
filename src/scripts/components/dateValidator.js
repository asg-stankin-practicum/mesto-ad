/* Проверка даты не из будущего и возраст >= 14 лет. */

export const checkInputDateValidity = (formElement, inputElement, submitButton, validationSettings) => {
  if (inputElement.validity.valid) {
    const input = inputElement.value;
    const date = new Date (input.slice(-4)+"-"+input.slice(3,5)+"-"+input.slice(0,2));
    const dateNow = new Date();
    const diffYears = Math.floor((dateNow - date) / (1000 * 60 * 60 * 24 * 365))
    if (diffYears < 14) {

      const errorElement = formElement.querySelector(`#${inputElement.id}-error`);
      inputElement.classList.add(validationSettings.inputErrorClass);
      errorElement.textContent = "Пользователь должен быть старше 14";
      errorElement.classList.add(validationSettings.errorClass);
      submitButton.classList.add(validationSettings.inactiveButtonClass);
      submitButton.disabled = true;
      return false;
    };
    return true;
  };
};