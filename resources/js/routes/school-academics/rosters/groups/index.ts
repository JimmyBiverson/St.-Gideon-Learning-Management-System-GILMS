import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::store
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:166
 * @route '/dashboard/school-academics/rosters/groups'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/rosters/groups',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::store
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:166
 * @route '/dashboard/school-academics/rosters/groups'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::store
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:166
 * @route '/dashboard/school-academics/rosters/groups'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::store
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:166
 * @route '/dashboard/school-academics/rosters/groups'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::store
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:166
 * @route '/dashboard/school-academics/rosters/groups'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::deactivate
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:464
 * @route '/dashboard/school-academics/rosters/groups/{group}/deactivate'
 */
export const deactivate = (args: { group: number | { id: number } } | [group: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: deactivate.url(args, options),
    method: 'patch',
})

deactivate.definition = {
    methods: ["patch"],
    url: '/dashboard/school-academics/rosters/groups/{group}/deactivate',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::deactivate
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:464
 * @route '/dashboard/school-academics/rosters/groups/{group}/deactivate'
 */
deactivate.url = (args: { group: number | { id: number } } | [group: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { group: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { group: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    group: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        group: typeof args.group === 'object'
                ? args.group.id
                : args.group,
                }

    return deactivate.definition.url
            .replace('{group}', parsedArgs.group.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::deactivate
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:464
 * @route '/dashboard/school-academics/rosters/groups/{group}/deactivate'
 */
deactivate.patch = (args: { group: number | { id: number } } | [group: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: deactivate.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::deactivate
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:464
 * @route '/dashboard/school-academics/rosters/groups/{group}/deactivate'
 */
    const deactivateForm = (args: { group: number | { id: number } } | [group: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: deactivate.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::deactivate
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:464
 * @route '/dashboard/school-academics/rosters/groups/{group}/deactivate'
 */
        deactivateForm.patch = (args: { group: number | { id: number } } | [group: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: deactivate.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    deactivate.form = deactivateForm
/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::primaryStage
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:515
 * @route '/dashboard/school-academics/rosters/groups/{group}/primary-stage'
 */
export const primaryStage = (args: { group: number | { id: number } } | [group: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: primaryStage.url(args, options),
    method: 'patch',
})

primaryStage.definition = {
    methods: ["patch"],
    url: '/dashboard/school-academics/rosters/groups/{group}/primary-stage',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::primaryStage
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:515
 * @route '/dashboard/school-academics/rosters/groups/{group}/primary-stage'
 */
primaryStage.url = (args: { group: number | { id: number } } | [group: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { group: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { group: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    group: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        group: typeof args.group === 'object'
                ? args.group.id
                : args.group,
                }

    return primaryStage.definition.url
            .replace('{group}', parsedArgs.group.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::primaryStage
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:515
 * @route '/dashboard/school-academics/rosters/groups/{group}/primary-stage'
 */
primaryStage.patch = (args: { group: number | { id: number } } | [group: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: primaryStage.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::primaryStage
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:515
 * @route '/dashboard/school-academics/rosters/groups/{group}/primary-stage'
 */
    const primaryStageForm = (args: { group: number | { id: number } } | [group: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: primaryStage.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::primaryStage
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:515
 * @route '/dashboard/school-academics/rosters/groups/{group}/primary-stage'
 */
        primaryStageForm.patch = (args: { group: number | { id: number } } | [group: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: primaryStage.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    primaryStage.form = primaryStageForm
const groups = {
    store: Object.assign(store, store),
deactivate: Object.assign(deactivate, deactivate),
primaryStage: Object.assign(primaryStage, primaryStage),
}

export default groups