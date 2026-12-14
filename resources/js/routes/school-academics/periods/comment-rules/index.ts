import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\SchoolReportController::update
 * @see app/Http/Controllers/SchoolReportController.php:560
 * @route '/dashboard/school-academics/periods/{period}/comment-rules/{section}'
 */
export const update = (args: { period: number | { id: number }, section: string | number } | [period: number | { id: number }, section: string | number ], options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/dashboard/school-academics/periods/{period}/comment-rules/{section}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\SchoolReportController::update
 * @see app/Http/Controllers/SchoolReportController.php:560
 * @route '/dashboard/school-academics/periods/{period}/comment-rules/{section}'
 */
update.url = (args: { period: number | { id: number }, section: string | number } | [period: number | { id: number }, section: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    period: args[0],
                    section: args[1],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        period: typeof args.period === 'object'
                ? args.period.id
                : args.period,
                                section: args.section,
                }

    return update.definition.url
            .replace('{period}', parsedArgs.period.toString())
            .replace('{section}', parsedArgs.section.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolReportController::update
 * @see app/Http/Controllers/SchoolReportController.php:560
 * @route '/dashboard/school-academics/periods/{period}/comment-rules/{section}'
 */
update.put = (args: { period: number | { id: number }, section: string | number } | [period: number | { id: number }, section: string | number ], options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\SchoolReportController::update
 * @see app/Http/Controllers/SchoolReportController.php:560
 * @route '/dashboard/school-academics/periods/{period}/comment-rules/{section}'
 */
    const updateForm = (args: { period: number | { id: number }, section: string | number } | [period: number | { id: number }, section: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolReportController::update
 * @see app/Http/Controllers/SchoolReportController.php:560
 * @route '/dashboard/school-academics/periods/{period}/comment-rules/{section}'
 */
        updateForm.put = (args: { period: number | { id: number }, section: string | number } | [period: number | { id: number }, section: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PUT',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    update.form = updateForm
const commentRules = {
    update: Object.assign(update, update),
}

export default commentRules