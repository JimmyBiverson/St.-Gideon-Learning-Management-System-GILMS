import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\InstitutionAccessController::store
 * @see app/Http/Controllers/InstitutionAccessController.php:135
 * @route '/dashboard/institution-access/roles'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/dashboard/institution-access/roles',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\InstitutionAccessController::store
 * @see app/Http/Controllers/InstitutionAccessController.php:135
 * @route '/dashboard/institution-access/roles'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstitutionAccessController::store
 * @see app/Http/Controllers/InstitutionAccessController.php:135
 * @route '/dashboard/institution-access/roles'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\InstitutionAccessController::store
 * @see app/Http/Controllers/InstitutionAccessController.php:135
 * @route '/dashboard/institution-access/roles'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\InstitutionAccessController::store
 * @see app/Http/Controllers/InstitutionAccessController.php:135
 * @route '/dashboard/institution-access/roles'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
const roles = {
    store: Object.assign(store, store),
}

export default roles