export const emptyOrder = {
  name: '',
  email: '',
  phone: '',
  productId: '',
  comment: '',
  consent: false,
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^\+?[\d\s()\-]+$/;

export function validateOrder(values, { allowedProducts, fromCart }) {
  const errors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const phone = values.phone.trim();

  if (name.length < 2) errors.name = 'Введите имя, минимум 2 символа.';
  else if (name.length > 80) errors.name = 'Используйте до 80 символов.';

  if (!email) errors.email = 'Введите e-mail.';
  else if (email.length > 254 || !emailPattern.test(email)) {
    errors.email = 'Проверьте e-mail, например name@example.com.';
  }

  if (!phone) errors.phone = 'Введите телефон.';
  else if (!phonePattern.test(phone) || !/^\d{10,15}$/.test(phone.replace(/\D/g, ''))) {
    errors.phone = 'Введите телефон из 10–15 цифр.';
  }

  if (!fromCart && values.productId !== 'question' && !allowedProducts.has(values.productId)) {
    errors.productId = 'Выберите товар или общий вопрос.';
  }

  if (values.comment.trim().length > 500) errors.comment = 'Сократите комментарий до 500 символов.';
  if (!values.consent) errors.consent = 'Подтвердите согласие на обработку данных.';

  return errors;
}
