import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\StudentAcademicReportController::sample
 * @see app/Http/Controllers/StudentAcademicReportController.php:22
 * @route '/student/reports/sample'
 */
export const sample = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: sample.url(options),
    method: 'get',
})

sample.definition = {
    methods: ["get","head"],
    url: '/student/reports/sample',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StudentAcademicReportController::sample
 * @see app/Http/Controllers/StudentAcademicReportController.php:22
 * @route '/student/reports/sample'
 */
sample.url = (options?: RouteQueryOptions) => {
    return sample.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudentAcademicReportController::sample
 * @see app/Http/Controllers/StudentAcademicReportController.php:22
 * @route '/student/reports/sample'
 */
sample.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: sample.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\StudentAcademicReportController::sample
 * @see app/Http/Controllers/StudentAcademicReportController.php:22
 * @route '/student/reports/sample'
 */
sample.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: sample.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\StudentAcademicReportController::sample
 * @see app/Http/Controllers/StudentAcademicReportController.php:22
 * @route '/student/reports/sample'
 */
    const sampleForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: sample.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\StudentAcademicReportController::sample
 * @see app/Http/Controllers/StudentAcademicReportController.php:22
 * @route '/student/reports/sample'
 */
        sampleForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: sample.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\StudentAcademicReportController::sample
 * @see app/Http/Controllers/StudentAcademicReportController.php:22
 * @route '/student/reports/sample'
 */
        sampleForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: sample.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    sample.form = sampleForm
/**
* @see \App\Http\Controllers\StudentAcademicReportController::download
 * @see app/Http/Controllers/StudentAcademicReportController.php:93
 * @route '/student/reports/{report}/download'
 */
export const download = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: download.url(args, options),
    method: 'get',
})

download.definition = {
    methods: ["get","head"],
    url: '/student/reports/{report}/download',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StudentAcademicReportController::download
 * @see app/Http/Controllers/StudentAcademicReportController.php:93
 * @route '/student/reports/{report}/download'
 */
download.url = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { report: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { report: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    report: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        report: typeof args.report === 'object'
                ? args.report.id
                : args.report,
                }

    return download.definition.url
            .replace('{report}', parsedArgs.report.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudentAcademicReportController::download
 * @see app/Http/Controllers/StudentAcademicReportController.php:93
 * @route '/student/reports/{report}/download'
 */
download.get = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: download.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\StudentAcademicReportController::download
 * @see app/Http/Controllers/StudentAcademicReportController.php:93
 * @route '/student/reports/{report}/download'
 */
download.head = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: download.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\StudentAcademicReportController::download
 * @see app/Http/Controllers/StudentAcademicReportController.php:93
 * @route '/student/reports/{report}/download'
 */
    const downloadForm = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: download.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\StudentAcademicReportController::download
 * @see app/Http/Controllers/StudentAcademicReportController.php:93
 * @route '/student/reports/{report}/download'
 */
        downloadForm.get = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: download.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\StudentAcademicReportController::download
 * @see app/Http/Controllers/StudentAcademicReportController.php:93
 * @route '/student/reports/{report}/download'
 */
        downloadForm.head = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: download.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    download.form = downloadForm
/**
* @see \App\Http\Controllers\StudentAcademicReportController::show
 * @see app/Http/Controllers/StudentAcademicReportController.php:27
 * @route '/student/reports/{report}'
 */
export const show = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/student/reports/{report}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StudentAcademicReportController::show
 * @see app/Http/Controllers/StudentAcademicReportController.php:27
 * @route '/student/reports/{report}'
 */
show.url = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { report: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { report: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    report: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        report: typeof args.report === 'object'
                ? args.report.id
                : args.report,
                }

    return show.definition.url
            .replace('{report}', parsedArgs.report.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudentAcademicReportController::show
 * @see app/Http/Controllers/StudentAcademicReportController.php:27
 * @route '/student/reports/{report}'
 */
show.get = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\StudentAcademicReportController::show
 * @see app/Http/Controllers/StudentAcademicReportController.php:27
 * @route '/student/reports/{report}'
 */
show.head = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\StudentAcademicReportController::show
 * @see app/Http/Controllers/StudentAcademicReportController.php:27
 * @route '/student/reports/{report}'
 */
    const showForm = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: show.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\StudentAcademicReportController::show
 * @see app/Http/Controllers/StudentAcademicReportController.php:27
 * @route '/student/reports/{report}'
 */
        showForm.get = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\StudentAcademicReportController::show
 * @see app/Http/Controllers/StudentAcademicReportController.php:27
 * @route '/student/reports/{report}'
 */
        showForm.head = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    show.form = showForm
/**
* @see \App\Http\Controllers\StudentAcademicReportController::requestAccess
 * @see app/Http/Controllers/StudentAcademicReportController.php:172
 * @route '/student/reports/{periodId}/clearance-requests'
 */
export const requestAccess = (args: { periodId: string | number } | [periodId: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: requestAccess.url(args, options),
    method: 'post',
})

requestAccess.definition = {
    methods: ["post"],
    url: '/student/reports/{periodId}/clearance-requests',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StudentAcademicReportController::requestAccess
 * @see app/Http/Controllers/StudentAcademicReportController.php:172
 * @route '/student/reports/{periodId}/clearance-requests'
 */
requestAccess.url = (args: { periodId: string | number } | [periodId: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { periodId: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    periodId: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        periodId: args.periodId,
                }

    return requestAccess.definition.url
            .replace('{periodId}', parsedArgs.periodId.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudentAcademicReportController::requestAccess
 * @see app/Http/Controllers/StudentAcademicReportController.php:172
 * @route '/student/reports/{periodId}/clearance-requests'
 */
requestAccess.post = (args: { periodId: string | number } | [periodId: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: requestAccess.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\StudentAcademicReportController::requestAccess
 * @see app/Http/Controllers/StudentAcademicReportController.php:172
 * @route '/student/reports/{periodId}/clearance-requests'
 */
    const requestAccessForm = (args: { periodId: string | number } | [periodId: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: requestAccess.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\StudentAcademicReportController::requestAccess
 * @see app/Http/Controllers/StudentAcademicReportController.php:172
 * @route '/student/reports/{periodId}/clearance-requests'
 */
        requestAccessForm.post = (args: { periodId: string | number } | [periodId: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: requestAccess.url(args, options),
            method: 'post',
        })
    
    requestAccess.form = requestAccessForm
const StudentAcademicReportController = { sample, download, show, requestAccess }

export default StudentAcademicReportController