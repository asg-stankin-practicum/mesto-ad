/*
  Файл index.js является точкой входа в наше приложение
  и только он должен содержать логику инициализации нашего приложения
  используя при этом импорты из других файлов

  Из index.js не допускается что то экспортировать
*/

import { createCardElement, deleteCard, likeCard, updateLikeCount } from "./components/card.js";
import { openModalWindow, closeModalWindow, setCloseModalWindowEventListeners } from "./components/modal.js";
import { enableValidation, clearValidation, disableSubmitButton } from "./components/validation.js"; // Валидация
import {
  getUserInfo,
  getCardList,
  setUserInfo,
  setUserAvatar,
  postNewCard,
  removeCard,
  changeLikeCardStatus
  } from "./components/api.js";

// DOM узлы
const placesWrap = document.querySelector(".places__list");
const profileFormModalWindow = document.querySelector(".popup_type_edit");
const profileForm = profileFormModalWindow.querySelector(".popup__form");
const profileTitleInput = profileForm.querySelector(".popup__input_type_name");
const profileDescriptionInput = profileForm.querySelector(".popup__input_type_description");

const cardFormModalWindow = document.querySelector(".popup_type_new-card");
const cardForm = cardFormModalWindow.querySelector(".popup__form");
const cardNameInput = cardForm.querySelector(".popup__input_type_card-name");
const cardLinkInput = cardForm.querySelector(".popup__input_type_url");

const imageModalWindow = document.querySelector(".popup_type_image");
const imageElement = imageModalWindow.querySelector(".popup__image");
const imageCaption = imageModalWindow.querySelector(".popup__caption");

const openProfileFormButton = document.querySelector(".profile__edit-button");
const openCardFormButton = document.querySelector(".profile__add-button");
const openStatsButton = document.querySelector('.header__logo');

const profileTitle = document.querySelector(".profile__title");
const profileDescription = document.querySelector(".profile__description");
const profileAvatar = document.querySelector(".profile__image");

const avatarFormModalWindow = document.querySelector(".popup_type_edit-avatar");
const avatarForm = avatarFormModalWindow.querySelector(".popup__form");
const avatarInput = avatarForm.querySelector(".popup__input");

const cardRemoveModalWindow = document.querySelector(".popup_type_remove-card");
const cardRemoveForm = cardRemoveModalWindow.querySelector(".popup__form");

const statsModalWindow = document.querySelector('.popup_type_info');

const createStatDefinition = ( term, description ) => {
  const statDefinition = document.getElementById("popup-info-definition-template")
    .content.querySelector(".popup__info-item").cloneNode(true);
  const statTerm = statDefinition.querySelector(".popup__info-term");
  const statDescription = statDefinition.querySelector(".popup__info-description");
  statTerm.textContent = term;
  statDescription.textContent = description;
  return statDefinition;
};

const createStatPreview = ( preview ) => {
  const statPreview = document.getElementById("popup-info-user-preview-template")
    .content.querySelector(".popup__list-item").cloneNode(true);
  statPreview.textContent = preview;
  return statPreview;
};

// Создание объекта с настройками валидации
const validationSettings = {
    formSelector: ".popup__form",
    inputSelector: ".popup__input",
    submitButtonSelector: ".popup__button",
    inactiveButtonClass: "popup__button_disabled",
    inputErrorClass: "popup__input_type_error",
    errorClass: "popup__error_visible",
};

const handleDelition = (card) => {
  const markedCards = placesWrap.querySelectorAll('.card_marked');
  markedCards.forEach((oldMarkedCard) => { oldMarkedCard.classList.remove('card_marked') });
  card.classList.add('card_marked');
  const submitButton = cardRemoveForm.querySelector(".popup__button");
  submitButton.textContent = 'Да';
  submitButton.removeAttribute("disabled");
  submitButton.classList.remove("popup__button_disabled");

  openModalWindow(cardRemoveModalWindow);
};

const handlePreviewPicture = ({ name, link }) => {
  imageElement.src = link;
  imageElement.alt = name;
  imageCaption.textContent = name;
  openModalWindow(imageModalWindow);
};

