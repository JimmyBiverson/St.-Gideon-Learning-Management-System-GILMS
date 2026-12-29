import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\InstitutionAdmissionsController::index
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:278
 * @route '/admissions'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/admissions',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\InstitutionAdmissionsController::index
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:278
 * @route '/admissions'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstitutionAdmissionsController::index
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:278
 * @route '/admissions'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\InstitutionAdmissionsController::index
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:278
 * @route '/admissions'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\InstitutionAdmissionsController::index
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:278
 * @route '/admissions'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\InstitutionAdmissionsController::index
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:278
 * @route '/admissions'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\InstitutionAdmissionsController::index
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:278
 * @route '/admissions'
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
* @see \App\Http\Controllers\InstitutionAdmissionsController::show
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:265
 * @route '/admissions/{institution}'
 */
export const show = (args: { institution: string | { slug: string } } | [institution: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/admissions/{institution}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\InstitutionAdmissionsController::show
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:265
 * @route '/admissions/{institution}'
 */
show.url = (args: { institution: string | { slug: string } } | [institution: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions) => {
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

    return show.definition.url
            .replace('{institution}', parsedArgs.institution.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstitutionAdmissionsController::show
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:265
 * @route '/admissions/{institution}'
 */
show.get = (args: { institution: string | { slug: string } } | [institution: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\InstitutionAdmissionsController::show
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:265
 * @route '/admissions/{institution}'
 */
show.head = (args: { institution: string | { slug: string } } | [institution: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\InstitutionAdmissionsController::show
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:265
 * @route '/admissions/{institution}'
 */
    const showForm = (args: { institution: string | { slug: string } } | [institution: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: show.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\InstitutionAdmissionsController::show
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:265
 * @route '/admissions/{institution}'
 */
        showForm.get = (args: { institution: string | { slug: string } } | [institution: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\InstitutionAdmissionsController::show
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:265
 * @route '/admissions/{institution}'
 */
        showForm.head = (args: { institution: string | { slug: string } } | [institution: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    show.form = showForm
/**
* @see \App\Http\Controllers\InstitutionAdmissionsController::submit
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:301
 * @route '/admissions/{institution}'
 */
export const submit = (args: { institution: string | { slug: string } } | [institution: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: submit.url(args, options),
    method: 'post',
})

submit.definition = {
    methods: ["post"],
    url: '/admissions/{institution}',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\InstitutionAdmissionsController::submit
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:301
 * @route '/admissions/{institution}'
 */
submit.url = (args: { institution: string | { slug: string } } | [institution: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions) => {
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

    return submit.definition.url
            .replace('{institution}', parsedArgs.institution.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstitutionAdmissionsController::submit
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:301
 * @route '/admissions/{institution}'
 */
submit.post = (args: { institution: string | { slug: string } } | [institution: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: submit.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\InstitutionAdmissionsController::submit
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:301
 * @route '/admissions/{institution}'
 */
    const submitForm = (args: { institution: string | { slug: string } } | [institution: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: submit.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\InstitutionAdmissionsController::submit
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:301
 * @route '/admissions/{institution}'
 */
        submitForm.post = (args: { institution: string | { slug: string } } | [institution: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: submit.url(args, options),
            method: 'post',
        })
    
    submit.form = submitForm
const admissions = {
    index: Object.assign(index, index),
show: Object.assign(show, show),
submit: Object.assign(submit, submit),
}

export default admissions