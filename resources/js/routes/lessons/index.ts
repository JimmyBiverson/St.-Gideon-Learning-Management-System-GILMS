import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
import notes from './notes'
/**
* @see \Modules\Course\Http\Controllers\CourseController::document
 * @see Modules/Course/app/Http/Controllers/CourseController.php:159
 * @route '/lessons/{lesson}/document/{filename}'
 */
export const document = (args: { lesson: number | { id: number }, filename: string | number } | [lesson: number | { id: number }, filename: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: document.url(args, options),
    method: 'get',
})

document.definition = {
    methods: ["get","head"],
    url: '/lessons/{lesson}/document/{filename}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \Modules\Course\Http\Controllers\CourseController::document
 * @see Modules/Course/app/Http/Controllers/CourseController.php:159
 * @route '/lessons/{lesson}/document/{filename}'
 */
document.url = (args: { lesson: number | { id: number }, filename: string | number } | [lesson: number | { id: number }, filename: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    lesson: args[0],
                    filename: args[1],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        lesson: typeof args.lesson === 'object'
                ? args.lesson.id
                : args.lesson,
                                filename: args.filename,
                }

    return document.definition.url
            .replace('{lesson}', parsedArgs.lesson.toString())
            .replace('{filename}', parsedArgs.filename.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \Modules\Course\Http\Controllers\CourseController::document
 * @see Modules/Course/app/Http/Controllers/CourseController.php:159
 * @route '/lessons/{lesson}/document/{filename}'
 */
document.get = (args: { lesson: number | { id: number }, filename: string | number } | [lesson: number | { id: number }, filename: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: document.url(args, options),
    method: 'get',
})
/**
* @see \Modules\Course\Http\Controllers\CourseController::document
 * @see Modules/Course/app/Http/Controllers/CourseController.php:159
 * @route '/lessons/{lesson}/document/{filename}'
 */
document.head = (args: { lesson: number | { id: number }, filename: string | number } | [lesson: number | { id: number }, filename: string | number ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: document.url(args, options),
    method: 'head',
})

    /**
* @see \Modules\Course\Http\Controllers\CourseController::document
 * @see Modules/Course/app/Http/Controllers/CourseController.php:159
 * @route '/lessons/{lesson}/document/{filename}'
 */
    const documentForm = (args: { lesson: number | { id: number }, filename: string | number } | [lesson: number | { id: number }, filename: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: document.url(args, options),
        method: 'get',
    })

            /**
* @see \Modules\Course\Http\Controllers\CourseController::document
 * @see Modules/Course/app/Http/Controllers/CourseController.php:159
 * @route '/lessons/{lesson}/document/{filename}'
 */
        documentForm.get = (args: { lesson: number | { id: number }, filename: string | number } | [lesson: number | { id: number }, filename: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: document.url(args, options),
            method: 'get',
        })
            /**
* @see \Modules\Course\Http\Controllers\CourseController::document
 * @see Modules/Course/app/Http/Controllers/CourseController.php:159
 * @route '/lessons/{lesson}/document/{filename}'
 */
        documentForm.head = (args: { lesson: number | { id: number }, filename: string | number } | [lesson: number | { id: number }, filename: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: document.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    document.form = documentForm
const lessons = {
    document: Object.assign(document, document),
notes: Object.assign(notes, notes),
}

export default lessons