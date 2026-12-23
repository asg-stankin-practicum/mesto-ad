export const likeCard = (likeButton) => {
  likeButton.classList.toggle("card__like-button_is-active");
};

export const deleteCard = (cardElement) => {
  cardElement.remove();
};

export const updateLikeCount = (likeCounter, likeCount) => {
  likeCounter.textContent = likeCount;
}

const getTemplate = () => {
  return document
    .getElementById("card-template")
    .content.querySelector(".card")
    .cloneNode(true);
};

export const createCardElement = (
  data,
  { onPreviewPicture, onLikeIcon, onDeleteCard, hideDeleteButton, userId }
) => {
  const cardElement = getTemplate();
  const likeButton = cardElement.querySelector(".card__like-button");
  const likeCounter = cardElement.querySelector('.card__like-count');
  const deleteButton = cardElement.querySelector(".card__control-button_type_delete");
  const cardImage = cardElement.querySelector(".card__image");

  cardImage.src = data.link;
  cardImage.alt = data.name;
  cardElement.querySelector(".card__title").textContent = data.name;
  cardElement.id = data._id;

  if (onLikeIcon) {
    // Тут пришлось сделать вот так чтобы можно было передать функцию к карточке,
    // не убирая возможности передать сюда likeCard
    if (onLikeIcon == likeCard)
      likeButton.addEventListener("click", () => onLikeIcon(likeButton));
    else
      likeButton.addEventListener("click", () => onLikeIcon(cardElement, {
        button: likeButton,
        counter: likeCounter,
        isLiked: likeButton.classList.contains('card__like-button_is-active')
      }));
  }

  if (!hideDeleteButton && onDeleteCard) {
    deleteButton.addEventListener("click", () => onDeleteCard(cardElement));
  }

  if (hideDeleteButton) {
    deleteButton.style.display = 'none';
  }

  if (onPreviewPicture) {
    cardImage.addEventListener("click", () => onPreviewPicture({name: data.name, link: data.link}));
  }

  if (userId) {
    let liked = false;
    data.likes.forEach((like) => liked = liked || (like._id == userId));
    if (liked) likeCard(likeButton);
  }

  updateLikeCount(likeCounter, data.likes.length);

  return cardElement;
};
