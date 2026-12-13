import { ApiError } from './errors.js';

const priorities = new Set(['low', 'medium', 'high']);
const required = ['title', 'priority', 'categoryId'];

export function validateTaskInput(value, { partial = false, categoryIds } = {}) {
  const details = Object.create(null);
  const normalized = {};

  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    details.body = 'Передайте JSON-объект.';
  } else {
    const keys = Object.keys(value);
    const allowed = partial ? [...required, 'completed'] : required;
    if (partial && keys.length === 0) details.body = 'Укажите хотя бы одно изменение.';
    for (const key of keys) {
      if (!allowed.includes(key)) details[key] = 'Поле нельзя передавать в этом запросе.';
    }

    if (!partial || Object.hasOwn(value, 'title')) {
      const title = typeof value.title === 'string' ? value.title.trim() : '';
      if (title.length < 1 || title.length > 100) {
        details.title = 'Введите название длиной от 1 до 100 символов.';
      } else {
        normalized.title = title;
      }
    }

    if (!partial || Object.hasOwn(value, 'priority')) {
      if (!priorities.has(value.priority)) {
        details.priority = 'Укажите low, medium или high.';
      } else {
        normalized.priority = value.priority;
      }
    }

    if (!partial || Object.hasOwn(value, 'categoryId')) {
      const { categoryId } = value;
      if (!Number.isSafeInteger(categoryId) || categoryId <= 0 || !categoryIds?.has(categoryId)) {
        details.categoryId = 'Укажите числовой id существующей категории.';
      } else {
        normalized.categoryId = categoryId;
      }
    }

    if (partial && Object.hasOwn(value, 'completed')) {
      if (typeof value.completed !== 'boolean') {
        details.completed = 'Передайте true или false.';
      } else {
        normalized.completed = value.completed;
      }
    }
  }

  if (Object.keys(details).length) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Данные не прошли проверку.', details);
  }
  return normalized;
}
