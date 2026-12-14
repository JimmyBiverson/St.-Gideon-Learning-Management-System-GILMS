import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\SchoolReportController::decision
 * @see app/Http/Controllers/SchoolReportController.php:985
 * @route '/dashboard/school-academics/access-requests/{accessRequest}/decision'
 */
export const decision = (args: { accessRequest: number | { id: number } } | [accessRequest: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: decision.url(args, options),
    method: 'post',
})

decision.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/access-requests/{accessRequest}/decision',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SchoolReportController::decision
 * @see app/Http/Controllers/SchoolReportController.php:985
 * @route '/dashboard/school-academics/access-requests/{accessRequest}/decision'
 */
decision.url = (args: { accessRequest: number | { id: number } } | [accessRequest: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { accessRequest: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { accessRequest: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    accessRequest: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        accessRequest: typeof args.accessRequest === 'object'
                ? args.accessRequest.id
                : args.accessRequest,
                }

    return decision.definition.url
            .replace('{accessRequest}', parsedArgs.accessRequest.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolReportController::decision
 * @see app/Http/Controllers/SchoolReportController.php:985
 * @route '/dashboard/school-academics/access-requests/{accessRequest}/decision'
 */
decision.post = (args: { accessRequest: number | { id: number } } | [accessRequest: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: decision.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SchoolReportController::decision
 * @see app/Http/Controllers/SchoolReportController.php:985
 * @route '/dashboard/school-academics/access-requests/{accessRequest}/decision'
 */
    const decisionForm = (args: { accessRequest: number | { id: number } } | [accessRequest: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: decision.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolReportController::decision
 * @see app/Http/Controllers/SchoolReportController.php:985
 * @route '/dashboard/school-academics/access-requests/{accessRequest}/decision'
 */
        decisionForm.post = (args: { accessRequest: number | { id: number } } | [accessRequest: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: decision.url(args, options),
            method: 'post',
        })
    
    decision.form = decisionForm
const accessRequests = {
    decision: Object.assign(decision, decision),
}

export default accessRequests