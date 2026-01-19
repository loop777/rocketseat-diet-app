// eslint-disable-next-line
import type { Knex } from "knex";

declare module 'knex/types/tables.js' {
    export interface Tables {
        users: {
            id: string,
            name: string,
            email: string,
            created_at: Date,
            session_id?: string,
        },
        meals: {
            id: string,
            name: string,
            description: string,
            time: Date,
            on_diet: boolean,
            user_id: string
        }
    }
}