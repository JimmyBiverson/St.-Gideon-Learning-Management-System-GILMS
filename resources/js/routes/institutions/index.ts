import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\InstitutionAccessController::store
 * @see app/Http/Controllers/InstitutionAccessController.php:24
 * @route '/dashboard/institutions'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/dashboard/institutions',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\InstitutionAccessController::store
 * @see app/Http/Controllers/InstitutionAccessController.php:24
 * @route '/dashboard/institutions'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstitutionAccessController::store
 * @see app/Http/Controllers/InstitutionAccessController.php:24
 * @route '/dashboard/institutions'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\InstitutionAccessController::store
 * @see app/Http/Controllers/InstitutionAccessController.php:24
 * @route '/dashboard/institutions'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\InstitutionAccessController::store
 * @see app/Http/Controllers/InstitutionAccessController.php:24
 * @route '/dashboard/institutions'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\InstitutionAccessController::select
 * @see app/Http/Controllers/InstitutionAccessController.php:46
 * @route '/dashboard/institutions/{institution}/select'
 */
export const select = (args: { institution: string | number } | [institution: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: select.url(args, options),
    method: 'post',
})

select.definition = {
    methods: ["post"],
    url: '/dashboard/institutions/{institution}/select',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\InstitutionAccessController::select
 * @see app/Http/Controllers/InstitutionAccessController.php:46
 * @route '/dashboard/institutions/{institution}/select'
 */
select.url = (args: { institution: string | number } | [institution: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return select.definition.url
            .replace('{institution}', parsedArgs.institution.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstitutionAccessController::select
 * @see app/Http/Controllers/InstitutionAccessController.php:46
 * @route '/dashboard/institutions/{institution}/select'
 */
select.post = (args: { institution: string | number } | [institution: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: select.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\InstitutionAccessController::select
 * @see app/Http/Controllers/InstitutionAccessController.php:46
 * @route '/dashboard/institutions/{institution}/select'
 */
    const selectForm = (args: { institution: string | number } | [institution: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: select.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\InstitutionAccessController::select
 * @see app/Http/Controllers/InstitutionAccessController.php:46
 * @route '/dashboard/institutions/{institution}/select'
 */
        selectForm.post = (args: { institution: string | number } | [institution: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: select.url(args, options),
            method: 'post',
        })
    
    select.form = selectForm
const institutions = {
    store: Object.assign(store, store),
select: Object.assign(select, select),
}

export default institutions