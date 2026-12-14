import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\InstitutionAccessController::storeInstitution
 * @see app/Http/Controllers/InstitutionAccessController.php:24
 * @route '/dashboard/institutions'
 */
export const storeInstitution = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeInstitution.url(options),
    method: 'post',
})

storeInstitution.definition = {
    methods: ["post"],
    url: '/dashboard/institutions',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\InstitutionAccessController::storeInstitution
 * @see app/Http/Controllers/InstitutionAccessController.php:24
 * @route '/dashboard/institutions'
 */
storeInstitution.url = (options?: RouteQueryOptions) => {
    return storeInstitution.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstitutionAccessController::storeInstitution
 * @see app/Http/Controllers/InstitutionAccessController.php:24
 * @route '/dashboard/institutions'
 */
storeInstitution.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeInstitution.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\InstitutionAccessController::storeInstitution
 * @see app/Http/Controllers/InstitutionAccessController.php:24
 * @route '/dashboard/institutions'
 */
    const storeInstitutionForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: storeInstitution.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\InstitutionAccessController::storeInstitution
 * @see app/Http/Controllers/InstitutionAccessController.php:24
 * @route '/dashboard/institutions'
 */
        storeInstitutionForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: storeInstitution.url(options),
            method: 'post',
        })
    
    storeInstitution.form = storeInstitutionForm
/**
* @see \App\Http\Controllers\InstitutionAccessController::selectInstitution
 * @see app/Http/Controllers/InstitutionAccessController.php:46
 * @route '/dashboard/institutions/{institution}/select'
 */
export const selectInstitution = (args: { institution: string | number } | [institution: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: selectInstitution.url(args, options),
    method: 'post',
})

selectInstitution.definition = {
    methods: ["post"],
    url: '/dashboard/institutions/{institution}/select',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\InstitutionAccessController::selectInstitution
 * @see app/Http/Controllers/InstitutionAccessController.php:46
 * @route '/dashboard/institutions/{institution}/select'
 */
selectInstitution.url = (args: { institution: string | number } | [institution: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { institution: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    institution: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        institution: args.institution,
                }

    return selectInstitution.definition.url
            .replace('{institution}', parsedArgs.institution.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstitutionAccessController::selectInstitution
 * @see app/Http/Controllers/InstitutionAccessController.php:46
 * @route '/dashboard/institutions/{institution}/select'
 */
selectInstitution.post = (args: { institution: string | number } | [institution: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: selectInstitution.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\InstitutionAccessController::selectInstitution
 * @see app/Http/Controllers/InstitutionAccessController.php:46
 * @route '/dashboard/institutions/{institution}/select'
 */
    const selectInstitutionForm = (args: { institution: string | number } | [institution: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: selectInstitution.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\InstitutionAccessController::selectInstitution
 * @see app/Http/Controllers/InstitutionAccessController.php:46
 * @route '/dashboard/institutions/{institution}/select'
 */
        selectInstitutionForm.post = (args: { institution: string | number } | [institution: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: selectInstitution.url(args, options),
            method: 'post',
        })
    
    selectInstitution.form = selectInstitutionForm
/**
* @see \App\Http\Controllers\InstitutionAccessController::index
 * @see app/Http/Controllers/InstitutionAccessController.php:60
 * @route '/dashboard/institution-access'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/dashboard/institution-access',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\InstitutionAccessController::index
 * @see app/Http/Controllers/InstitutionAccessController.php:60
 * @route '/dashboard/institution-access'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstitutionAccessController::index
 * @see app/Http/Controllers/InstitutionAccessController.php:60
 * @route '/dashboard/institution-access'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\InstitutionAccessController::index
 * @see app/Http/Controllers/InstitutionAccessController.php:60
 * @route '/dashboard/institution-access'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\InstitutionAccessController::index
 * @see app/Http/Controllers/InstitutionAccessController.php:60
 * @route '/dashboard/institution-access'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\InstitutionAccessController::index
 * @see app/Http/Controllers/InstitutionAccessController.php:60
 * @route '/dashboard/institution-access'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\InstitutionAccessController::index
 * @see app/Http/Controllers/InstitutionAccessController.php:60
 * @route '/dashboard/institution-access'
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
* @see \App\Http\Controllers\InstitutionAccessController::storeRole
 * @see app/Http/Controllers/InstitutionAccessController.php:135
 * @route '/dashboard/institution-access/roles'
 */
export const storeRole = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeRole.url(options),
    method: 'post',
})

storeRole.definition = {
    methods: ["post"],
    url: '/dashboard/institution-access/roles',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\InstitutionAccessController::storeRole
 * @see app/Http/Controllers/InstitutionAccessController.php:135
 * @route '/dashboard/institution-access/roles'
 */
storeRole.url = (options?: RouteQueryOptions) => {
    return storeRole.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstitutionAccessController::storeRole
 * @see app/Http/Controllers/InstitutionAccessController.php:135
 * @route '/dashboard/institution-access/roles'
 */
storeRole.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeRole.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\InstitutionAccessController::storeRole
 * @see app/Http/Controllers/InstitutionAccessController.php:135
 * @route '/dashboard/institution-access/roles'
 */
    const storeRoleForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: storeRole.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\InstitutionAccessController::storeRole
 * @see app/Http/Controllers/InstitutionAccessController.php:135
 * @route '/dashboard/institution-access/roles'
 */
        storeRoleForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: storeRole.url(options),
            method: 'post',
        })
    
    storeRole.form = storeRoleForm
/**
* @see \App\Http\Controllers\InstitutionAccessController::syncUserRoles
 * @see app/Http/Controllers/InstitutionAccessController.php:173
 * @route '/dashboard/institution-access/users/{user}/roles'
 */
export const syncUserRoles = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: syncUserRoles.url(args, options),
    method: 'put',
})

syncUserRoles.definition = {
    methods: ["put"],
    url: '/dashboard/institution-access/users/{user}/roles',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\InstitutionAccessController::syncUserRoles
 * @see app/Http/Controllers/InstitutionAccessController.php:173
 * @route '/dashboard/institution-access/users/{user}/roles'
 */
syncUserRoles.url = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { user: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { user: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    user: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        user: typeof args.user === 'object'
                ? args.user.id
                : args.user,
                }

    return syncUserRoles.definition.url
            .replace('{user}', parsedArgs.user.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstitutionAccessController::syncUserRoles
 * @see app/Http/Controllers/InstitutionAccessController.php:173
 * @route '/dashboard/institution-access/users/{user}/roles'
 */
syncUserRoles.put = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: syncUserRoles.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\InstitutionAccessController::syncUserRoles
 * @see app/Http/Controllers/InstitutionAccessController.php:173
 * @route '/dashboard/institution-access/users/{user}/roles'
 */
    const syncUserRolesForm = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: syncUserRoles.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\InstitutionAccessController::syncUserRoles
 * @see app/Http/Controllers/InstitutionAccessController.php:173
 * @route '/dashboard/institution-access/users/{user}/roles'
 */
        syncUserRolesForm.put = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: syncUserRoles.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PUT',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    syncUserRoles.form = syncUserRolesForm
const InstitutionAccessController = { storeInstitution, selectInstitution, index, storeRole, syncUserRoles }

export default InstitutionAccessController