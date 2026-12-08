exports.up = async function(knex) {
  await knex.schema.createTable('authors', (table) => {
    table.increments('id').primary();
    table.string('name').notNullable();
    table.text('bio');
    table.timestamp('created_at').defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('categories', (table) => {
    table.increments('id').primary();
    table.string('name').notNullable().unique();
    table.text('description');
  });

  await knex.schema.createTable('books', (table) => {
    table.increments('id').primary();
    table.string('title').notNullable();
    table.integer('author_id').references('id').inTable('authors').onDelete('CASCADE');
    table.integer('category_id').references('id').inTable('categories').onDelete('SET NULL');
    table.string('isbn').unique();
    table.integer('year');
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
  });
};

exports.down = async function(knex) {
  await knex.schema.dropTableIfExists('books');
  await knex.schema.dropTableIfExists('categories');
  await knex.schema.dropTableIfExists('authors');
};