const handleProfileFormSubmit = (evt) => {
  evt.preventDefault();
  const submitButton = profileForm.querySelector('.popup__button');
  submitButton.textContent = 'Сохранение...';
  disableSubmitButton(submitButton);
  setUserInfo({
    name: profileTitleInput.value,
    about: profileDescriptionInput.value,
  })

  .then((userData) => {
      // Код отвечающий за обновление данных на странице
      profileTitle.textContent = userData.name;
      profileDescription.textContent = userData.about;
      closeModalWindow(profileFormModalWindow);
  })

  .catch((err) => {
      console.log(err);
  });

};

const handleAvatarFromSubmit = (evt) => {
  evt.preventDefault();
  const submitButton = avatarForm.querySelector('.popup__button');
  submitButton.textContent = 'Сохранение...';
  disableSubmitButton(submitButton);
  setUserAvatar({
    avatarUrl: avatarInput.value,
  })

  .then((userData) => {
      // Код отвечающий за обновление данных на странице
      profileAvatar.style.backgroundImage =  `url(${userData.avatar})`;
      closeModalWindow(avatarFormModalWindow);
  })

  .catch((err) => {
      console.log(err);
  });

};

const handleCardFormSubmit = (evt) => {
  evt.preventDefault();
  const submitButton = cardForm.querySelector('.popup__button');
  submitButton.textContent = 'Создание...';
  disableSubmitButton(submitButton);

  postNewCard({
        name: cardNameInput.value,
        link: cardLinkInput.value,
  })

  .then((newCardData) => {
      // Код отвечающий за обновление данных на странице
      
      placesWrap.prepend(
        createCardElement(
          {
            name: cardNameInput.value,
            link: cardLinkInput.value,
          },
          {
            onPreviewPicture: handlePreviewPicture,
            onLikeIcon: likeCard,
            onDeleteCard: false,
          }
        )
      );

    closeModalWindow(cardFormModalWindow);

    const newCard = placesWrap.querySelector('.places__item:first-child');
    const deleteButton =  newCard.querySelector('.card__control-button_type_delete');
    const likeCounter = newCard.querySelector('.card__like-count');
    const likeButton = newCard.querySelector('.card__like-button');

    newCard.id = newCardData._id;

    deleteButton.addEventListener("click", () => { handleDelition(newCard) });
    updateLikeCount(likeCounter, 0);

    likeButton.addEventListener("click", () => {
      changeLikeCardStatus({
        "cardID": newCardData._id,
        "isLiked": !likeButton.classList.contains('card__like-button_is-active')
      })
        .then((updCardData) => {
          updateLikeCount(likeCounter, updCardData.likes.length);
        })
        .catch((err) => {
          console.log(err); // В случае возникновения ошибки выводим её в консоль
        });
    });

  })

  .catch((err) => {
      console.log(err);
  });
  
};

const handleCardRemovalFromSubmit = (evt) => {
  evt.preventDefault();
  console.log('qwe');
  const submitButton = cardRemoveForm.querySelector('.popup__button');
  submitButton.textContent = 'Удаление...';
  disableSubmitButton(submitButton);
  const markedCard = placesWrap.querySelector('.card_marked');
  delCard({ "cardID": markedCard.id })
  .then(() => {
    deleteCard(markedCard);
    closeModalWindow(cardRemoveModalWindow);
  });
};

async function formulateStats() {
  let stats;
  await getCardList()
  .then((cards) => {
    let uniquePosters = [];
    let uniqueLikers = [];
    let likersLikes = [];
    let totalOfLikes = 0;
    cards.forEach((card) => {

      let wasLoggedBefore = false;
      uniquePosters.forEach((poster) => 
        wasLoggedBefore = wasLoggedBefore || (poster._id == card.owner._id));
      if (!wasLoggedBefore) uniquePosters.push(card.owner);

      card.likes.forEach((like) => {
        let hasLikedBefore = false;
        let likerIndex = 0;
        uniqueLikers.forEach((liker) => {
          if (liker._id == like._id) {
            hasLikedBefore = true;
            likersLikes[likerIndex]++;
          };
          likerIndex++;
        });

        if (!hasLikedBefore) {
          uniqueLikers.push(like);
          likersLikes.push(1);
        };
      });

      card.likeAmount = card.likes.length;
      totalOfLikes += card.likes.length;

    });

    let maxLikerIndex = 0;
    let i = 0;
    likersLikes.forEach((likeAmount) => {
      if (likeAmount > likersLikes[maxLikerIndex]) maxLikerIndex = i;
      i++
    });

    cards.sort((a,b) => b.likeAmount - a.likeAmount);

    stats = {
      uniquePosters: uniquePosters.length,
      totalLikes: totalOfLikes,
      maxLikes: likersLikes[maxLikerIndex],
      topLiker: uniqueLikers[maxLikerIndex].name,
      topPosts: [cards[0].name,cards[1].name,cards[2].name]
    };
  });
  return stats;
};

