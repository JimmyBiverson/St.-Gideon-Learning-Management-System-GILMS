import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\SchoolReportController::save
 * @see app/Http/Controllers/SchoolReportController.php:508
 * @route '/dashboard/school-academics/marksheets'
 */
export const save = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: save.url(options),
    method: 'post',
})

save.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/marksheets',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SchoolReportController::save
 * @see app/Http/Controllers/SchoolReportController.php:508
 * @route '/dashboard/school-academics/marksheets'
 */
save.url = (options?: RouteQueryOptions) => {
    return save.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolReportController::save
 * @see app/Http/Controllers/SchoolReportController.php:508
 * @route '/dashboard/school-academics/marksheets'
 */
save.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: save.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SchoolReportController::save
 * @see app/Http/Controllers/SchoolReportController.php:508
 * @route '/dashboard/school-academics/marksheets'
 */
    const saveForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: save.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolReportController::save
 * @see app/Http/Controllers/SchoolReportController.php:508
 * @route '/dashboard/school-academics/marksheets'
 */
        saveForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: save.url(options),
            method: 'post',
        })
    
    save.form = saveForm
/**
* @see \App\Http\Controllers\SchoolReportController::review
 * @see app/Http/Controllers/SchoolReportController.php:545
 * @route '/dashboard/school-academics/marksheets/review'
 */
export const review = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: review.url(options),
    method: 'post',
})

review.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/marksheets/review',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SchoolReportController::review
 * @see app/Http/Controllers/SchoolReportController.php:545
 * @route '/dashboard/school-academics/marksheets/review'
 */
review.url = (options?: RouteQueryOptions) => {
    return review.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolReportController::review
 * @see app/Http/Controllers/SchoolReportController.php:545
 * @route '/dashboard/school-academics/marksheets/review'
 */
review.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: review.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SchoolReportController::review
 * @see app/Http/Controllers/SchoolReportController.php:545
 * @route '/dashboard/school-academics/marksheets/review'
 */
    const reviewForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: review.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolReportController::review
 * @see app/Http/Controllers/SchoolReportController.php:545
 * @route '/dashboard/school-academics/marksheets/review'
 */
        reviewForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: review.url(options),
            method: 'post',
        })
    
    review.form = reviewForm
const marksheets = {
    save: Object.assign(save, save),
review: Object.assign(review, review),
}

export default marksheets