import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
import groups from './groups'
import enrollments from './enrollments'
import guardians from './guardians'
import teachingAssignments from './teaching-assignments'
/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::index
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:28
 * @route '/dashboard/school-academics/rosters'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/dashboard/school-academics/rosters',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::index
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:28
 * @route '/dashboard/school-academics/rosters'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::index
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:28
 * @route '/dashboard/school-academics/rosters'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::index
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:28
 * @route '/dashboard/school-academics/rosters'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::index
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:28
 * @route '/dashboard/school-academics/rosters'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::index
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:28
 * @route '/dashboard/school-academics/rosters'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::index
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:28
 * @route '/dashboard/school-academics/rosters'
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
const rosters = {
    index: Object.assign(index, index),
groups: Object.assign(groups, groups),
enrollments: Object.assign(enrollments, enrollments),
guardians: Object.assign(guardians, guardians),
teachingAssignments: Object.assign(teachingAssignments, teachingAssignments),
}

export default rosters