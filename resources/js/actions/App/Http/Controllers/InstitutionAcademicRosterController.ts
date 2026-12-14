import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::index
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:28
 * @route '/dashboard/school-academics/rosters'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/dashboard/school-academics/rosters',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::index
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:28
 * @route '/dashboard/school-academics/rosters'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::index
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:28
 * @route '/dashboard/school-academics/rosters'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::index
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:28
 * @route '/dashboard/school-academics/rosters'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::index
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:28
 * @route '/dashboard/school-academics/rosters'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::index
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:28
 * @route '/dashboard/school-academics/rosters'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::index
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:28
 * @route '/dashboard/school-academics/rosters'
 */
        indexForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    index.form = indexForm
/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::storeGroup
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:166
 * @route '/dashboard/school-academics/rosters/groups'
 */
export const storeGroup = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeGroup.url(options),
    method: 'post',
})

storeGroup.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/rosters/groups',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::storeGroup
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:166
 * @route '/dashboard/school-academics/rosters/groups'
 */
storeGroup.url = (options?: RouteQueryOptions) => {
    return storeGroup.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::storeGroup
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:166
 * @route '/dashboard/school-academics/rosters/groups'
 */
storeGroup.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeGroup.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::storeGroup
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:166
 * @route '/dashboard/school-academics/rosters/groups'
 */
    const storeGroupForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: storeGroup.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::storeGroup
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:166
 * @route '/dashboard/school-academics/rosters/groups'
 */
        storeGroupForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: storeGroup.url(options),
            method: 'post',
        })
    
    storeGroup.form = storeGroupForm
/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::deactivateGroup
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:464
 * @route '/dashboard/school-academics/rosters/groups/{group}/deactivate'
 */
export const deactivateGroup = (args: { group: number | { id: number } } | [group: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: deactivateGroup.url(args, options),
    method: 'patch',
})

