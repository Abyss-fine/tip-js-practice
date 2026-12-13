import { buildListTasksQuery } from '../src/query-builders.js';

const filters = { completed: false };
const { text, values } = buildListTasksQuery(filters);

console.log('Фильтр:', JSON.stringify(filters));
console.log('SQL:', text);
console.log('Параметры:', JSON.stringify(values));
