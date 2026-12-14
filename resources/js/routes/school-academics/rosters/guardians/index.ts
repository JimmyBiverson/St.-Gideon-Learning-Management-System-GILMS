import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::link
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:333
 * @route '/dashboard/school-academics/rosters/guardians'
 */
export const link = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: link.url(options),
    method: 'post',
})

link.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/rosters/guardians',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::link
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:333
 * @route '/dashboard/school-academics/rosters/guardians'
 */
link.url = (options?: RouteQueryOptions) => {
    return link.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::link
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:333
 * @route '/dashboard/school-academics/rosters/guardians'
 */
link.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: link.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::link
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:333
 * @route '/dashboard/school-academics/rosters/guardians'
 */
    const linkForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: link.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\InstitutionAcademicRosterController::link
 * @see app/Http/Controllers/InstitutionAcademicRosterController.php:333
 * @route '/dashboard/school-academics/rosters/guardians'
 */
        linkForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: link.url(options),
            method: 'post',
        })
    
    link.form = linkForm
const guardians = {
    link: Object.assign(link, link),
}

export default guardians