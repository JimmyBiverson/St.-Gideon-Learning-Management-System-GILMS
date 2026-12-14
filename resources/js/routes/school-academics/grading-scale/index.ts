import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\SchoolReportController::update
 * @see app/Http/Controllers/SchoolReportController.php:419
 * @route '/dashboard/school-academics/grading-scale'
 */
export const update = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/dashboard/school-academics/grading-scale',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\SchoolReportController::update
 * @see app/Http/Controllers/SchoolReportController.php:419
 * @route '/dashboard/school-academics/grading-scale'
 */
update.url = (options?: RouteQueryOptions) => {
    return update.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolReportController::update
 * @see app/Http/Controllers/SchoolReportController.php:419
 * @route '/dashboard/school-academics/grading-scale'
 */
update.put = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\SchoolReportController::update
 * @see app/Http/Controllers/SchoolReportController.php:419
 * @route '/dashboard/school-academics/grading-scale'
 */
    const updateForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url({
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolReportController::update
 * @see app/Http/Controllers/SchoolReportController.php:419
 * @route '/dashboard/school-academics/grading-scale'
 */
        updateForm.put = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PUT',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    update.form = updateForm
const gradingScale = {
    update: Object.assign(update, update),
}

export default gradingScale