deactivateGroup.definition = {
    methods: ["patch"],
    url: '/dashboard/school-academics/rosters/groups/{group}/deactivate',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::deactivateGroup
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:464
 * @route '/dashboard/school-academics/rosters/groups/{group}/deactivate'
 */
deactivateGroup.url = (args: { group: number | { id: number } } | [group: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return deactivateGroup.definition.url
            .replace('{group}', parsedArgs.group.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::deactivateGroup
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:464
 * @route '/dashboard/school-academics/rosters/groups/{group}/deactivate'
 */
deactivateGroup.patch = (args: { group: number | { id: number } } | [group: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: deactivateGroup.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::deactivateGroup
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:464
 * @route '/dashboard/school-academics/rosters/groups/{group}/deactivate'
 */
    const deactivateGroupForm = (args: { group: number | { id: number } } | [group: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: deactivateGroup.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::deactivateGroup
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:464
 * @route '/dashboard/school-academics/rosters/groups/{group}/deactivate'
 */
        deactivateGroupForm.patch = (args: { group: number | { id: number } } | [group: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: deactivateGroup.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    deactivateGroup.form = deactivateGroupForm
/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::setPrimaryStage
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:515
 * @route '/dashboard/school-academics/rosters/groups/{group}/primary-stage'
 */
export const setPrimaryStage = (args: { group: number | { id: number } } | [group: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: setPrimaryStage.url(args, options),
    method: 'patch',
})

setPrimaryStage.definition = {
    methods: ["patch"],
    url: '/dashboard/school-academics/rosters/groups/{group}/primary-stage',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::setPrimaryStage
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:515
 * @route '/dashboard/school-academics/rosters/groups/{group}/primary-stage'
 */
setPrimaryStage.url = (args: { group: number | { id: number } } | [group: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return setPrimaryStage.definition.url
            .replace('{group}', parsedArgs.group.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::setPrimaryStage
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:515
 * @route '/dashboard/school-academics/rosters/groups/{group}/primary-stage'
 */
setPrimaryStage.patch = (args: { group: number | { id: number } } | [group: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: setPrimaryStage.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::setPrimaryStage
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:515
 * @route '/dashboard/school-academics/rosters/groups/{group}/primary-stage'
 */
    const setPrimaryStageForm = (args: { group: number | { id: number } } | [group: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: setPrimaryStage.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::setPrimaryStage
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:515
 * @route '/dashboard/school-academics/rosters/groups/{group}/primary-stage'
 */
        setPrimaryStageForm.patch = (args: { group: number | { id: number } } | [group: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: setPrimaryStage.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    setPrimaryStage.form = setPrimaryStageForm
/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::storeEnrollment
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:252
 * @route '/dashboard/school-academics/rosters/enrollments'
 */
export const storeEnrollment = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeEnrollment.url(options),
    method: 'post',
})

storeEnrollment.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/rosters/enrollments',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::storeEnrollment
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:252
 * @route '/dashboard/school-academics/rosters/enrollments'
 */
storeEnrollment.url = (options?: RouteQueryOptions) => {
    return storeEnrollment.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::storeEnrollment
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:252
 * @route '/dashboard/school-academics/rosters/enrollments'
 */
storeEnrollment.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeEnrollment.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::storeEnrollment
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:252
 * @route '/dashboard/school-academics/rosters/enrollments'
 */
    const storeEnrollmentForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: storeEnrollment.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::storeEnrollment
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:252
 * @route '/dashboard/school-academics/rosters/enrollments'
 */
        storeEnrollmentForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: storeEnrollment.url(options),
            method: 'post',
        })
    
    storeEnrollment.form = storeEnrollmentForm
/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::linkGuardian
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:333
 * @route '/dashboard/school-academics/rosters/guardians'
 */
export const linkGuardian = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: linkGuardian.url(options),
    method: 'post',
})

linkGuardian.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/rosters/guardians',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::linkGuardian
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:333
 * @route '/dashboard/school-academics/rosters/guardians'
 */
linkGuardian.url = (options?: RouteQueryOptions) => {
    return linkGuardian.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::linkGuardian
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:333
 * @route '/dashboard/school-academics/rosters/guardians'
 */
linkGuardian.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: linkGuardian.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::linkGuardian
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:333
 * @route '/dashboard/school-academics/rosters/guardians'
 */
    const linkGuardianForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: linkGuardian.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::linkGuardian
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:333
 * @route '/dashboard/school-academics/rosters/guardians'
 */
        linkGuardianForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: linkGuardian.url(options),
            method: 'post',
        })
    
    linkGuardian.form = linkGuardianForm
/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::storeTeachingAssignment
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:357
 * @route '/dashboard/school-academics/rosters/teaching-assignments'
 */
export const storeTeachingAssignment = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeTeachingAssignment.url(options),
    method: 'post',
})

storeTeachingAssignment.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/rosters/teaching-assignments',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::storeTeachingAssignment
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:357
 * @route '/dashboard/school-academics/rosters/teaching-assignments'
 */
storeTeachingAssignment.url = (options?: RouteQueryOptions) => {
    return storeTeachingAssignment.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::storeTeachingAssignment
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:357
 * @route '/dashboard/school-academics/rosters/teaching-assignments'
 */
storeTeachingAssignment.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeTeachingAssignment.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::storeTeachingAssignment
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:357
 * @route '/dashboard/school-academics/rosters/teaching-assignments'
 */
    const storeTeachingAssignmentForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: storeTeachingAssignment.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::storeTeachingAssignment
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:357
 * @route '/dashboard/school-academics/rosters/teaching-assignments'
 */
        storeTeachingAssignmentForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: storeTeachingAssignment.url(options),
            method: 'post',
        })
    
    storeTeachingAssignment.form = storeTeachingAssignmentForm
/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::linkSubject
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:526
 * @route '/dashboard/school-academics/rosters/teaching-assignments/{assignment}/subject'
 */
export const linkSubject = (args: { assignment: number | { id: number } } | [assignment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: linkSubject.url(args, options),
    method: 'patch',
})

linkSubject.definition = {
    methods: ["patch"],
    url: '/dashboard/school-academics/rosters/teaching-assignments/{assignment}/subject',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::linkSubject
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:526
 * @route '/dashboard/school-academics/rosters/teaching-assignments/{assignment}/subject'
 */
linkSubject.url = (args: { assignment: number | { id: number } } | [assignment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return linkSubject.definition.url
            .replace('{assignment}', parsedArgs.assignment.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::linkSubject
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:526
 * @route '/dashboard/school-academics/rosters/teaching-assignments/{assignment}/subject'
 */
linkSubject.patch = (args: { assignment: number | { id: number } } | [assignment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: linkSubject.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::linkSubject
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:526
 * @route '/dashboard/school-academics/rosters/teaching-assignments/{assignment}/subject'
 */
    const linkSubjectForm = (args: { assignment: number | { id: number } } | [assignment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: linkSubject.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::linkSubject
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:526
 * @route '/dashboard/school-academics/rosters/teaching-assignments/{assignment}/subject'
 */
        linkSubjectForm.patch = (args: { assignment: number | { id: number } } | [assignment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: linkSubject.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    linkSubject.form = linkSubjectForm
/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::deactivateTeachingAssignment
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:578
 * @route '/dashboard/school-academics/rosters/teaching-assignments/{assignment}/deactivate'
 */
export const deactivateTeachingAssignment = (args: { assignment: number | { id: number } } | [assignment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: deactivateTeachingAssignment.url(args, options),
    method: 'patch',
})

deactivateTeachingAssignment.definition = {
    methods: ["patch"],
    url: '/dashboard/school-academics/rosters/teaching-assignments/{assignment}/deactivate',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::deactivateTeachingAssignment
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:578
 * @route '/dashboard/school-academics/rosters/teaching-assignments/{assignment}/deactivate'
 */
deactivateTeachingAssignment.url = (args: { assignment: number | { id: number } } | [assignment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return deactivateTeachingAssignment.definition.url
            .replace('{assignment}', parsedArgs.assignment.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::deactivateTeachingAssignment
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:578
 * @route '/dashboard/school-academics/rosters/teaching-assignments/{assignment}/deactivate'
 */
deactivateTeachingAssignment.patch = (args: { assignment: number | { id: number } } | [assignment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: deactivateTeachingAssignment.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::deactivateTeachingAssignment
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:578
 * @route '/dashboard/school-academics/rosters/teaching-assignments/{assignment}/deactivate'
 */
    const deactivateTeachingAssignmentForm = (args: { assignment: number | { id: number } } | [assignment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: deactivateTeachingAssignment.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::deactivateTeachingAssignment
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:578
 * @route '/dashboard/school-academics/rosters/teaching-assignments/{assignment}/deactivate'
 */
        deactivateTeachingAssignmentForm.patch = (args: { assignment: number | { id: number } } | [assignment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: deactivateTeachingAssignment.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    deactivateTeachingAssignment.form = deactivateTeachingAssignmentForm
const InstitutionAcademicRosterController = { index, storeGroup, deactivateGroup, setPrimaryStage, storeEnrollment, linkGuardian, storeTeachingAssignment, linkSubject, deactivateTeachingAssignment }

export default InstitutionAcademicRosterController