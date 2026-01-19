import type { Knex } from "knex";


export async function up(knex: Knex): Promise<void> {
    await knex.schema.createTable('meals', (table) => {
        table.uuid('id').primary()
        table.string('name').notNullable()
        table.string('description').notNullable()
        table.timestamp('time').notNullable()
        table.boolean('on_diet').defaultTo(true)
        table.string('user_id')
            .index()
            .references('id')
            .inTable('users') // References the 'users' table
            .onDelete('SET NULL');
    })
}


export async function down(knex: Knex): Promise<void> {
    await knex.schema.dropTable('meals')
}

