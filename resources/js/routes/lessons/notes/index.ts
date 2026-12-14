import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \Modules\Course\Http\Controllers\CourseController::text
 * @see Modules/Course/app/Http/Controllers/CourseController.php:198
 * @route '/lessons/{lesson}/notes/download'
 */
export const text = (args: { lesson: number | { id: number } } | [lesson: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: text.url(args, options),
    method: 'get',
})

text.definition = {
    methods: ["get","head"],
    url: '/lessons/{lesson}/notes/download',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \Modules\Course\Http\Controllers\CourseController::text
 * @see Modules/Course/app/Http/Controllers/CourseController.php:198
 * @route '/lessons/{lesson}/notes/download'
 */
text.url = (args: { lesson: number | { id: number } } | [lesson: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { lesson: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { lesson: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    lesson: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        lesson: typeof args.lesson === 'object'
                ? args.lesson.id
                : args.lesson,
                }

    return text.definition.url
            .replace('{lesson}', parsedArgs.lesson.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \Modules\Course\Http\Controllers\CourseController::text
 * @see Modules/Course/app/Http/Controllers/CourseController.php:198
 * @route '/lessons/{lesson}/notes/download'
 */
text.get = (args: { lesson: number | { id: number } } | [lesson: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: text.url(args, options),
    method: 'get',
})
/**
* @see \Modules\Course\Http\Controllers\CourseController::text
 * @see Modules/Course/app/Http/Controllers/CourseController.php:198
 * @route '/lessons/{lesson}/notes/download'
 */
text.head = (args: { lesson: number | { id: number } } | [lesson: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: text.url(args, options),
    method: 'head',
})

    /**
* @see \Modules\Course\Http\Controllers\CourseController::text
 * @see Modules/Course/app/Http/Controllers/CourseController.php:198
 * @route '/lessons/{lesson}/notes/download'
 */
    const textForm = (args: { lesson: number | { id: number } } | [lesson: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: text.url(args, options),
        method: 'get',
    })

            /**
* @see \Modules\Course\Http\Controllers\CourseController::text
 * @see Modules/Course/app/Http/Controllers/CourseController.php:198
 * @route '/lessons/{lesson}/notes/download'
 */
        textForm.get = (args: { lesson: number | { id: number } } | [lesson: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: text.url(args, options),
            method: 'get',
        })
            /**
* @see \Modules\Course\Http\Controllers\CourseController::text
 * @see Modules/Course/app/Http/Controllers/CourseController.php:198
 * @route '/lessons/{lesson}/notes/download'
 */
        textForm.head = (args: { lesson: number | { id: number } } | [lesson: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: text.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    text.form = textForm
/**
* @see \Modules\Course\Http\Controllers\CourseController::resource
 * @see Modules/Course/app/Http/Controllers/CourseController.php:212
 * @route '/lesson-notes/{resource}/download'
 */
export const resource = (args: { resource: number | { id: number } } | [resource: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: resource.url(args, options),
    method: 'get',
})

resource.definition = {
    methods: ["get","head"],
    url: '/lesson-notes/{resource}/download',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \Modules\Course\Http\Controllers\CourseController::resource
 * @see Modules/Course/app/Http/Controllers/CourseController.php:212
 * @route '/lesson-notes/{resource}/download'
 */
resource.url = (args: { resource: number | { id: number } } | [resource: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { resource: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { resource: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    resource: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        resource: typeof args.resource === 'object'
                ? args.resource.id
                : args.resource,
                }

    return resource.definition.url
            .replace('{resource}', parsedArgs.resource.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \Modules\Course\Http\Controllers\CourseController::resource
 * @see Modules/Course/app/Http/Controllers/CourseController.php:212
 * @route '/lesson-notes/{resource}/download'
 */
resource.get = (args: { resource: number | { id: number } } | [resource: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: resource.url(args, options),
    method: 'get',
})
/**
* @see \Modules\Course\Http\Controllers\CourseController::resource
 * @see Modules/Course/app/Http/Controllers/CourseController.php:212
 * @route '/lesson-notes/{resource}/download'
 */
resource.head = (args: { resource: number | { id: number } } | [resource: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: resource.url(args, options),
    method: 'head',
})

    /**
* @see \Modules\Course\Http\Controllers\CourseController::resource
 * @see Modules/Course/app/Http/Controllers/CourseController.php:212
 * @route '/lesson-notes/{resource}/download'
 */
    const resourceForm = (args: { resource: number | { id: number } } | [resource: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: resource.url(args, options),
        method: 'get',
    })

            /**
* @see \Modules\Course\Http\Controllers\CourseController::resource
 * @see Modules/Course/app/Http/Controllers/CourseController.php:212
 * @route '/lesson-notes/{resource}/download'
 */
        resourceForm.get = (args: { resource: number | { id: number } } | [resource: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: resource.url(args, options),
            method: 'get',
        })
            /**
* @see \Modules\Course\Http\Controllers\CourseController::resource
 * @see Modules/Course/app/Http/Controllers/CourseController.php:212
 * @route '/lesson-notes/{resource}/download'
 */
        resourceForm.head = (args: { resource: number | { id: number } } | [resource: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: resource.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    resource.form = resourceForm
const notes = {
    text: Object.assign(text, text),
resource: Object.assign(resource, resource),
}

export default notes