import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::store
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:252
 * @route '/dashboard/school-academics/rosters/enrollments'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/rosters/enrollments',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::store
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:252
 * @route '/dashboard/school-academics/rosters/enrollments'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::store
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:252
 * @route '/dashboard/school-academics/rosters/enrollments'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::store
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:252
 * @route '/dashboard/school-academics/rosters/enrollments'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::store
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:252
 * @route '/dashboard/school-academics/rosters/enrollments'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
const enrollments = {
    store: Object.assign(store, store),
}

export default enrollments