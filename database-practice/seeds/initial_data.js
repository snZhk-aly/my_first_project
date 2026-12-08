exports.seed = async function(knex) {
  // Очищаем таблицы (в обратном порядке из-за связей)
  await knex('books').del();
  await knex('categories').del();
  await knex('authors').del();

  // Добавляем авторов
  const [author1, author2] = await knex('authors').insert([
    { name: 'Иван Иванов', bio: 'Известный программист и писатель' },
    { name: 'Роберт Мартин', bio: 'Автор книги "Чистый код"' }
  ]).returning('id');

  // Добавляем категории
  const [cat1, cat2] = await knex('categories').insert([
    { name: 'Программирование', description: 'Книги о коде и IT' },
    { name: 'Фантастика', description: 'Художественная литература' }
  ]).returning('id');

  // Добавляем книги
  await knex('books').insert([
    {
      title: 'JavaScript для начинающих',
      author_id: author1.id,
      category_id: cat1.id,
      isbn: '123-456-789',
      year: 2023
    },
    {
      title: 'Чистый код',
      author_id: author2.id,
      category_id: cat1.id,
      isbn: '987-654-321',
      year: 2008
    }
  ]);

  console.log('База данных успешно заполнена!');
};