import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\AcademicReportDocumentController::bulk
 * @see app/Http/Controllers/AcademicReportDocumentController.php:94
 * @route '/dashboard/school-academics/report-documents/class'
 */
export const bulk = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: bulk.url(options),
    method: 'get',
})

bulk.definition = {
    methods: ["get","head"],
    url: '/dashboard/school-academics/report-documents/class',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AcademicReportDocumentController::bulk
 * @see app/Http/Controllers/AcademicReportDocumentController.php:94
 * @route '/dashboard/school-academics/report-documents/class'
 */
bulk.url = (options?: RouteQueryOptions) => {
    return bulk.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AcademicReportDocumentController::bulk
 * @see app/Http/Controllers/AcademicReportDocumentController.php:94
 * @route '/dashboard/school-academics/report-documents/class'
 */
bulk.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: bulk.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\AcademicReportDocumentController::bulk
 * @see app/Http/Controllers/AcademicReportDocumentController.php:94
 * @route '/dashboard/school-academics/report-documents/class'
 */
bulk.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: bulk.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\AcademicReportDocumentController::bulk
 * @see app/Http/Controllers/AcademicReportDocumentController.php:94
 * @route '/dashboard/school-academics/report-documents/class'
 */
    const bulkForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: bulk.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\AcademicReportDocumentController::bulk
 * @see app/Http/Controllers/AcademicReportDocumentController.php:94
 * @route '/dashboard/school-academics/report-documents/class'
 */
        bulkForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: bulk.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\AcademicReportDocumentController::bulk
 * @see app/Http/Controllers/AcademicReportDocumentController.php:94
 * @route '/dashboard/school-academics/report-documents/class'
 */
        bulkForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: bulk.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    bulk.form = bulkForm
/**
* @see \App\Http\Controllers\AcademicReportDocumentController::staff
 * @see app/Http/Controllers/AcademicReportDocumentController.php:84
 * @route '/dashboard/school-academics/reports/{report}/document'
 */
export const staff = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: staff.url(args, options),
    method: 'get',
})

staff.definition = {
    methods: ["get","head"],
    url: '/dashboard/school-academics/reports/{report}/document',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AcademicReportDocumentController::staff
 * @see app/Http/Controllers/AcademicReportDocumentController.php:84
 * @route '/dashboard/school-academics/reports/{report}/document'
 */
staff.url = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return staff.definition.url
            .replace('{report}', parsedArgs.report.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\AcademicReportDocumentController::staff
 * @see app/Http/Controllers/AcademicReportDocumentController.php:84
 * @route '/dashboard/school-academics/reports/{report}/document'
 */
staff.get = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: staff.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\AcademicReportDocumentController::staff
 * @see app/Http/Controllers/AcademicReportDocumentController.php:84
 * @route '/dashboard/school-academics/reports/{report}/document'
 */
staff.head = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: staff.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\AcademicReportDocumentController::staff
 * @see app/Http/Controllers/AcademicReportDocumentController.php:84
 * @route '/dashboard/school-academics/reports/{report}/document'
 */
    const staffForm = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: staff.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\AcademicReportDocumentController::staff
 * @see app/Http/Controllers/AcademicReportDocumentController.php:84
 * @route '/dashboard/school-academics/reports/{report}/document'
 */
        staffForm.get = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: staff.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\AcademicReportDocumentController::staff
 * @see app/Http/Controllers/AcademicReportDocumentController.php:84
 * @route '/dashboard/school-academics/reports/{report}/document'
 */
        staffForm.head = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: staff.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    staff.form = staffForm
const reportDocuments = {
    bulk: Object.assign(bulk, bulk),
staff: Object.assign(staff, staff),
}

export default reportDocuments