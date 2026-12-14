import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
import clearanceRequests from './clearance-requests'
/**
* @see \App\Http\Controllers\AcademicReportDocumentController::sampleDocument
 * @see app/Http/Controllers/AcademicReportDocumentController.php:53
 * @route '/student/reports/sample/document'
 */
export const sampleDocument = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: sampleDocument.url(options),
    method: 'get',
})

sampleDocument.definition = {
    methods: ["get","head"],
    url: '/student/reports/sample/document',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AcademicReportDocumentController::sampleDocument
 * @see app/Http/Controllers/AcademicReportDocumentController.php:53
 * @route '/student/reports/sample/document'
 */
sampleDocument.url = (options?: RouteQueryOptions) => {
    return sampleDocument.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AcademicReportDocumentController::sampleDocument
 * @see app/Http/Controllers/AcademicReportDocumentController.php:53
 * @route '/student/reports/sample/document'
 */
sampleDocument.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: sampleDocument.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\AcademicReportDocumentController::sampleDocument
 * @see app/Http/Controllers/AcademicReportDocumentController.php:53
 * @route '/student/reports/sample/document'
 */
sampleDocument.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: sampleDocument.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\AcademicReportDocumentController::sampleDocument
 * @see app/Http/Controllers/AcademicReportDocumentController.php:53
 * @route '/student/reports/sample/document'
 */
    const sampleDocumentForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: sampleDocument.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\AcademicReportDocumentController::sampleDocument
 * @see app/Http/Controllers/AcademicReportDocumentController.php:53
 * @route '/student/reports/sample/document'
 */
        sampleDocumentForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: sampleDocument.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\AcademicReportDocumentController::sampleDocument
 * @see app/Http/Controllers/AcademicReportDocumentController.php:53
 * @route '/student/reports/sample/document'
 */
        sampleDocumentForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: sampleDocument.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    sampleDocument.form = sampleDocumentForm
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
* @see \App\Http\Controllers\AcademicReportDocumentController::document
 * @see app/Http/Controllers/AcademicReportDocumentController.php:23
 * @route '/student/reports/{report}/document'
 */
export const document = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: document.url(args, options),
    method: 'get',
})

document.definition = {
    methods: ["get","head"],
    url: '/student/reports/{report}/document',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AcademicReportDocumentController::document
 * @see app/Http/Controllers/AcademicReportDocumentController.php:23
 * @route '/student/reports/{report}/document'
 */
document.url = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return document.definition.url
            .replace('{report}', parsedArgs.report.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\AcademicReportDocumentController::document
 * @see app/Http/Controllers/AcademicReportDocumentController.php:23
 * @route '/student/reports/{report}/document'
 */
document.get = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: document.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\AcademicReportDocumentController::document
 * @see app/Http/Controllers/AcademicReportDocumentController.php:23
 * @route '/student/reports/{report}/document'
 */
document.head = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: document.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\AcademicReportDocumentController::document
 * @see app/Http/Controllers/AcademicReportDocumentController.php:23
 * @route '/student/reports/{report}/document'
 */
    const documentForm = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: document.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\AcademicReportDocumentController::document
 * @see app/Http/Controllers/AcademicReportDocumentController.php:23
 * @route '/student/reports/{report}/document'
 */
        documentForm.get = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: document.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\AcademicReportDocumentController::document
 * @see app/Http/Controllers/AcademicReportDocumentController.php:23
 * @route '/student/reports/{report}/document'
 */
        documentForm.head = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: document.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    document.form = documentForm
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
const reports = {
    sampleDocument: Object.assign(sampleDocument, sampleDocument),
sample: Object.assign(sample, sample),
download: Object.assign(download, download),
document: Object.assign(document, document),
show: Object.assign(show, show),
clearanceRequests: Object.assign(clearanceRequests, clearanceRequests),
}

export default reports