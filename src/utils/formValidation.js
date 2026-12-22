export const emptyOrder = {
  name: '',
  email: '',
  phone: '',
  productId: '',
  comment: '',
  consent: false,
};

function validEmail(value) {
  const parts = value.split('@');
  if (parts.length !== 2 || value.length > 254) return false;
  const [user, domain] = parts;
  if (user.length > 64 || !/^[\p{L}\d_%+'-]+(\.[\p{L}\d_%+'-]+)*$/u.test(user)) return false;

  const labels = domain.split('.');
  return labels.length >= 2 && labels.every(label =>
    /^[\p{L}\d](?:[\p{L}\d-]{0,61}[\p{L}\d])?$/u.test(label),
  ) && /^\p{L}{2,63}$/u.test(labels.at(-1));
}

function validPhone(value) {
  const digits = value.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15 || value.length > 32) return false;
  if (value.startsWith('+7') && digits.length !== 11) return false;

  const groups = value.replace(/\((\d{2,5})\)/, '$1');
  return /^\+?\d+(?:[ -]\d+)*$/.test(groups) && !value.startsWith('+0');
}

export function validateOrder(values, { allowedProducts, fromCart }) {
  const errors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const phone = values.phone.trim();

  if (name.length < 2) errors.name = 'Введите имя, минимум 2 символа.';
  else if (!/^\p{L}[\p{L}\p{M} .’'-]*$/u.test(name)) errors.name = 'Укажите имя без цифр и спецсимволов.';
  else if (name.length > 80) errors.name = 'Используйте до 80 символов.';

  if (!email) errors.email = 'Введите e-mail.';
  else if (!validEmail(email)) {
    errors.email = 'Проверьте e-mail, например name@example.com.';
  }

  if (!phone) errors.phone = 'Введите телефон.';
  else if (!validPhone(phone)) {
    errors.phone = 'Укажите от 10 до 15 цифр, например +7 999 123-45-67.';
  }

  if (!fromCart && values.productId !== 'question' && !allowedProducts.has(values.productId)) {
    errors.productId = 'Выберите товар или общий вопрос.';
  }

  if (values.comment.trim().length > 500) errors.comment = 'Сократите комментарий до 500 символов.';
  if (!values.consent) errors.consent = 'Подтвердите согласие на обработку данных.';

  return errors;
}
