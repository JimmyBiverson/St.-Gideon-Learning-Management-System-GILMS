import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\SchoolFinanceController::update
 * @see app/Http/Controllers/SchoolFinanceController.php:324
 * @route '/dashboard/school-academics/periods/{period}/individual-policy'
 */
export const update = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/dashboard/school-academics/periods/{period}/individual-policy',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\SchoolFinanceController::update
 * @see app/Http/Controllers/SchoolFinanceController.php:324
 * @route '/dashboard/school-academics/periods/{period}/individual-policy'
 */
update.url = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { period: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { period: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    period: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        period: typeof args.period === 'object'
                ? args.period.id
                : args.period,
                }

    return update.definition.url
            .replace('{period}', parsedArgs.period.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolFinanceController::update
 * @see app/Http/Controllers/SchoolFinanceController.php:324
 * @route '/dashboard/school-academics/periods/{period}/individual-policy'
 */
update.put = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\SchoolFinanceController::update
 * @see app/Http/Controllers/SchoolFinanceController.php:324
 * @route '/dashboard/school-academics/periods/{period}/individual-policy'
 */
    const updateForm = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolFinanceController::update
 * @see app/Http/Controllers/SchoolFinanceController.php:324
 * @route '/dashboard/school-academics/periods/{period}/individual-policy'
 */
        updateForm.put = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PUT',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    update.form = updateForm
const individualPolicy = {
    update: Object.assign(update, update),
}

export default individualPolicy