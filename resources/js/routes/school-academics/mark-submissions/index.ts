import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\SchoolReportController::store
 * @see app/Http/Controllers/SchoolReportController.php:655
 * @route '/dashboard/school-academics/mark-submissions'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/mark-submissions',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SchoolReportController::store
 * @see app/Http/Controllers/SchoolReportController.php:655
 * @route '/dashboard/school-academics/mark-submissions'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolReportController::store
 * @see app/Http/Controllers/SchoolReportController.php:655
 * @route '/dashboard/school-academics/mark-submissions'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SchoolReportController::store
 * @see app/Http/Controllers/SchoolReportController.php:655
 * @route '/dashboard/school-academics/mark-submissions'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolReportController::store
 * @see app/Http/Controllers/SchoolReportController.php:655
 * @route '/dashboard/school-academics/mark-submissions'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\SchoolReportController::submit
 * @see app/Http/Controllers/SchoolReportController.php:819
 * @route '/dashboard/school-academics/mark-submissions/{submission}/submit'
 */
export const submit = (args: { submission: number | { id: number } } | [submission: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: submit.url(args, options),
    method: 'post',
})

submit.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/mark-submissions/{submission}/submit',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SchoolReportController::submit
 * @see app/Http/Controllers/SchoolReportController.php:819
 * @route '/dashboard/school-academics/mark-submissions/{submission}/submit'
 */
submit.url = (args: { submission: number | { id: number } } | [submission: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { submission: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { submission: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    submission: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        submission: typeof args.submission === 'object'
                ? args.submission.id
                : args.submission,
                }

    return submit.definition.url
            .replace('{submission}', parsedArgs.submission.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolReportController::submit
 * @see app/Http/Controllers/SchoolReportController.php:819
 * @route '/dashboard/school-academics/mark-submissions/{submission}/submit'
 */
submit.post = (args: { submission: number | { id: number } } | [submission: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: submit.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SchoolReportController::submit
 * @see app/Http/Controllers/SchoolReportController.php:819
 * @route '/dashboard/school-academics/mark-submissions/{submission}/submit'
 */
    const submitForm = (args: { submission: number | { id: number } } | [submission: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: submit.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolReportController::submit
 * @see app/Http/Controllers/SchoolReportController.php:819
 * @route '/dashboard/school-academics/mark-submissions/{submission}/submit'
 */
        submitForm.post = (args: { submission: number | { id: number } } | [submission: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: submit.url(args, options),
            method: 'post',
        })
    
    submit.form = submitForm
/**
* @see \App\Http\Controllers\SchoolReportController::review
 * @see app/Http/Controllers/SchoolReportController.php:832
 * @route '/dashboard/school-academics/mark-submissions/{submission}/review'
 */
export const review = (args: { submission: number | { id: number } } | [submission: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: review.url(args, options),
    method: 'post',
})

review.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/mark-submissions/{submission}/review',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SchoolReportController::review
 * @see app/Http/Controllers/SchoolReportController.php:832
 * @route '/dashboard/school-academics/mark-submissions/{submission}/review'
 */
review.url = (args: { submission: number | { id: number } } | [submission: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { submission: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { submission: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    submission: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        submission: typeof args.submission === 'object'
                ? args.submission.id
                : args.submission,
                }

    return review.definition.url
            .replace('{submission}', parsedArgs.submission.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolReportController::review
 * @see app/Http/Controllers/SchoolReportController.php:832
 * @route '/dashboard/school-academics/mark-submissions/{submission}/review'
 */
review.post = (args: { submission: number | { id: number } } | [submission: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: review.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SchoolReportController::review
 * @see app/Http/Controllers/SchoolReportController.php:832
 * @route '/dashboard/school-academics/mark-submissions/{submission}/review'
 */
    const reviewForm = (args: { submission: number | { id: number } } | [submission: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: review.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolReportController::review
 * @see app/Http/Controllers/SchoolReportController.php:832
 * @route '/dashboard/school-academics/mark-submissions/{submission}/review'
 */
        reviewForm.post = (args: { submission: number | { id: number } } | [submission: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: review.url(args, options),
            method: 'post',
        })
    
    review.form = reviewForm
const markSubmissions = {
    store: Object.assign(store, store),
submit: Object.assign(submit, submit),
review: Object.assign(review, review),
}

export default markSubmissions