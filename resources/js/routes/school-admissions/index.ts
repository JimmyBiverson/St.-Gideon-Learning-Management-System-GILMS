import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../wayfinder'
import profile from './profile'
import applications from './applications'
/**
* @see \App\Http\Controllers\InstitutionAdmissionsController::index
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:25
 * @route '/dashboard/school-admissions'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/dashboard/school-admissions',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\InstitutionAdmissionsController::index
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:25
 * @route '/dashboard/school-admissions'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstitutionAdmissionsController::index
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:25
 * @route '/dashboard/school-admissions'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\InstitutionAdmissionsController::index
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:25
 * @route '/dashboard/school-admissions'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\InstitutionAdmissionsController::index
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:25
 * @route '/dashboard/school-admissions'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\InstitutionAdmissionsController::index
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:25
 * @route '/dashboard/school-admissions'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\InstitutionAdmissionsController::index
 * @see app/Http/Controllers/InstitutionAdmissionsController.php:25
 * @route '/dashboard/school-admissions'
 */
        indexForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    index.form = indexForm
const schoolAdmissions = {
    index: Object.assign(index, index),
profile: Object.assign(profile, profile),
applications: Object.assign(applications, applications),
}

export default schoolAdmissions