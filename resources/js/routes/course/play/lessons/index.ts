import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \Modules\Course\Http\Controllers\PlayerController::complete
 * @see Modules/Course/app/Http/Controllers/PlayerController.php:108
 * @route '/play-course/{watch_history}/lessons/{lesson}/complete'
 */
export const complete = (args: { watch_history: number | { id: number }, lesson: number | { id: number } } | [watch_history: number | { id: number }, lesson: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: complete.url(args, options),
    method: 'post',
})

complete.definition = {
    methods: ["post"],
    url: '/play-course/{watch_history}/lessons/{lesson}/complete',
} satisfies RouteDefinition<["post"]>

/**
* @see \Modules\Course\Http\Controllers\PlayerController::complete
 * @see Modules/Course/app/Http/Controllers/PlayerController.php:108
 * @route '/play-course/{watch_history}/lessons/{lesson}/complete'
 */
complete.url = (args: { watch_history: number | { id: number }, lesson: number | { id: number } } | [watch_history: number | { id: number }, lesson: number | { id: number } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    watch_history: args[0],
                    lesson: args[1],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        watch_history: typeof args.watch_history === 'object'
                ? args.watch_history.id
                : args.watch_history,
                                lesson: typeof args.lesson === 'object'
                ? args.lesson.id
                : args.lesson,
                }

    return complete.definition.url
            .replace('{watch_history}', parsedArgs.watch_history.toString())
            .replace('{lesson}', parsedArgs.lesson.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \Modules\Course\Http\Controllers\PlayerController::complete
 * @see Modules/Course/app/Http/Controllers/PlayerController.php:108
 * @route '/play-course/{watch_history}/lessons/{lesson}/complete'
 */
complete.post = (args: { watch_history: number | { id: number }, lesson: number | { id: number } } | [watch_history: number | { id: number }, lesson: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: complete.url(args, options),
    method: 'post',
})

    /**
* @see \Modules\Course\Http\Controllers\PlayerController::complete
 * @see Modules/Course/app/Http/Controllers/PlayerController.php:108
 * @route '/play-course/{watch_history}/lessons/{lesson}/complete'
 */
    const completeForm = (args: { watch_history: number | { id: number }, lesson: number | { id: number } } | [watch_history: number | { id: number }, lesson: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: complete.url(args, options),
        method: 'post',
    })

            /**
* @see \Modules\Course\Http\Controllers\PlayerController::complete
 * @see Modules/Course/app/Http/Controllers/PlayerController.php:108
 * @route '/play-course/{watch_history}/lessons/{lesson}/complete'
 */
        completeForm.post = (args: { watch_history: number | { id: number }, lesson: number | { id: number } } | [watch_history: number | { id: number }, lesson: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: complete.url(args, options),
            method: 'post',
        })
    
    complete.form = completeForm
const lessons = {
    complete: Object.assign(complete, complete),
}

export default lessons