import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\StudentAcademicReportController::store
 * @see app/Http/Controllers/StudentAcademicReportController.php:172
 * @route '/student/reports/{periodId}/clearance-requests'
 */
export const store = (args: { periodId: string | number } | [periodId: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/student/reports/{periodId}/clearance-requests',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StudentAcademicReportController::store
 * @see app/Http/Controllers/StudentAcademicReportController.php:172
 * @route '/student/reports/{periodId}/clearance-requests'
 */
store.url = (args: { periodId: string | number } | [periodId: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { periodId: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    periodId: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        periodId: args.periodId,
                }

    return store.definition.url
            .replace('{periodId}', parsedArgs.periodId.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudentAcademicReportController::store
 * @see app/Http/Controllers/StudentAcademicReportController.php:172
 * @route '/student/reports/{periodId}/clearance-requests'
 */
store.post = (args: { periodId: string | number } | [periodId: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\StudentAcademicReportController::store
 * @see app/Http/Controllers/StudentAcademicReportController.php:172
 * @route '/student/reports/{periodId}/clearance-requests'
 */
    const storeForm = (args: { periodId: string | number } | [periodId: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\StudentAcademicReportController::store
 * @see app/Http/Controllers/StudentAcademicReportController.php:172
 * @route '/student/reports/{periodId}/clearance-requests'
 */
        storeForm.post = (args: { periodId: string | number } | [periodId: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(args, options),
            method: 'post',
        })
    
    store.form = storeForm
const clearanceRequests = {
    store: Object.assign(store, store),
}

export default clearanceRequests