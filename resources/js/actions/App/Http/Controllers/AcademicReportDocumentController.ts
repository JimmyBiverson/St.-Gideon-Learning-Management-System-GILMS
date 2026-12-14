import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\AcademicReportDocumentController::sample
 * @see app/Http/Controllers/AcademicReportDocumentController.php:53
 * @route '/student/reports/sample/document'
 */
export const sample = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: sample.url(options),
    method: 'get',
})

sample.definition = {
    methods: ["get","head"],
    url: '/student/reports/sample/document',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AcademicReportDocumentController::sample
 * @see app/Http/Controllers/AcademicReportDocumentController.php:53
 * @route '/student/reports/sample/document'
 */
sample.url = (options?: RouteQueryOptions) => {
    return sample.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AcademicReportDocumentController::sample
 * @see app/Http/Controllers/AcademicReportDocumentController.php:53
 * @route '/student/reports/sample/document'
 */
sample.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: sample.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\AcademicReportDocumentController::sample
 * @see app/Http/Controllers/AcademicReportDocumentController.php:53
 * @route '/student/reports/sample/document'
 */
sample.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: sample.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\AcademicReportDocumentController::sample
 * @see app/Http/Controllers/AcademicReportDocumentController.php:53
 * @route '/student/reports/sample/document'
 */
    const sampleForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: sample.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\AcademicReportDocumentController::sample
 * @see app/Http/Controllers/AcademicReportDocumentController.php:53
 * @route '/student/reports/sample/document'
 */
        sampleForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: sample.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\AcademicReportDocumentController::sample
 * @see app/Http/Controllers/AcademicReportDocumentController.php:53
 * @route '/student/reports/sample/document'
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
* @see \App\Http\Controllers\AcademicReportDocumentController::verify
 * @see app/Http/Controllers/AcademicReportDocumentController.php:14
 * @route '/verify/report/{token}'
 */
export const verify = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: verify.url(args, options),
    method: 'get',
})

verify.definition = {
    methods: ["get","head"],
    url: '/verify/report/{token}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AcademicReportDocumentController::verify
 * @see app/Http/Controllers/AcademicReportDocumentController.php:14
 * @route '/verify/report/{token}'
 */
verify.url = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { token: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    token: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        token: args.token,
                }

    return verify.definition.url
            .replace('{token}', parsedArgs.token.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\AcademicReportDocumentController::verify
 * @see app/Http/Controllers/AcademicReportDocumentController.php:14
 * @route '/verify/report/{token}'
 */
verify.get = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: verify.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\AcademicReportDocumentController::verify
 * @see app/Http/Controllers/AcademicReportDocumentController.php:14
 * @route '/verify/report/{token}'
 */
verify.head = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: verify.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\AcademicReportDocumentController::verify
 * @see app/Http/Controllers/AcademicReportDocumentController.php:14
 * @route '/verify/report/{token}'
 */
    const verifyForm = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: verify.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\AcademicReportDocumentController::verify
 * @see app/Http/Controllers/AcademicReportDocumentController.php:14
 * @route '/verify/report/{token}'
 */
        verifyForm.get = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: verify.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\AcademicReportDocumentController::verify
 * @see app/Http/Controllers/AcademicReportDocumentController.php:14
 * @route '/verify/report/{token}'
 */
        verifyForm.head = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: verify.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    verify.form = verifyForm
/**
* @see \App\Http\Controllers\AcademicReportDocumentController::templatePreview
 * @see app/Http/Controllers/AcademicReportDocumentController.php:61
 * @route '/dashboard/school-academics/report-template/preview'
 */
export const templatePreview = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: templatePreview.url(options),
    method: 'get',
})

templatePreview.definition = {
    methods: ["get","post","head"],
    url: '/dashboard/school-academics/report-template/preview',
} satisfies RouteDefinition<["get","post","head"]>

/**
* @see \App\Http\Controllers\AcademicReportDocumentController::templatePreview
 * @see app/Http/Controllers/AcademicReportDocumentController.php:61
 * @route '/dashboard/school-academics/report-template/preview'
 */
templatePreview.url = (options?: RouteQueryOptions) => {
    return templatePreview.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AcademicReportDocumentController::templatePreview
 * @see app/Http/Controllers/AcademicReportDocumentController.php:61
 * @route '/dashboard/school-academics/report-template/preview'
 */
templatePreview.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: templatePreview.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\AcademicReportDocumentController::templatePreview
 * @see app/Http/Controllers/AcademicReportDocumentController.php:61
 * @route '/dashboard/school-academics/report-template/preview'
 */
templatePreview.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: templatePreview.url(options),
    method: 'post',
})
/**
* @see \App\Http\Controllers\AcademicReportDocumentController::templatePreview
 * @see app/Http/Controllers/AcademicReportDocumentController.php:61
 * @route '/dashboard/school-academics/report-template/preview'
 */
