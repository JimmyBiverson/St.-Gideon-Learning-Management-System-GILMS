import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\StudentFinanceController::store
 * @see app/Http/Controllers/StudentFinanceController.php:14
 * @route '/student/fees/payments'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/student/fees/payments',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StudentFinanceController::store
 * @see app/Http/Controllers/StudentFinanceController.php:14
 * @route '/student/fees/payments'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudentFinanceController::store
 * @see app/Http/Controllers/StudentFinanceController.php:14
 * @route '/student/fees/payments'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\StudentFinanceController::store
 * @see app/Http/Controllers/StudentFinanceController.php:14
 * @route '/student/fees/payments'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\StudentFinanceController::store
 * @see app/Http/Controllers/StudentFinanceController.php:14
 * @route '/student/fees/payments'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
const payments = {
    store: Object.assign(store, store),
}

export default payments