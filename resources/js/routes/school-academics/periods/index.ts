import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
import accessPolicy from './access-policy'
import individualPolicy from './individual-policy'
import gradingScale from './grading-scale'
import commentRules from './comment-rules'
/**
* @see \App\Http\Controllers\SchoolFinanceController::store
 * @see app/Http/Controllers/SchoolFinanceController.php:135
 * @route '/dashboard/school-academics/periods'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/periods',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SchoolFinanceController::store
 * @see app/Http/Controllers/SchoolFinanceController.php:135
 * @route '/dashboard/school-academics/periods'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolFinanceController::store
 * @see app/Http/Controllers/SchoolFinanceController.php:135
 * @route '/dashboard/school-academics/periods'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SchoolFinanceController::store
 * @see app/Http/Controllers/SchoolFinanceController.php:135
 * @route '/dashboard/school-academics/periods'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolFinanceController::store
 * @see app/Http/Controllers/SchoolFinanceController.php:135
 * @route '/dashboard/school-academics/periods'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\SchoolFinanceController::update
 * @see app/Http/Controllers/SchoolFinanceController.php:210
 * @route '/dashboard/school-academics/periods/{period}'
 */
export const update = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/dashboard/school-academics/periods/{period}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\SchoolFinanceController::update
 * @see app/Http/Controllers/SchoolFinanceController.php:210
 * @route '/dashboard/school-academics/periods/{period}'
 */
update.url = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return update.definition.url
            .replace('{period}', parsedArgs.period.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolFinanceController::update
 * @see app/Http/Controllers/SchoolFinanceController.php:210
 * @route '/dashboard/school-academics/periods/{period}'
 */
update.put = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\SchoolFinanceController::update
 * @see app/Http/Controllers/SchoolFinanceController.php:210
 * @route '/dashboard/school-academics/periods/{period}'
 */
    const updateForm = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolFinanceController::update
 * @see app/Http/Controllers/SchoolFinanceController.php:210
 * @route '/dashboard/school-academics/periods/{period}'
 */
        updateForm.put = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PUT',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    update.form = updateForm
/**
* @see \App\Http\Controllers\SchoolFinanceController::deleteMethod
 * @see app/Http/Controllers/SchoolFinanceController.php:244
 * @route '/dashboard/school-academics/periods/{period}'
 */
export const deleteMethod = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: deleteMethod.url(args, options),
    method: 'delete',
})

deleteMethod.definition = {
    methods: ["delete"],
    url: '/dashboard/school-academics/periods/{period}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\SchoolFinanceController::deleteMethod
 * @see app/Http/Controllers/SchoolFinanceController.php:244
 * @route '/dashboard/school-academics/periods/{period}'
 */
deleteMethod.url = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return deleteMethod.definition.url
            .replace('{period}', parsedArgs.period.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolFinanceController::deleteMethod
 * @see app/Http/Controllers/SchoolFinanceController.php:244
 * @route '/dashboard/school-academics/periods/{period}'
 */
deleteMethod.delete = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: deleteMethod.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\SchoolFinanceController::deleteMethod
 * @see app/Http/Controllers/SchoolFinanceController.php:244
 * @route '/dashboard/school-academics/periods/{period}'
 */
    const deleteMethodForm = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: deleteMethod.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolFinanceController::deleteMethod
 * @see app/Http/Controllers/SchoolFinanceController.php:244
 * @route '/dashboard/school-academics/periods/{period}'
 */
        deleteMethodForm.delete = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: deleteMethod.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    deleteMethod.form = deleteMethodForm
/**
* @see \App\Http\Controllers\WeightedAcademicController::weightedPolicy
 * @see app/Http/Controllers/WeightedAcademicController.php:23
 * @route '/dashboard/school-academics/periods/{period}/weighted-policy'
 */
export const weightedPolicy = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: weightedPolicy.url(args, options),
    method: 'put',
})

weightedPolicy.definition = {
    methods: ["put"],
    url: '/dashboard/school-academics/periods/{period}/weighted-policy',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\WeightedAcademicController::weightedPolicy
 * @see app/Http/Controllers/WeightedAcademicController.php:23
 * @route '/dashboard/school-academics/periods/{period}/weighted-policy'
 */
weightedPolicy.url = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return weightedPolicy.definition.url
            .replace('{period}', parsedArgs.period.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\WeightedAcademicController::weightedPolicy
 * @see app/Http/Controllers/WeightedAcademicController.php:23
 * @route '/dashboard/school-academics/periods/{period}/weighted-policy'
 */
weightedPolicy.put = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: weightedPolicy.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\WeightedAcademicController::weightedPolicy
 * @see app/Http/Controllers/WeightedAcademicController.php:23
 * @route '/dashboard/school-academics/periods/{period}/weighted-policy'
 */
    const weightedPolicyForm = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: weightedPolicy.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\WeightedAcademicController::weightedPolicy
 * @see app/Http/Controllers/WeightedAcademicController.php:23
 * @route '/dashboard/school-academics/periods/{period}/weighted-policy'
 */
        weightedPolicyForm.put = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: weightedPolicy.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PUT',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    weightedPolicy.form = weightedPolicyForm
const periods = {
    store: Object.assign(store, store),
update: Object.assign(update, update),
delete: Object.assign(deleteMethod, deleteMethod),
accessPolicy: Object.assign(accessPolicy, accessPolicy),
individualPolicy: Object.assign(individualPolicy, individualPolicy),
weightedPolicy: Object.assign(weightedPolicy, weightedPolicy),
gradingScale: Object.assign(gradingScale, gradingScale),
commentRules: Object.assign(commentRules, commentRules),
}

export default periods