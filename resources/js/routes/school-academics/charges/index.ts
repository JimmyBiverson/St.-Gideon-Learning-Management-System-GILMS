import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\SchoolFinanceController::store
 * @see app/Http/Controllers/SchoolFinanceController.php:418
 * @route '/dashboard/school-academics/charges'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/charges',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SchoolFinanceController::store
 * @see app/Http/Controllers/SchoolFinanceController.php:418
 * @route '/dashboard/school-academics/charges'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolFinanceController::store
 * @see app/Http/Controllers/SchoolFinanceController.php:418
 * @route '/dashboard/school-academics/charges'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SchoolFinanceController::store
 * @see app/Http/Controllers/SchoolFinanceController.php:418
 * @route '/dashboard/school-academics/charges'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolFinanceController::store
 * @see app/Http/Controllers/SchoolFinanceController.php:418
 * @route '/dashboard/school-academics/charges'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
const charges = {
    store: Object.assign(store, store),
}

export default charges