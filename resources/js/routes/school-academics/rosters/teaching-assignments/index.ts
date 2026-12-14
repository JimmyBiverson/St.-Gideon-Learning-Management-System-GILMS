import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::store
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:357
 * @route '/dashboard/school-academics/rosters/teaching-assignments'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/rosters/teaching-assignments',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::store
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:357
 * @route '/dashboard/school-academics/rosters/teaching-assignments'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::store
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:357
 * @route '/dashboard/school-academics/rosters/teaching-assignments'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::store
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:357
 * @route '/dashboard/school-academics/rosters/teaching-assignments'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::store
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:357
 * @route '/dashboard/school-academics/rosters/teaching-assignments'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::subject
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:526
 * @route '/dashboard/school-academics/rosters/teaching-assignments/{assignment}/subject'
 */
export const subject = (args: { assignment: number | { id: number } } | [assignment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: subject.url(args, options),
    method: 'patch',
})

subject.definition = {
    methods: ["patch"],
    url: '/dashboard/school-academics/rosters/teaching-assignments/{assignment}/subject',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::subject
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:526
 * @route '/dashboard/school-academics/rosters/teaching-assignments/{assignment}/subject'
 */
subject.url = (args: { assignment: number | { id: number } } | [assignment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return subject.definition.url
            .replace('{assignment}', parsedArgs.assignment.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::subject
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:526
 * @route '/dashboard/school-academics/rosters/teaching-assignments/{assignment}/subject'
 */
subject.patch = (args: { assignment: number | { id: number } } | [assignment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: subject.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::subject
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:526
 * @route '/dashboard/school-academics/rosters/teaching-assignments/{assignment}/subject'
 */
    const subjectForm = (args: { assignment: number | { id: number } } | [assignment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: subject.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::subject
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:526
 * @route '/dashboard/school-academics/rosters/teaching-assignments/{assignment}/subject'
 */
        subjectForm.patch = (args: { assignment: number | { id: number } } | [assignment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: subject.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    subject.form = subjectForm
/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::deactivate
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:578
 * @route '/dashboard/school-academics/rosters/teaching-assignments/{assignment}/deactivate'
 */
export const deactivate = (args: { assignment: number | { id: number } } | [assignment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: deactivate.url(args, options),
    method: 'patch',
})

deactivate.definition = {
    methods: ["patch"],
    url: '/dashboard/school-academics/rosters/teaching-assignments/{assignment}/deactivate',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::deactivate
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:578
 * @route '/dashboard/school-academics/rosters/teaching-assignments/{assignment}/deactivate'
 */
deactivate.url = (args: { assignment: number | { id: number } } | [assignment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return deactivate.definition.url
            .replace('{assignment}', parsedArgs.assignment.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::deactivate
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:578
 * @route '/dashboard/school-academics/rosters/teaching-assignments/{assignment}/deactivate'
 */
deactivate.patch = (args: { assignment: number | { id: number } } | [assignment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: deactivate.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::deactivate
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:578
 * @route '/dashboard/school-academics/rosters/teaching-assignments/{assignment}/deactivate'
 */
    const deactivateForm = (args: { assignment: number | { id: number } } | [assignment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:578
 * @route '/dashboard/school-academics/rosters/teaching-assignments/{assignment}/deactivate'
 */
        deactivateForm.patch = (args: { assignment: number | { id: number } } | [assignment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: deactivate.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    deactivate.form = deactivateForm
const teachingAssignments = {
    store: Object.assign(store, store),
subject: Object.assign(subject, subject),
deactivate: Object.assign(deactivate, deactivate),
}

export default teachingAssignments