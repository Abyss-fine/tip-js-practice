export const taskColumns = 'id, title, completed, priority, category_id AS "categoryId"';

const taskFields = new Map([
  ['title', 'title'],
  ['completed', 'completed'],
  ['priority', 'priority'],
  ['categoryId', 'category_id'],
]);

// В ILIKE эти символы должны остаться частью буквального поискового текста.
export function escapeLikePattern(value) {
  return value.replace(/[\\%_]/g, '\\$&');
}

export function buildListTasksQuery({ completed = null, priority = null, categoryId = null, q = '' } = {}) {
  const values = [];
  const conditions = [];
  if (completed !== null) conditions.push('completed = $' + values.push(completed));
  if (priority !== null) conditions.push('priority = $' + values.push(priority));
  if (categoryId !== null) conditions.push('category_id = $' + values.push(categoryId));
  if (q) {
    const parameter = values.push('%' + escapeLikePattern(q) + '%');
    conditions.push('title ILIKE $' + parameter + " ESCAPE '\\'");
  }

  const where = conditions.length ? ' WHERE ' + conditions.join(' AND ') : '';
  return { text: 'SELECT ' + taskColumns + ' FROM public.tasks' + where + ' ORDER BY id', values };
}

export function buildUpdateTaskQuery(id, changes) {
  const keys = Object.keys(changes);
  if (!keys.length) throw new TypeError('Укажите хотя бы одно изменение.');
  if (keys.some(key => !taskFields.has(key))) throw new TypeError('Передано неизвестное поле.');

  const values = [];
  const assignments = [];
  for (const [field, column] of taskFields) {
    if (Object.hasOwn(changes, field)) assignments.push(column + ' = $' + values.push(changes[field]));
  }
  const idParameter = values.push(id);
  const text = 'UPDATE public.tasks SET ' + assignments.join(', ') +
    ' WHERE id = $' + idParameter + ' RETURNING ' + taskColumns;
  return { text, values };
}
