import type { FastifyInstance } from "fastify/types/instance.js";
import { randomUUID } from "node:crypto";
import z from "zod";
import { db } from "../database.js";
import { checkSessionIdExists } from "../middlewares/check-session-id-exists.js";

export async function mealsRoutes(app: FastifyInstance) {
    app.get('/', { preHandler: checkSessionIdExists }, async (request, reply) => {
        const { sessionId } = request.cookies

        const user = await db('users')
            .where('session_id', sessionId)
            .first()

        if(!user) {
            return reply.status(404).send()
        }

        const meals = await db('meals')
            .where('user_id', user.id)
            .select()

        return { meals }
    })

    app.get('/:id', { preHandler: checkSessionIdExists }, async (request, reply) => {
        const getMealParamsSchema = z.object({
            id: z.uuid()
        })
        
        const { id } = getMealParamsSchema.parse(request.params)
        const { sessionId } = request.cookies

        const user = await db('users')
            .where('session_id', sessionId)
            .first()

        if(!user) {
            return reply.status(404).send()
        }

        const meals = await db('meals')
            .where('user_id', user.id)
            .andWhere('id', id)
            .select()

        return { meals }
    })

    app.post('/', { preHandler: checkSessionIdExists }, async (request, reply) => {
        const createMealBodySchema = z.object({
            name: z.string(),
            description: z.string(),
            time: z.string(),
            on_diet: z.boolean()
        })

        const { name, description, time, on_diet } = createMealBodySchema.parse(request.body)

        const { sessionId } = request.cookies

        const user = await db('users')
            .where('session_id', sessionId)
            .first()

        if(!user) {
            return reply.status(404).send()
        }

        const dbTime = new Date(time)

        await db('meals').insert({
            id: randomUUID(),
            name,
            description,
            time: dbTime,
            on_diet,
            user_id: user.id
        })

        return reply.status(201).send()
    })

    app.put('/:id', { preHandler: checkSessionIdExists }, async (request, reply) => {
        const createMealBodySchema = z.object({
            name: z.string(),
            description: z.string(),
            time: z.string(),
            on_diet: z.boolean()
        })

        const { name, description, time, on_diet } = createMealBodySchema.parse(request.body)

        const getMealParamsSchema = z.object({
            id: z.uuid()
        })
        
        const { id } = getMealParamsSchema.parse(request.params)

        const { sessionId } = request.cookies

        const user = await db('users')
            .where('session_id', sessionId)
            .first()

        if(!user) {
            return reply.status(404).send()
        }

        const dbTime = new Date(time)

        await db('meals').update({
            name,
            description,
            time: dbTime,
            on_diet
        }).where('id', id)

        return reply.status(201).send()
    })

    app.delete('/:id', { preHandler: checkSessionIdExists }, async (request, reply) => {
        const { sessionId } = request.cookies

        const user = await db('users')
            .where('session_id', sessionId)
            .first()

        if(!user) {
            return reply.status(404).send()
        }
        
        const getMealParamsSchema = z.object({
            id: z.uuid()
        })
        
        const { id } = getMealParamsSchema.parse(request.params)

        await db('meals').delete().where('id', id)

        return reply.status(201).send()
    })

    app.get('/metrics', { preHandler: [checkSessionIdExists] }, async (request, reply) => {
        const { sessionId } = request.cookies

        const user = await db('users')
            .where('session_id', sessionId)
            .first()

        if(!user) {
            return reply.status(404).send()
        }

        const totalMealsOnDiet = await db('meals')
            .where({ user_id: user?.id, on_diet: true })
            .count('id', { as: 'total' })
            .first()

        const totalMealsOffDiet = await db('meals')
            .where({ user_id: user?.id, on_diet: false })
            .count('id', { as: 'total' })
            .first()

        const totalMeals = await db('meals')
            .where({ user_id: user?.id })
            .orderBy('time', 'desc')

        const { bestOnDietSequence } = totalMeals.reduce(
            (acc, meal) => {
            if (meal.on_diet) {
                acc.currentSequence += 1
            } else {
                acc.currentSequence = 0
            }

            if (acc.currentSequence > acc.bestOnDietSequence) {
                acc.bestOnDietSequence = acc.currentSequence
            }

            return acc
            },
            { bestOnDietSequence: 0, currentSequence: 0 },
        )

        return reply.send({
            totalMeals: totalMeals.length,
            totalMealsOnDiet: totalMealsOnDiet?.total,
            totalMealsOffDiet: totalMealsOffDiet?.total,
            bestOnDietSequence,
        })
    },
  )
}