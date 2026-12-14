import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\InstitutionWorkspaceController::show
 * @see app/Http/Controllers/InstitutionWorkspaceController.php:13
 * @route '/dashboard/school-academics/workspace'
 */
export const show = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/dashboard/school-academics/workspace',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\InstitutionWorkspaceController::show
 * @see app/Http/Controllers/InstitutionWorkspaceController.php:13
 * @route '/dashboard/school-academics/workspace'
 */
show.url = (options?: RouteQueryOptions) => {
    return show.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstitutionWorkspaceController::show
 * @see app/Http/Controllers/InstitutionWorkspaceController.php:13
 * @route '/dashboard/school-academics/workspace'
 */
show.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\InstitutionWorkspaceController::show
 * @see app/Http/Controllers/InstitutionWorkspaceController.php:13
 * @route '/dashboard/school-academics/workspace'
 */
show.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\InstitutionWorkspaceController::show
 * @see app/Http/Controllers/InstitutionWorkspaceController.php:13
 * @route '/dashboard/school-academics/workspace'
 */
    const showForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: show.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\InstitutionWorkspaceController::show
 * @see app/Http/Controllers/InstitutionWorkspaceController.php:13
 * @route '/dashboard/school-academics/workspace'
 */
        showForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\InstitutionWorkspaceController::show
 * @see app/Http/Controllers/InstitutionWorkspaceController.php:13
 * @route '/dashboard/school-academics/workspace'
 */
        showForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    show.form = showForm
const InstitutionWorkspaceController = { show }

export default InstitutionWorkspaceController