templatePreview.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: templatePreview.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\AcademicReportDocumentController::templatePreview
 * @see app/Http/Controllers/AcademicReportDocumentController.php:61
 * @route '/dashboard/school-academics/report-template/preview'
 */
    const templatePreviewForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: templatePreview.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\AcademicReportDocumentController::templatePreview
 * @see app/Http/Controllers/AcademicReportDocumentController.php:61
 * @route '/dashboard/school-academics/report-template/preview'
 */
        templatePreviewForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: templatePreview.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\AcademicReportDocumentController::templatePreview
 * @see app/Http/Controllers/AcademicReportDocumentController.php:61
 * @route '/dashboard/school-academics/report-template/preview'
 */
        templatePreviewForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: templatePreview.url(options),
            method: 'post',
        })
            /**
* @see \App\Http\Controllers\AcademicReportDocumentController::templatePreview
 * @see app/Http/Controllers/AcademicReportDocumentController.php:61
 * @route '/dashboard/school-academics/report-template/preview'
 */
        templatePreviewForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: templatePreview.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    templatePreview.form = templatePreviewForm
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
/**
* @see \App\Http\Controllers\AcademicReportDocumentController::student
 * @see app/Http/Controllers/AcademicReportDocumentController.php:23
 * @route '/student/reports/{report}/document'
 */
export const student = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: student.url(args, options),
    method: 'get',
})

student.definition = {
    methods: ["get","head"],
    url: '/student/reports/{report}/document',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AcademicReportDocumentController::student
 * @see app/Http/Controllers/AcademicReportDocumentController.php:23
 * @route '/student/reports/{report}/document'
 */
student.url = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return student.definition.url
            .replace('{report}', parsedArgs.report.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\AcademicReportDocumentController::student
 * @see app/Http/Controllers/AcademicReportDocumentController.php:23
 * @route '/student/reports/{report}/document'
 */
student.get = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: student.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\AcademicReportDocumentController::student
 * @see app/Http/Controllers/AcademicReportDocumentController.php:23
 * @route '/student/reports/{report}/document'
 */
student.head = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: student.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\AcademicReportDocumentController::student
 * @see app/Http/Controllers/AcademicReportDocumentController.php:23
 * @route '/student/reports/{report}/document'
 */
    const studentForm = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: student.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\AcademicReportDocumentController::student
 * @see app/Http/Controllers/AcademicReportDocumentController.php:23
 * @route '/student/reports/{report}/document'
 */
        studentForm.get = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: student.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\AcademicReportDocumentController::student
 * @see app/Http/Controllers/AcademicReportDocumentController.php:23
 * @route '/student/reports/{report}/document'
 */
        studentForm.head = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: student.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    student.form = studentForm
/**
* @see \App\Http\Controllers\AcademicReportDocumentController::guardians
 * @see app/Http/Controllers/AcademicReportDocumentController.php:35
 * @route '/student/guardian-reports'
 */
export const guardians = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: guardians.url(options),
    method: 'get',
})

guardians.definition = {
    methods: ["get","head"],
    url: '/student/guardian-reports',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AcademicReportDocumentController::guardians
 * @see app/Http/Controllers/AcademicReportDocumentController.php:35
 * @route '/student/guardian-reports'
 */
guardians.url = (options?: RouteQueryOptions) => {
    return guardians.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AcademicReportDocumentController::guardians
 * @see app/Http/Controllers/AcademicReportDocumentController.php:35
 * @route '/student/guardian-reports'
 */
guardians.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: guardians.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\AcademicReportDocumentController::guardians
 * @see app/Http/Controllers/AcademicReportDocumentController.php:35
 * @route '/student/guardian-reports'
 */
guardians.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: guardians.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\AcademicReportDocumentController::guardians
 * @see app/Http/Controllers/AcademicReportDocumentController.php:35
 * @route '/student/guardian-reports'
 */
    const guardiansForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: guardians.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\AcademicReportDocumentController::guardians
 * @see app/Http/Controllers/AcademicReportDocumentController.php:35
 * @route '/student/guardian-reports'
 */
        guardiansForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: guardians.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\AcademicReportDocumentController::guardians
 * @see app/Http/Controllers/AcademicReportDocumentController.php:35
 * @route '/student/guardian-reports'
 */
        guardiansForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: guardians.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    guardians.form = guardiansForm
const AcademicReportDocumentController = { sample, verify, templatePreview, bulk, staff, student, guardians }

export default AcademicReportDocumentController