// EventListeners
profileForm.addEventListener("submit", handleProfileFormSubmit);
cardForm.addEventListener("submit", handleCardFormSubmit);
avatarForm.addEventListener("submit", handleAvatarFromSubmit);
cardRemoveForm.addEventListener("submit", handleCardRemovalFromSubmit);

openProfileFormButton.addEventListener("click", () => {
  profileTitleInput.value = profileTitle.textContent;
  profileDescriptionInput.value = profileDescription.textContent;
  profileForm.querySelector(".popup__button").textContent = 'Сохранить';
  openModalWindow(profileFormModalWindow);
  clearValidation(profileFormModalWindow, validationSettings);
});

profileAvatar.addEventListener("click", () => {
  avatarForm.reset();
  avatarForm.querySelector(".popup__button").textContent = 'Сохранить';
  openModalWindow(avatarFormModalWindow);
});

openCardFormButton.addEventListener("click", () => {
  cardForm.reset();
  cardForm.querySelector(".popup__button").textContent = 'Создать';
  openModalWindow(cardFormModalWindow);
});

openStatsButton.addEventListener("click", () => {
  formulateStats()
  .then((result) => {
    console.log(result);
    const statsInfo = statsModalWindow.querySelector(".popup__info");
    const statsList = statsModalWindow.querySelector(".popup__list");
    statsInfo.textContent = "";
    statsList.textContent = "";
    statsInfo.append(createStatDefinition("Всего пользователей:", result.uniquePosters));
    statsInfo.append(createStatDefinition("Всего лайков:", result.totalLikes));
    statsInfo.append(createStatDefinition("Максимально лайков от одного:", result.maxLikes));
    statsInfo.append(createStatDefinition("Чемпион лайков:", result.topLiker));
    result.topPosts.forEach((postName) => 
      statsList.append(createStatPreview(postName))
    );
    openModalWindow(statsModalWindow);
  });
});

//настраиваем обработчики закрытия попапов
const allPopups = document.querySelectorAll(".popup");
allPopups.forEach((popup) => {
  setCloseModalWindowEventListeners(popup);
});

// включение валидации вызовом enableValidation
// все настройки передаются при вызове
enableValidation(validationSettings); 

Promise.all([getCardList(), getUserInfo()])

  .then(([cards, userData]) => {
    // Код отвечающий за отрисовку полученных данных

    profileAvatar.style.backgroundImage = `url(${userData.avatar})`;
    profileTitle.textContent = userData.name;
    profileDescription.textContent = userData.about;
    const userId = userData._id;

    cards.forEach((data) => {

      placesWrap.append(
        createCardElement(data, {
          onPreviewPicture: handlePreviewPicture,
          onLikeIcon: likeCard,
          onDeleteCard: false,
        })
      );

      const addedCard = placesWrap.querySelector('.places__item:last-child');
      const likeButton = addedCard.querySelector('.card__like-button');
      const likeCounter = addedCard.querySelector('.card__like-count');
      const deleteButton = addedCard.querySelector('.card__control-button_type_delete');

      addedCard.id = data._id;

      if (data.owner._id != userId)
        deleteButton.style.display = 'none';
      else
        deleteButton.addEventListener("click", () => handleDelition(addedCard));

      let liked = false;
      data.likes.forEach((like) => { if (like._id == userId) liked = true; });
      if (liked) likeCard(likeButton);
      
      updateLikeCount(likeCounter, data.likes.length);

      likeButton.addEventListener("click", () => {
        changeLikeCardStatus({
          "cardID": data._id,
          "isLiked": !likeButton.classList.contains('card__like-button_is-active')
        })
        .then((updCardData) => {
          updateLikeCount(likeCounter, updCardData.likes.length);
        } )
        
        .catch((err) => {
          console.log(err); // В случае возникновения ошибки выводим её в консоль
        }); 

      });

    });
  })

  .catch((err) => {
    console.log(err); // В случае возникновения ошибки выводим её в консоль
  }); 

