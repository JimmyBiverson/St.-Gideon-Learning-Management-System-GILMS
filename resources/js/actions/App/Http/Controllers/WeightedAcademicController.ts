import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\WeightedAcademicController::savePolicy
 * @see app/Http/Controllers/WeightedAcademicController.php:23
 * @route '/dashboard/school-academics/periods/{period}/weighted-policy'
 */
export const savePolicy = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: savePolicy.url(args, options),
    method: 'put',
})

savePolicy.definition = {
    methods: ["put"],
    url: '/dashboard/school-academics/periods/{period}/weighted-policy',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\WeightedAcademicController::savePolicy
 * @see app/Http/Controllers/WeightedAcademicController.php:23
 * @route '/dashboard/school-academics/periods/{period}/weighted-policy'
 */
savePolicy.url = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { period: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { period: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    period: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        period: typeof args.period === 'object'
                ? args.period.id
                : args.period,
                }

    return savePolicy.definition.url
            .replace('{period}', parsedArgs.period.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\WeightedAcademicController::savePolicy
 * @see app/Http/Controllers/WeightedAcademicController.php:23
 * @route '/dashboard/school-academics/periods/{period}/weighted-policy'
 */
savePolicy.put = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: savePolicy.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\WeightedAcademicController::savePolicy
 * @see app/Http/Controllers/WeightedAcademicController.php:23
 * @route '/dashboard/school-academics/periods/{period}/weighted-policy'
 */
    const savePolicyForm = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: savePolicy.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\WeightedAcademicController::savePolicy
 * @see app/Http/Controllers/WeightedAcademicController.php:23
 * @route '/dashboard/school-academics/periods/{period}/weighted-policy'
 */
        savePolicyForm.put = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: savePolicy.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PUT',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    savePolicy.form = savePolicyForm
/**
* @see \App\Http\Controllers\WeightedAcademicController::saveSheet
 * @see app/Http/Controllers/WeightedAcademicController.php:55
 * @route '/dashboard/school-academics/weighted-marks/{assignment}'
 */
export const saveSheet = (args: { assignment: number | { id: number } } | [assignment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: saveSheet.url(args, options),
    method: 'post',
})

saveSheet.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/weighted-marks/{assignment}',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\WeightedAcademicController::saveSheet
 * @see app/Http/Controllers/WeightedAcademicController.php:55
 * @route '/dashboard/school-academics/weighted-marks/{assignment}'
 */
saveSheet.url = (args: { assignment: number | { id: number } } | [assignment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return saveSheet.definition.url
            .replace('{assignment}', parsedArgs.assignment.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\WeightedAcademicController::saveSheet
 * @see app/Http/Controllers/WeightedAcademicController.php:55
 * @route '/dashboard/school-academics/weighted-marks/{assignment}'
 */
saveSheet.post = (args: { assignment: number | { id: number } } | [assignment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: saveSheet.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\WeightedAcademicController::saveSheet
 * @see app/Http/Controllers/WeightedAcademicController.php:55
 * @route '/dashboard/school-academics/weighted-marks/{assignment}'
 */
    const saveSheetForm = (args: { assignment: number | { id: number } } | [assignment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: saveSheet.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\WeightedAcademicController::saveSheet
 * @see app/Http/Controllers/WeightedAcademicController.php:55
 * @route '/dashboard/school-academics/weighted-marks/{assignment}'
 */
        saveSheetForm.post = (args: { assignment: number | { id: number } } | [assignment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: saveSheet.url(args, options),
            method: 'post',
        })
    
    saveSheet.form = saveSheetForm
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
const WeightedAcademicController = { savePolicy, saveSheet, remindReviewers }

export default WeightedAcademicController