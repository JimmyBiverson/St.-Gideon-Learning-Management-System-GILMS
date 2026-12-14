import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\SchoolFinanceController::store
 * @see app/Http/Controllers/SchoolFinanceController.php:395
 * @route '/dashboard/school-academics/class-tuition'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/class-tuition',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SchoolFinanceController::store
 * @see app/Http/Controllers/SchoolFinanceController.php:395
 * @route '/dashboard/school-academics/class-tuition'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolFinanceController::store
 * @see app/Http/Controllers/SchoolFinanceController.php:395
 * @route '/dashboard/school-academics/class-tuition'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SchoolFinanceController::store
 * @see app/Http/Controllers/SchoolFinanceController.php:395
 * @route '/dashboard/school-academics/class-tuition'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolFinanceController::store
 * @see app/Http/Controllers/SchoolFinanceController.php:395
 * @route '/dashboard/school-academics/class-tuition'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
const classTuition = {
    store: Object.assign(store, store),
}

export default classTuition