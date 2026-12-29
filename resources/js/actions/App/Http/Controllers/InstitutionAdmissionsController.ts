import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\InstitutionAdmissionsController::index
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:25
 * @route '/dashboard/school-admissions'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/dashboard/school-admissions',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\InstitutionAdmissionsController::index
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:25
 * @route '/dashboard/school-admissions'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstitutionAdmissionsController::index
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:25
 * @route '/dashboard/school-admissions'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\InstitutionAdmissionsController::index
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:25
 * @route '/dashboard/school-admissions'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\InstitutionAdmissionsController::index
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:25
 * @route '/dashboard/school-admissions'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\InstitutionAdmissionsController::index
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:25
 * @route '/dashboard/school-admissions'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\InstitutionAdmissionsController::index
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:25
 * @route '/dashboard/school-admissions'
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
* @see \App\Http\Controllers\InstitutionAdmissionsController::updateProfile
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:98
 * @route '/dashboard/school-admissions/profile'
 */
export const updateProfile = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: updateProfile.url(options),
    method: 'put',
})

updateProfile.definition = {
    methods: ["put"],
    url: '/dashboard/school-admissions/profile',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\InstitutionAdmissionsController::updateProfile
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:98
 * @route '/dashboard/school-admissions/profile'
 */
updateProfile.url = (options?: RouteQueryOptions) => {
    return updateProfile.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstitutionAdmissionsController::updateProfile
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:98
 * @route '/dashboard/school-admissions/profile'
 */
updateProfile.put = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: updateProfile.url(options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\InstitutionAdmissionsController::updateProfile
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:98
 * @route '/dashboard/school-admissions/profile'
 */
    const updateProfileForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: updateProfile.url({
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\InstitutionAdmissionsController::updateProfile
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:98
 * @route '/dashboard/school-admissions/profile'
 */
        updateProfileForm.put = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: updateProfile.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PUT',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    updateProfile.form = updateProfileForm
/**
* @see \App\Http\Controllers\InstitutionAdmissionsController::updateApplication
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:165
 * @route '/dashboard/school-admissions/applications/{application}'
 */
export const updateApplication = (args: { application: string | number | { id: string | number } } | [application: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: updateApplication.url(args, options),
    method: 'put',
})

updateApplication.definition = {
    methods: ["put"],
    url: '/dashboard/school-admissions/applications/{application}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\InstitutionAdmissionsController::updateApplication
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:165
 * @route '/dashboard/school-admissions/applications/{application}'
 */
updateApplication.url = (args: { application: string | number | { id: string | number } } | [application: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { application: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { application: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    application: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        application: typeof args.application === 'object'
                ? args.application.id
                : args.application,
                }

    return updateApplication.definition.url
            .replace('{application}', parsedArgs.application.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstitutionAdmissionsController::updateApplication
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:165
 * @route '/dashboard/school-admissions/applications/{application}'
 */
updateApplication.put = (args: { application: string | number | { id: string | number } } | [application: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: updateApplication.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\InstitutionAdmissionsController::updateApplication
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:165
 * @route '/dashboard/school-admissions/applications/{application}'
 */
    const updateApplicationForm = (args: { application: string | number | { id: string | number } } | [application: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: updateApplication.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\InstitutionAdmissionsController::updateApplication
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:165
 * @route '/dashboard/school-admissions/applications/{application}'
 */
        updateApplicationForm.put = (args: { application: string | number | { id: string | number } } | [application: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: updateApplication.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PUT',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    updateApplication.form = updateApplicationForm
/**
* @see \App\Http\Controllers\InstitutionAdmissionsController::directory
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:278
 * @route '/admissions'
 */
export const directory = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: directory.url(options),
    method: 'get',
})

directory.definition = {
    methods: ["get","head"],
    url: '/admissions',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\InstitutionAdmissionsController::directory
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:278
 * @route '/admissions'
 */
directory.url = (options?: RouteQueryOptions) => {
    return directory.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstitutionAdmissionsController::directory
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:278
 * @route '/admissions'
 */
directory.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: directory.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\InstitutionAdmissionsController::directory
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:278
 * @route '/admissions'
 */
directory.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: directory.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\InstitutionAdmissionsController::directory
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:278
 * @route '/admissions'
 */
    const directoryForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: directory.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\InstitutionAdmissionsController::directory
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:278
 * @route '/admissions'
 */
        directoryForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: directory.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\InstitutionAdmissionsController::directory
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:278
 * @route '/admissions'
 */
        directoryForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: directory.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    directory.form = directoryForm
/**
* @see \App\Http\Controllers\InstitutionAdmissionsController::showPublic
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:265
 * @route '/admissions/{institution}'
 */
export const showPublic = (args: { institution: string | { slug: string } } | [institution: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: showPublic.url(args, options),
    method: 'get',
})

showPublic.definition = {
    methods: ["get","head"],
    url: '/admissions/{institution}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\InstitutionAdmissionsController::showPublic
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:265
 * @route '/admissions/{institution}'
 */
showPublic.url = (args: { institution: string | { slug: string } } | [institution: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { institution: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'slug' in args) {
            args = { institution: args.slug }
        }
    
    if (Array.isArray(args)) {
        args = {
                    institution: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        institution: typeof args.institution === 'object'
                ? args.institution.slug
                : args.institution,
                }

    return showPublic.definition.url
            .replace('{institution}', parsedArgs.institution.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstitutionAdmissionsController::showPublic
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:265
 * @route '/admissions/{institution}'
 */
showPublic.get = (args: { institution: string | { slug: string } } | [institution: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: showPublic.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\InstitutionAdmissionsController::showPublic
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:265
 * @route '/admissions/{institution}'
 */
showPublic.head = (args: { institution: string | { slug: string } } | [institution: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: showPublic.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\InstitutionAdmissionsController::showPublic
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:265
 * @route '/admissions/{institution}'
 */
    const showPublicForm = (args: { institution: string | { slug: string } } | [institution: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: showPublic.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\InstitutionAdmissionsController::showPublic
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:265
 * @route '/admissions/{institution}'
 */
        showPublicForm.get = (args: { institution: string | { slug: string } } | [institution: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: showPublic.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\InstitutionAdmissionsController::showPublic
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:265
 * @route '/admissions/{institution}'
 */
        showPublicForm.head = (args: { institution: string | { slug: string } } | [institution: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: showPublic.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    showPublic.form = showPublicForm
/**
* @see \App\Http\Controllers\InstitutionAdmissionsController::submitPublic
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:301
 * @route '/admissions/{institution}'
 */
export const submitPublic = (args: { institution: string | { slug: string } } | [institution: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: submitPublic.url(args, options),
    method: 'post',
})

submitPublic.definition = {
    methods: ["post"],
    url: '/admissions/{institution}',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\InstitutionAdmissionsController::submitPublic
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:301
 * @route '/admissions/{institution}'
 */
submitPublic.url = (args: { institution: string | { slug: string } } | [institution: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { institution: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'slug' in args) {
            args = { institution: args.slug }
        }
    
    if (Array.isArray(args)) {
        args = {
                    institution: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        institution: typeof args.institution === 'object'
                ? args.institution.slug
                : args.institution,
                }

    return submitPublic.definition.url
            .replace('{institution}', parsedArgs.institution.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstitutionAdmissionsController::submitPublic
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:301
 * @route '/admissions/{institution}'
 */
submitPublic.post = (args: { institution: string | { slug: string } } | [institution: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: submitPublic.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\InstitutionAdmissionsController::submitPublic
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:301
 * @route '/admissions/{institution}'
 */
    const submitPublicForm = (args: { institution: string | { slug: string } } | [institution: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: submitPublic.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\InstitutionAdmissionsController::submitPublic
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:301
 * @route '/admissions/{institution}'
 */
        submitPublicForm.post = (args: { institution: string | { slug: string } } | [institution: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: submitPublic.url(args, options),
            method: 'post',
        })
    
    submitPublic.form = submitPublicForm
const InstitutionAdmissionsController = { index, updateProfile, updateApplication, directory, showPublic, submitPublic }

export default InstitutionAdmissionsController