import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\SchoolReportController::update
 * @see app/Http/Controllers/SchoolReportController.php:580
 * @route '/dashboard/school-academics/reports/{report}/comments/{section}'
 */
export const update = (args: { report: number | { id: number }, section: string | number } | [report: number | { id: number }, section: string | number ], options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/dashboard/school-academics/reports/{report}/comments/{section}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\SchoolReportController::update
 * @see app/Http/Controllers/SchoolReportController.php:580
 * @route '/dashboard/school-academics/reports/{report}/comments/{section}'
 */
update.url = (args: { report: number | { id: number }, section: string | number } | [report: number | { id: number }, section: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    report: args[0],
                    section: args[1],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        report: typeof args.report === 'object'
                ? args.report.id
                : args.report,
                                section: args.section,
                }

    return update.definition.url
            .replace('{report}', parsedArgs.report.toString())
            .replace('{section}', parsedArgs.section.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolReportController::update
 * @see app/Http/Controllers/SchoolReportController.php:580
 * @route '/dashboard/school-academics/reports/{report}/comments/{section}'
 */
update.put = (args: { report: number | { id: number }, section: string | number } | [report: number | { id: number }, section: string | number ], options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\SchoolReportController::update
 * @see app/Http/Controllers/SchoolReportController.php:580
 * @route '/dashboard/school-academics/reports/{report}/comments/{section}'
 */
    const updateForm = (args: { report: number | { id: number }, section: string | number } | [report: number | { id: number }, section: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
 * @see app/Http/Controllers/SchoolReportController.php:580
 * @route '/dashboard/school-academics/reports/{report}/comments/{section}'
 */
        updateForm.put = (args: { report: number | { id: number }, section: string | number } | [report: number | { id: number }, section: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PUT',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    update.form = updateForm
const comments = {
    update: Object.assign(update, update),
}

export default comments