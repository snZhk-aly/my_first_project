exports.up = function(knex) {
  return knex.schema.createTable('users', (table) => {
    table.increments('id').primary();
    table.string('email').notNullable().unique();
    table.string('password_hash').notNullable();
    table.string('role').defaultTo('user');
    table.timestamps(true, true); // создаст created_at и updated_at
  });
};

exports.down = function(knex) {
  return knex.schema.dropTableIfExists('users');
};