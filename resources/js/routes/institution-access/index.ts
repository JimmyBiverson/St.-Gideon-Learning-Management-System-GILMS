import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../wayfinder'
import roles from './roles'
import users from './users'
/**
* @see \App\Http\Controllers\InstitutionAccessController::index
 * @see app/Http/Controllers/InstitutionAccessController.php:60
 * @route '/dashboard/institution-access'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/dashboard/institution-access',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\InstitutionAccessController::index
 * @see app/Http/Controllers/InstitutionAccessController.php:60
 * @route '/dashboard/institution-access'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstitutionAccessController::index
 * @see app/Http/Controllers/InstitutionAccessController.php:60
 * @route '/dashboard/institution-access'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\InstitutionAccessController::index
 * @see app/Http/Controllers/InstitutionAccessController.php:60
 * @route '/dashboard/institution-access'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\InstitutionAccessController::index
 * @see app/Http/Controllers/InstitutionAccessController.php:60
 * @route '/dashboard/institution-access'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\InstitutionAccessController::index
 * @see app/Http/Controllers/InstitutionAccessController.php:60
 * @route '/dashboard/institution-access'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\InstitutionAccessController::index
 * @see app/Http/Controllers/InstitutionAccessController.php:60
 * @route '/dashboard/institution-access'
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
const institutionAccess = {
    index: Object.assign(index, index),
roles: Object.assign(roles, roles),
users: Object.assign(users, users),
}

export default institutionAccess