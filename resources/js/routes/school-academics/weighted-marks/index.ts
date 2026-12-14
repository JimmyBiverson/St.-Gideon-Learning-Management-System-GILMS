import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\WeightedAcademicController::save
 * @see app/Http/Controllers/WeightedAcademicController.php:55
 * @route '/dashboard/school-academics/weighted-marks/{assignment}'
 */
export const save = (args: { assignment: number | { id: number } } | [assignment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: save.url(args, options),
    method: 'post',
})

save.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/weighted-marks/{assignment}',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\WeightedAcademicController::save
 * @see app/Http/Controllers/WeightedAcademicController.php:55
 * @route '/dashboard/school-academics/weighted-marks/{assignment}'
 */
save.url = (args: { assignment: number | { id: number } } | [assignment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { assignment: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { assignment: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    assignment: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        assignment: typeof args.assignment === 'object'
                ? args.assignment.id
                : args.assignment,
                }

    return save.definition.url
            .replace('{assignment}', parsedArgs.assignment.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\WeightedAcademicController::save
 * @see app/Http/Controllers/WeightedAcademicController.php:55
 * @route '/dashboard/school-academics/weighted-marks/{assignment}'
 */
save.post = (args: { assignment: number | { id: number } } | [assignment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: save.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\WeightedAcademicController::save
 * @see app/Http/Controllers/WeightedAcademicController.php:55
 * @route '/dashboard/school-academics/weighted-marks/{assignment}'
 */
    const saveForm = (args: { assignment: number | { id: number } } | [assignment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: save.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\WeightedAcademicController::save
 * @see app/Http/Controllers/WeightedAcademicController.php:55
 * @route '/dashboard/school-academics/weighted-marks/{assignment}'
 */
        saveForm.post = (args: { assignment: number | { id: number } } | [assignment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: save.url(args, options),
            method: 'post',
        })
    
    save.form = saveForm
/**
* @see \App\Http\Controllers\WeightedAcademicController::remindReviewers
 * @see app/Http/Controllers/WeightedAcademicController.php:109
 * @route '/dashboard/school-academics/weighted-marks/{assignment}/remind-reviewers'
 */
export const remindReviewers = (args: { assignment: number | { id: number } } | [assignment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: remindReviewers.url(args, options),
    method: 'post',
})

remindReviewers.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/weighted-marks/{assignment}/remind-reviewers',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\WeightedAcademicController::remindReviewers
 * @see app/Http/Controllers/WeightedAcademicController.php:109
 * @route '/dashboard/school-academics/weighted-marks/{assignment}/remind-reviewers'
 */
remindReviewers.url = (args: { assignment: number | { id: number } } | [assignment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { assignment: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { assignment: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    assignment: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        assignment: typeof args.assignment === 'object'
                ? args.assignment.id
                : args.assignment,
                }

    return remindReviewers.definition.url
            .replace('{assignment}', parsedArgs.assignment.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\WeightedAcademicController::remindReviewers
 * @see app/Http/Controllers/WeightedAcademicController.php:109
 * @route '/dashboard/school-academics/weighted-marks/{assignment}/remind-reviewers'
 */
remindReviewers.post = (args: { assignment: number | { id: number } } | [assignment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: remindReviewers.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\WeightedAcademicController::remindReviewers
 * @see app/Http/Controllers/WeightedAcademicController.php:109
 * @route '/dashboard/school-academics/weighted-marks/{assignment}/remind-reviewers'
 */
    const remindReviewersForm = (args: { assignment: number | { id: number } } | [assignment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: remindReviewers.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\WeightedAcademicController::remindReviewers
 * @see app/Http/Controllers/WeightedAcademicController.php:109
 * @route '/dashboard/school-academics/weighted-marks/{assignment}/remind-reviewers'
 */
        remindReviewersForm.post = (args: { assignment: number | { id: number } } | [assignment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: remindReviewers.url(args, options),
            method: 'post',
        })
    
    remindReviewers.form = remindReviewersForm
const weightedMarks = {
    save: Object.assign(save, save),
remindReviewers: Object.assign(remindReviewers, remindReviewers),
}

export default weightedMarks