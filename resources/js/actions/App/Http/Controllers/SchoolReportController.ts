import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\SchoolReportController::saveGradingScale
 * @see app/Http/Controllers/SchoolReportController.php:375
 * @route '/dashboard/school-academics/periods/{period}/grading-scale'
 */
export const saveGradingScale = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: saveGradingScale.url(args, options),
    method: 'put',
})

saveGradingScale.definition = {
    methods: ["put"],
    url: '/dashboard/school-academics/periods/{period}/grading-scale',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\SchoolReportController::saveGradingScale
 * @see app/Http/Controllers/SchoolReportController.php:375
 * @route '/dashboard/school-academics/periods/{period}/grading-scale'
 */
saveGradingScale.url = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { period: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { period: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    period: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        period: typeof args.period === 'object'
                ? args.period.id
                : args.period,
                }

    return saveGradingScale.definition.url
            .replace('{period}', parsedArgs.period.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolReportController::saveGradingScale
 * @see app/Http/Controllers/SchoolReportController.php:375
 * @route '/dashboard/school-academics/periods/{period}/grading-scale'
 */
saveGradingScale.put = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: saveGradingScale.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\SchoolReportController::saveGradingScale
 * @see app/Http/Controllers/SchoolReportController.php:375
 * @route '/dashboard/school-academics/periods/{period}/grading-scale'
 */
    const saveGradingScaleForm = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: saveGradingScale.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolReportController::saveGradingScale
 * @see app/Http/Controllers/SchoolReportController.php:375
 * @route '/dashboard/school-academics/periods/{period}/grading-scale'
 */
        saveGradingScaleForm.put = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: saveGradingScale.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PUT',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    saveGradingScale.form = saveGradingScaleForm
/**
* @see \App\Http\Controllers\SchoolReportController::saveSchoolGradingScale
 * @see app/Http/Controllers/SchoolReportController.php:421
 * @route '/dashboard/school-academics/grading-scale'
 */
export const saveSchoolGradingScale = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: saveSchoolGradingScale.url(options),
    method: 'put',
})

saveSchoolGradingScale.definition = {
    methods: ["put"],
    url: '/dashboard/school-academics/grading-scale',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\SchoolReportController::saveSchoolGradingScale
 * @see app/Http/Controllers/SchoolReportController.php:421
 * @route '/dashboard/school-academics/grading-scale'
 */
saveSchoolGradingScale.url = (options?: RouteQueryOptions) => {
    return saveSchoolGradingScale.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolReportController::saveSchoolGradingScale
 * @see app/Http/Controllers/SchoolReportController.php:421
 * @route '/dashboard/school-academics/grading-scale'
 */
saveSchoolGradingScale.put = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: saveSchoolGradingScale.url(options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\SchoolReportController::saveSchoolGradingScale
 * @see app/Http/Controllers/SchoolReportController.php:421
 * @route '/dashboard/school-academics/grading-scale'
 */
    const saveSchoolGradingScaleForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: saveSchoolGradingScale.url({
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolReportController::saveSchoolGradingScale
 * @see app/Http/Controllers/SchoolReportController.php:421
 * @route '/dashboard/school-academics/grading-scale'
 */
        saveSchoolGradingScaleForm.put = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: saveSchoolGradingScale.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PUT',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    saveSchoolGradingScale.form = saveSchoolGradingScaleForm
/**
* @see \App\Http\Controllers\SchoolReportController::saveCommentRules
 * @see app/Http/Controllers/SchoolReportController.php:562
 * @route '/dashboard/school-academics/periods/{period}/comment-rules/{section}'
 */
export const saveCommentRules = (args: { period: number | { id: number }, section: string | number } | [period: number | { id: number }, section: string | number ], options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: saveCommentRules.url(args, options),
    method: 'put',
})

saveCommentRules.definition = {
    methods: ["put"],
    url: '/dashboard/school-academics/periods/{period}/comment-rules/{section}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\SchoolReportController::saveCommentRules
 * @see app/Http/Controllers/SchoolReportController.php:562
 * @route '/dashboard/school-academics/periods/{period}/comment-rules/{section}'
 */
saveCommentRules.url = (args: { period: number | { id: number }, section: string | number } | [period: number | { id: number }, section: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    period: args[0],
                    section: args[1],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        period: typeof args.period === 'object'
                ? args.period.id
                : args.period,
                                section: args.section,
                }

    return saveCommentRules.definition.url
            .replace('{period}', parsedArgs.period.toString())
            .replace('{section}', parsedArgs.section.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolReportController::saveCommentRules
 * @see app/Http/Controllers/SchoolReportController.php:562
 * @route '/dashboard/school-academics/periods/{period}/comment-rules/{section}'
 */
saveCommentRules.put = (args: { period: number | { id: number }, section: string | number } | [period: number | { id: number }, section: string | number ], options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: saveCommentRules.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\SchoolReportController::saveCommentRules
 * @see app/Http/Controllers/SchoolReportController.php:562
 * @route '/dashboard/school-academics/periods/{period}/comment-rules/{section}'
 */
    const saveCommentRulesForm = (args: { period: number | { id: number }, section: string | number } | [period: number | { id: number }, section: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: saveCommentRules.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolReportController::saveCommentRules
 * @see app/Http/Controllers/SchoolReportController.php:562
 * @route '/dashboard/school-academics/periods/{period}/comment-rules/{section}'
 */
        saveCommentRulesForm.put = (args: { period: number | { id: number }, section: string | number } | [period: number | { id: number }, section: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: saveCommentRules.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PUT',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    saveCommentRules.form = saveCommentRulesForm
/**
* @see \App\Http\Controllers\SchoolReportController::saveComment
 * @see app/Http/Controllers/SchoolReportController.php:582
 * @route '/dashboard/school-academics/reports/{report}/comments/{section}'
 */
export const saveComment = (args: { report: number | { id: number }, section: string | number } | [report: number | { id: number }, section: string | number ], options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: saveComment.url(args, options),
    method: 'put',
})

saveComment.definition = {
    methods: ["put"],
    url: '/dashboard/school-academics/reports/{report}/comments/{section}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\SchoolReportController::saveComment
 * @see app/Http/Controllers/SchoolReportController.php:582
 * @route '/dashboard/school-academics/reports/{report}/comments/{section}'
 */
saveComment.url = (args: { report: number | { id: number }, section: string | number } | [report: number | { id: number }, section: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    report: args[0],
                    section: args[1],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        report: typeof args.report === 'object'
                ? args.report.id
                : args.report,
                                section: args.section,
                }

    return saveComment.definition.url
            .replace('{report}', parsedArgs.report.toString())
            .replace('{section}', parsedArgs.section.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolReportController::saveComment
 * @see app/Http/Controllers/SchoolReportController.php:582
 * @route '/dashboard/school-academics/reports/{report}/comments/{section}'
 */
saveComment.put = (args: { report: number | { id: number }, section: string | number } | [report: number | { id: number }, section: string | number ], options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: saveComment.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\SchoolReportController::saveComment
 * @see app/Http/Controllers/SchoolReportController.php:582
 * @route '/dashboard/school-academics/reports/{report}/comments/{section}'
 */
    const saveCommentForm = (args: { report: number | { id: number }, section: string | number } | [report: number | { id: number }, section: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: saveComment.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolReportController::saveComment
 * @see app/Http/Controllers/SchoolReportController.php:582
 * @route '/dashboard/school-academics/reports/{report}/comments/{section}'
 */
        saveCommentForm.put = (args: { report: number | { id: number }, section: string | number } | [report: number | { id: number }, section: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: saveComment.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PUT',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    saveComment.form = saveCommentForm
/**
* @see \App\Http\Controllers\SchoolReportController::index
 * @see app/Http/Controllers/SchoolReportController.php:30
 * @route '/dashboard/school-academics/reports'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/dashboard/school-academics/reports',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\SchoolReportController::index
 * @see app/Http/Controllers/SchoolReportController.php:30
 * @route '/dashboard/school-academics/reports'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolReportController::index
 * @see app/Http/Controllers/SchoolReportController.php:30
 * @route '/dashboard/school-academics/reports'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\SchoolReportController::index
 * @see app/Http/Controllers/SchoolReportController.php:30
 * @route '/dashboard/school-academics/reports'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\SchoolReportController::index
 * @see app/Http/Controllers/SchoolReportController.php:30
 * @route '/dashboard/school-academics/reports'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\SchoolReportController::index
 * @see app/Http/Controllers/SchoolReportController.php:30
 * @route '/dashboard/school-academics/reports'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\SchoolReportController::index
 * @see app/Http/Controllers/SchoolReportController.php:30
 * @route '/dashboard/school-academics/reports'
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
/**
* @see \App\Http\Controllers\SchoolReportController::saveTemplate
 * @see app/Http/Controllers/SchoolReportController.php:480
 * @route '/dashboard/school-academics/report-template'
 */
export const saveTemplate = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: saveTemplate.url(options),
    method: 'post',
})

saveTemplate.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/report-template',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SchoolReportController::saveTemplate
 * @see app/Http/Controllers/SchoolReportController.php:480
 * @route '/dashboard/school-academics/report-template'
 */
saveTemplate.url = (options?: RouteQueryOptions) => {
    return saveTemplate.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolReportController::saveTemplate
 * @see app/Http/Controllers/SchoolReportController.php:480
 * @route '/dashboard/school-academics/report-template'
 */
saveTemplate.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: saveTemplate.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SchoolReportController::saveTemplate
 * @see app/Http/Controllers/SchoolReportController.php:480
 * @route '/dashboard/school-academics/report-template'
 */
    const saveTemplateForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: saveTemplate.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolReportController::saveTemplate
 * @see app/Http/Controllers/SchoolReportController.php:480
 * @route '/dashboard/school-academics/report-template'
 */
        saveTemplateForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: saveTemplate.url(options),
            method: 'post',
        })
    
    saveTemplate.form = saveTemplateForm
/**
* @see \App\Http\Controllers\SchoolReportController::saveMarksheet
 * @see app/Http/Controllers/SchoolReportController.php:510
 * @route '/dashboard/school-academics/marksheets'
 */
export const saveMarksheet = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: saveMarksheet.url(options),
    method: 'post',
})

saveMarksheet.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/marksheets',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SchoolReportController::saveMarksheet
 * @see app/Http/Controllers/SchoolReportController.php:510
 * @route '/dashboard/school-academics/marksheets'
 */
saveMarksheet.url = (options?: RouteQueryOptions) => {
    return saveMarksheet.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolReportController::saveMarksheet
 * @see app/Http/Controllers/SchoolReportController.php:510
 * @route '/dashboard/school-academics/marksheets'
 */
saveMarksheet.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: saveMarksheet.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SchoolReportController::saveMarksheet
 * @see app/Http/Controllers/SchoolReportController.php:510
 * @route '/dashboard/school-academics/marksheets'
 */
    const saveMarksheetForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: saveMarksheet.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolReportController::saveMarksheet
 * @see app/Http/Controllers/SchoolReportController.php:510
 * @route '/dashboard/school-academics/marksheets'
 */
        saveMarksheetForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: saveMarksheet.url(options),
            method: 'post',
        })
    
    saveMarksheet.form = saveMarksheetForm
/**
* @see \App\Http\Controllers\SchoolReportController::reviewMarksheet
 * @see app/Http/Controllers/SchoolReportController.php:547
 * @route '/dashboard/school-academics/marksheets/review'
 */
export const reviewMarksheet = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: reviewMarksheet.url(options),
    method: 'post',
})

reviewMarksheet.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/marksheets/review',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SchoolReportController::reviewMarksheet
 * @see app/Http/Controllers/SchoolReportController.php:547
 * @route '/dashboard/school-academics/marksheets/review'
 */
reviewMarksheet.url = (options?: RouteQueryOptions) => {
    return reviewMarksheet.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolReportController::reviewMarksheet
 * @see app/Http/Controllers/SchoolReportController.php:547
 * @route '/dashboard/school-academics/marksheets/review'
 */
reviewMarksheet.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: reviewMarksheet.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SchoolReportController::reviewMarksheet
 * @see app/Http/Controllers/SchoolReportController.php:547
 * @route '/dashboard/school-academics/marksheets/review'
 */
    const reviewMarksheetForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: reviewMarksheet.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolReportController::reviewMarksheet
 * @see app/Http/Controllers/SchoolReportController.php:547
 * @route '/dashboard/school-academics/marksheets/review'
 */
        reviewMarksheetForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: reviewMarksheet.url(options),
            method: 'post',
        })
    
    reviewMarksheet.form = reviewMarksheetForm
/**
* @see \App\Http\Controllers\SchoolReportController::storeMarkSubmission
 * @see app/Http/Controllers/SchoolReportController.php:657
 * @route '/dashboard/school-academics/mark-submissions'
 */
export const storeMarkSubmission = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeMarkSubmission.url(options),
    method: 'post',
})

storeMarkSubmission.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/mark-submissions',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SchoolReportController::storeMarkSubmission
 * @see app/Http/Controllers/SchoolReportController.php:657
 * @route '/dashboard/school-academics/mark-submissions'
 */
storeMarkSubmission.url = (options?: RouteQueryOptions) => {
    return storeMarkSubmission.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolReportController::storeMarkSubmission
 * @see app/Http/Controllers/SchoolReportController.php:657
 * @route '/dashboard/school-academics/mark-submissions'
 */
storeMarkSubmission.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeMarkSubmission.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SchoolReportController::storeMarkSubmission
 * @see app/Http/Controllers/SchoolReportController.php:657
 * @route '/dashboard/school-academics/mark-submissions'
 */
    const storeMarkSubmissionForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: storeMarkSubmission.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolReportController::storeMarkSubmission
 * @see app/Http/Controllers/SchoolReportController.php:657
 * @route '/dashboard/school-academics/mark-submissions'
 */
        storeMarkSubmissionForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: storeMarkSubmission.url(options),
            method: 'post',
        })
    
    storeMarkSubmission.form = storeMarkSubmissionForm
/**
* @see \App\Http\Controllers\SchoolReportController::storePhysicalExam
 * @see app/Http/Controllers/SchoolReportController.php:687
 * @route '/dashboard/school-academics/physical-exams'
 */
export const storePhysicalExam = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storePhysicalExam.url(options),
    method: 'post',
})

storePhysicalExam.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/physical-exams',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SchoolReportController::storePhysicalExam
 * @see app/Http/Controllers/SchoolReportController.php:687
 * @route '/dashboard/school-academics/physical-exams'
 */
storePhysicalExam.url = (options?: RouteQueryOptions) => {
    return storePhysicalExam.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolReportController::storePhysicalExam
 * @see app/Http/Controllers/SchoolReportController.php:687
 * @route '/dashboard/school-academics/physical-exams'
 */
storePhysicalExam.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storePhysicalExam.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SchoolReportController::storePhysicalExam
 * @see app/Http/Controllers/SchoolReportController.php:687
 * @route '/dashboard/school-academics/physical-exams'
 */
    const storePhysicalExamForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: storePhysicalExam.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolReportController::storePhysicalExam
 * @see app/Http/Controllers/SchoolReportController.php:687
 * @route '/dashboard/school-academics/physical-exams'
 */
        storePhysicalExamForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: storePhysicalExam.url(options),
            method: 'post',
        })
    
    storePhysicalExam.form = storePhysicalExamForm
/**
* @see \App\Http\Controllers\SchoolReportController::updatePhysicalExam
 * @see app/Http/Controllers/SchoolReportController.php:758
 * @route '/dashboard/school-academics/physical-exams/{exam}'
 */
export const updatePhysicalExam = (args: { exam: number | { id: number } } | [exam: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: updatePhysicalExam.url(args, options),
    method: 'put',
})

updatePhysicalExam.definition = {
    methods: ["put"],
    url: '/dashboard/school-academics/physical-exams/{exam}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\SchoolReportController::updatePhysicalExam
 * @see app/Http/Controllers/SchoolReportController.php:758
 * @route '/dashboard/school-academics/physical-exams/{exam}'
 */
updatePhysicalExam.url = (args: { exam: number | { id: number } } | [exam: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { exam: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { exam: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    exam: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        exam: typeof args.exam === 'object'
                ? args.exam.id
                : args.exam,
                }

    return updatePhysicalExam.definition.url
            .replace('{exam}', parsedArgs.exam.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolReportController::updatePhysicalExam
 * @see app/Http/Controllers/SchoolReportController.php:758
 * @route '/dashboard/school-academics/physical-exams/{exam}'
 */
updatePhysicalExam.put = (args: { exam: number | { id: number } } | [exam: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: updatePhysicalExam.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\SchoolReportController::updatePhysicalExam
 * @see app/Http/Controllers/SchoolReportController.php:758
 * @route '/dashboard/school-academics/physical-exams/{exam}'
 */
    const updatePhysicalExamForm = (args: { exam: number | { id: number } } | [exam: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: updatePhysicalExam.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolReportController::updatePhysicalExam
 * @see app/Http/Controllers/SchoolReportController.php:758
 * @route '/dashboard/school-academics/physical-exams/{exam}'
 */
        updatePhysicalExamForm.put = (args: { exam: number | { id: number } } | [exam: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: updatePhysicalExam.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PUT',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    updatePhysicalExam.form = updatePhysicalExamForm
/**
* @see \App\Http\Controllers\SchoolReportController::deletePhysicalExam
 * @see app/Http/Controllers/SchoolReportController.php:791
 * @route '/dashboard/school-academics/physical-exams/{exam}'
 */
export const deletePhysicalExam = (args: { exam: number | { id: number } } | [exam: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: deletePhysicalExam.url(args, options),
    method: 'delete',
})

deletePhysicalExam.definition = {
    methods: ["delete"],
    url: '/dashboard/school-academics/physical-exams/{exam}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\SchoolReportController::deletePhysicalExam
 * @see app/Http/Controllers/SchoolReportController.php:791
 * @route '/dashboard/school-academics/physical-exams/{exam}'
 */
deletePhysicalExam.url = (args: { exam: number | { id: number } } | [exam: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { exam: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { exam: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    exam: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        exam: typeof args.exam === 'object'
                ? args.exam.id
                : args.exam,
                }

    return deletePhysicalExam.definition.url
            .replace('{exam}', parsedArgs.exam.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolReportController::deletePhysicalExam
 * @see app/Http/Controllers/SchoolReportController.php:791
 * @route '/dashboard/school-academics/physical-exams/{exam}'
 */
deletePhysicalExam.delete = (args: { exam: number | { id: number } } | [exam: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: deletePhysicalExam.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\SchoolReportController::deletePhysicalExam
 * @see app/Http/Controllers/SchoolReportController.php:791
 * @route '/dashboard/school-academics/physical-exams/{exam}'
 */
    const deletePhysicalExamForm = (args: { exam: number | { id: number } } | [exam: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: deletePhysicalExam.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolReportController::deletePhysicalExam
 * @see app/Http/Controllers/SchoolReportController.php:791
 * @route '/dashboard/school-academics/physical-exams/{exam}'
 */
        deletePhysicalExamForm.delete = (args: { exam: number | { id: number } } | [exam: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: deletePhysicalExam.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    deletePhysicalExam.form = deletePhysicalExamForm
/**
* @see \App\Http\Controllers\SchoolReportController::submitMark
 * @see app/Http/Controllers/SchoolReportController.php:823
 * @route '/dashboard/school-academics/mark-submissions/{submission}/submit'
 */
export const submitMark = (args: { submission: number | { id: number } } | [submission: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: submitMark.url(args, options),
    method: 'post',
})

submitMark.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/mark-submissions/{submission}/submit',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SchoolReportController::submitMark
 * @see app/Http/Controllers/SchoolReportController.php:823
 * @route '/dashboard/school-academics/mark-submissions/{submission}/submit'
 */
submitMark.url = (args: { submission: number | { id: number } } | [submission: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return submitMark.definition.url
            .replace('{submission}', parsedArgs.submission.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolReportController::submitMark
 * @see app/Http/Controllers/SchoolReportController.php:823
 * @route '/dashboard/school-academics/mark-submissions/{submission}/submit'
 */
submitMark.post = (args: { submission: number | { id: number } } | [submission: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: submitMark.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SchoolReportController::submitMark
 * @see app/Http/Controllers/SchoolReportController.php:823
 * @route '/dashboard/school-academics/mark-submissions/{submission}/submit'
 */
    const submitMarkForm = (args: { submission: number | { id: number } } | [submission: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: submitMark.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolReportController::submitMark
 * @see app/Http/Controllers/SchoolReportController.php:823
 * @route '/dashboard/school-academics/mark-submissions/{submission}/submit'
 */
        submitMarkForm.post = (args: { submission: number | { id: number } } | [submission: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: submitMark.url(args, options),
            method: 'post',
        })
    
    submitMark.form = submitMarkForm
/**
* @see \App\Http\Controllers\SchoolReportController::reviewMark
 * @see app/Http/Controllers/SchoolReportController.php:836
 * @route '/dashboard/school-academics/mark-submissions/{submission}/review'
 */
export const reviewMark = (args: { submission: number | { id: number } } | [submission: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: reviewMark.url(args, options),
    method: 'post',
})

reviewMark.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/mark-submissions/{submission}/review',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SchoolReportController::reviewMark
 * @see app/Http/Controllers/SchoolReportController.php:836
 * @route '/dashboard/school-academics/mark-submissions/{submission}/review'
 */
reviewMark.url = (args: { submission: number | { id: number } } | [submission: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return reviewMark.definition.url
            .replace('{submission}', parsedArgs.submission.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolReportController::reviewMark
 * @see app/Http/Controllers/SchoolReportController.php:836
 * @route '/dashboard/school-academics/mark-submissions/{submission}/review'
 */
reviewMark.post = (args: { submission: number | { id: number } } | [submission: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: reviewMark.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SchoolReportController::reviewMark
 * @see app/Http/Controllers/SchoolReportController.php:836
 * @route '/dashboard/school-academics/mark-submissions/{submission}/review'
 */
    const reviewMarkForm = (args: { submission: number | { id: number } } | [submission: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: reviewMark.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolReportController::reviewMark
 * @see app/Http/Controllers/SchoolReportController.php:836
 * @route '/dashboard/school-academics/mark-submissions/{submission}/review'
 */
        reviewMarkForm.post = (args: { submission: number | { id: number } } | [submission: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: reviewMark.url(args, options),
            method: 'post',
        })
    
    reviewMark.form = reviewMarkForm
/**
* @see \App\Http\Controllers\SchoolReportController::compileReport
 * @see app/Http/Controllers/SchoolReportController.php:861
 * @route '/dashboard/school-academics/reports/compile'
 */
export const compileReport = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: compileReport.url(options),
    method: 'post',
})

compileReport.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/reports/compile',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SchoolReportController::compileReport
 * @see app/Http/Controllers/SchoolReportController.php:861
 * @route '/dashboard/school-academics/reports/compile'
 */
compileReport.url = (options?: RouteQueryOptions) => {
    return compileReport.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolReportController::compileReport
 * @see app/Http/Controllers/SchoolReportController.php:861
 * @route '/dashboard/school-academics/reports/compile'
 */
compileReport.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: compileReport.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SchoolReportController::compileReport
 * @see app/Http/Controllers/SchoolReportController.php:861
 * @route '/dashboard/school-academics/reports/compile'
 */
    const compileReportForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: compileReport.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolReportController::compileReport
 * @see app/Http/Controllers/SchoolReportController.php:861
 * @route '/dashboard/school-academics/reports/compile'
 */
        compileReportForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: compileReport.url(options),
            method: 'post',
        })
    
    compileReport.form = compileReportForm
/**
* @see \App\Http\Controllers\SchoolReportController::publishReadyReports
 * @see app/Http/Controllers/SchoolReportController.php:902
 * @route '/dashboard/school-academics/reports/publish-ready'
 */
export const publishReadyReports = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: publishReadyReports.url(options),
    method: 'post',
})

publishReadyReports.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/reports/publish-ready',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SchoolReportController::publishReadyReports
 * @see app/Http/Controllers/SchoolReportController.php:902
 * @route '/dashboard/school-academics/reports/publish-ready'
 */
publishReadyReports.url = (options?: RouteQueryOptions) => {
    return publishReadyReports.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolReportController::publishReadyReports
 * @see app/Http/Controllers/SchoolReportController.php:902
 * @route '/dashboard/school-academics/reports/publish-ready'
 */
publishReadyReports.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: publishReadyReports.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SchoolReportController::publishReadyReports
 * @see app/Http/Controllers/SchoolReportController.php:902
 * @route '/dashboard/school-academics/reports/publish-ready'
 */
    const publishReadyReportsForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: publishReadyReports.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolReportController::publishReadyReports
 * @see app/Http/Controllers/SchoolReportController.php:902
 * @route '/dashboard/school-academics/reports/publish-ready'
 */
        publishReadyReportsForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: publishReadyReports.url(options),
            method: 'post',
        })
    
    publishReadyReports.form = publishReadyReportsForm
/**
* @see \App\Http\Controllers\SchoolReportController::store
 * @see app/Http/Controllers/SchoolReportController.php:610
 * @route '/dashboard/school-academics/reports'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/reports',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SchoolReportController::store
 * @see app/Http/Controllers/SchoolReportController.php:610
 * @route '/dashboard/school-academics/reports'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolReportController::store
 * @see app/Http/Controllers/SchoolReportController.php:610
 * @route '/dashboard/school-academics/reports'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SchoolReportController::store
 * @see app/Http/Controllers/SchoolReportController.php:610
 * @route '/dashboard/school-academics/reports'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolReportController::store
 * @see app/Http/Controllers/SchoolReportController.php:610
 * @route '/dashboard/school-academics/reports'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\SchoolReportController::submit
 * @see app/Http/Controllers/SchoolReportController.php:877
 * @route '/dashboard/school-academics/reports/{report}/submit'
 */
export const submit = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: submit.url(args, options),
    method: 'post',
})

submit.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/reports/{report}/submit',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SchoolReportController::submit
 * @see app/Http/Controllers/SchoolReportController.php:877
 * @route '/dashboard/school-academics/reports/{report}/submit'
 */
submit.url = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return submit.definition.url
            .replace('{report}', parsedArgs.report.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolReportController::submit
 * @see app/Http/Controllers/SchoolReportController.php:877
 * @route '/dashboard/school-academics/reports/{report}/submit'
 */
submit.post = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: submit.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SchoolReportController::submit
 * @see app/Http/Controllers/SchoolReportController.php:877
 * @route '/dashboard/school-academics/reports/{report}/submit'
 */
    const submitForm = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: submit.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolReportController::submit
 * @see app/Http/Controllers/SchoolReportController.php:877
 * @route '/dashboard/school-academics/reports/{report}/submit'
 */
        submitForm.post = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: submit.url(args, options),
            method: 'post',
        })
    
    submit.form = submitForm
/**
* @see \App\Http\Controllers\SchoolReportController::approveAndPublish
 * @see app/Http/Controllers/SchoolReportController.php:934
 * @route '/dashboard/school-academics/reports/{report}/approve-and-publish'
 */
export const approveAndPublish = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: approveAndPublish.url(args, options),
    method: 'post',
})

approveAndPublish.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/reports/{report}/approve-and-publish',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SchoolReportController::approveAndPublish
 * @see app/Http/Controllers/SchoolReportController.php:934
 * @route '/dashboard/school-academics/reports/{report}/approve-and-publish'
 */
approveAndPublish.url = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return approveAndPublish.definition.url
            .replace('{report}', parsedArgs.report.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolReportController::approveAndPublish
 * @see app/Http/Controllers/SchoolReportController.php:934
 * @route '/dashboard/school-academics/reports/{report}/approve-and-publish'
 */
approveAndPublish.post = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: approveAndPublish.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SchoolReportController::approveAndPublish
 * @see app/Http/Controllers/SchoolReportController.php:934
 * @route '/dashboard/school-academics/reports/{report}/approve-and-publish'
 */
    const approveAndPublishForm = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: approveAndPublish.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolReportController::approveAndPublish
 * @see app/Http/Controllers/SchoolReportController.php:934
 * @route '/dashboard/school-academics/reports/{report}/approve-and-publish'
 */
        approveAndPublishForm.post = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: approveAndPublish.url(args, options),
            method: 'post',
        })
    
    approveAndPublish.form = approveAndPublishForm
/**
* @see \App\Http\Controllers\SchoolReportController::approve
 * @see app/Http/Controllers/SchoolReportController.php:956
 * @route '/dashboard/school-academics/reports/{report}/approve'
 */
export const approve = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: approve.url(args, options),
    method: 'post',
})

approve.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/reports/{report}/approve',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SchoolReportController::approve
 * @see app/Http/Controllers/SchoolReportController.php:956
 * @route '/dashboard/school-academics/reports/{report}/approve'
 */
approve.url = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return approve.definition.url
            .replace('{report}', parsedArgs.report.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolReportController::approve
 * @see app/Http/Controllers/SchoolReportController.php:956
 * @route '/dashboard/school-academics/reports/{report}/approve'
 */
approve.post = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: approve.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SchoolReportController::approve
 * @see app/Http/Controllers/SchoolReportController.php:956
 * @route '/dashboard/school-academics/reports/{report}/approve'
 */
    const approveForm = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: approve.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolReportController::approve
 * @see app/Http/Controllers/SchoolReportController.php:956
 * @route '/dashboard/school-academics/reports/{report}/approve'
 */
        approveForm.post = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: approve.url(args, options),
            method: 'post',
        })
    
    approve.form = approveForm
/**
* @see \App\Http\Controllers\SchoolReportController::reviewReport
 * @see app/Http/Controllers/SchoolReportController.php:963
 * @route '/dashboard/school-academics/reports/{report}/review'
 */
export const reviewReport = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: reviewReport.url(args, options),
    method: 'post',
})

reviewReport.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/reports/{report}/review',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SchoolReportController::reviewReport
 * @see app/Http/Controllers/SchoolReportController.php:963
 * @route '/dashboard/school-academics/reports/{report}/review'
 */
reviewReport.url = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return reviewReport.definition.url
            .replace('{report}', parsedArgs.report.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolReportController::reviewReport
 * @see app/Http/Controllers/SchoolReportController.php:963
 * @route '/dashboard/school-academics/reports/{report}/review'
 */
reviewReport.post = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: reviewReport.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SchoolReportController::reviewReport
 * @see app/Http/Controllers/SchoolReportController.php:963
 * @route '/dashboard/school-academics/reports/{report}/review'
 */
    const reviewReportForm = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: reviewReport.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolReportController::reviewReport
 * @see app/Http/Controllers/SchoolReportController.php:963
 * @route '/dashboard/school-academics/reports/{report}/review'
 */
        reviewReportForm.post = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: reviewReport.url(args, options),
            method: 'post',
        })
    
    reviewReport.form = reviewReportForm
/**
* @see \App\Http\Controllers\SchoolReportController::reviseReport
 * @see app/Http/Controllers/SchoolReportController.php:970
 * @route '/dashboard/school-academics/reports/{report}/revision'
 */
export const reviseReport = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: reviseReport.url(args, options),
    method: 'post',
})

reviseReport.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/reports/{report}/revision',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SchoolReportController::reviseReport
 * @see app/Http/Controllers/SchoolReportController.php:970
 * @route '/dashboard/school-academics/reports/{report}/revision'
 */
reviseReport.url = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return reviseReport.definition.url
            .replace('{report}', parsedArgs.report.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolReportController::reviseReport
 * @see app/Http/Controllers/SchoolReportController.php:970
 * @route '/dashboard/school-academics/reports/{report}/revision'
 */
reviseReport.post = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: reviseReport.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SchoolReportController::reviseReport
 * @see app/Http/Controllers/SchoolReportController.php:970
 * @route '/dashboard/school-academics/reports/{report}/revision'
 */
    const reviseReportForm = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: reviseReport.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolReportController::reviseReport
 * @see app/Http/Controllers/SchoolReportController.php:970
 * @route '/dashboard/school-academics/reports/{report}/revision'
 */
        reviseReportForm.post = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: reviseReport.url(args, options),
            method: 'post',
        })
    
    reviseReport.form = reviseReportForm
/**
* @see \App\Http\Controllers\SchoolReportController::publish
 * @see app/Http/Controllers/SchoolReportController.php:1004
 * @route '/dashboard/school-academics/reports/{report}/publish'
 */
export const publish = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: publish.url(args, options),
    method: 'post',
})

publish.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/reports/{report}/publish',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SchoolReportController::publish
 * @see app/Http/Controllers/SchoolReportController.php:1004
 * @route '/dashboard/school-academics/reports/{report}/publish'
 */
publish.url = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return publish.definition.url
            .replace('{report}', parsedArgs.report.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolReportController::publish
 * @see app/Http/Controllers/SchoolReportController.php:1004
 * @route '/dashboard/school-academics/reports/{report}/publish'
 */
publish.post = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: publish.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SchoolReportController::publish
 * @see app/Http/Controllers/SchoolReportController.php:1004
 * @route '/dashboard/school-academics/reports/{report}/publish'
 */
    const publishForm = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: publish.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolReportController::publish
 * @see app/Http/Controllers/SchoolReportController.php:1004
 * @route '/dashboard/school-academics/reports/{report}/publish'
 */
        publishForm.post = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: publish.url(args, options),
            method: 'post',
        })
    
    publish.form = publishForm
/**
* @see \App\Http\Controllers\SchoolReportController::decideAccessRequest
 * @see app/Http/Controllers/SchoolReportController.php:1011
 * @route '/dashboard/school-academics/access-requests/{accessRequest}/decision'
 */
export const decideAccessRequest = (args: { accessRequest: number | { id: number } } | [accessRequest: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: decideAccessRequest.url(args, options),
    method: 'post',
})

decideAccessRequest.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/access-requests/{accessRequest}/decision',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SchoolReportController::decideAccessRequest
 * @see app/Http/Controllers/SchoolReportController.php:1011
 * @route '/dashboard/school-academics/access-requests/{accessRequest}/decision'
 */
decideAccessRequest.url = (args: { accessRequest: number | { id: number } } | [accessRequest: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { accessRequest: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { accessRequest: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    accessRequest: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        accessRequest: typeof args.accessRequest === 'object'
                ? args.accessRequest.id
                : args.accessRequest,
                }

    return decideAccessRequest.definition.url
            .replace('{accessRequest}', parsedArgs.accessRequest.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolReportController::decideAccessRequest
 * @see app/Http/Controllers/SchoolReportController.php:1011
 * @route '/dashboard/school-academics/access-requests/{accessRequest}/decision'
 */
decideAccessRequest.post = (args: { accessRequest: number | { id: number } } | [accessRequest: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: decideAccessRequest.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SchoolReportController::decideAccessRequest
 * @see app/Http/Controllers/SchoolReportController.php:1011
 * @route '/dashboard/school-academics/access-requests/{accessRequest}/decision'
 */
    const decideAccessRequestForm = (args: { accessRequest: number | { id: number } } | [accessRequest: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: decideAccessRequest.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolReportController::decideAccessRequest
 * @see app/Http/Controllers/SchoolReportController.php:1011
 * @route '/dashboard/school-academics/access-requests/{accessRequest}/decision'
 */
        decideAccessRequestForm.post = (args: { accessRequest: number | { id: number } } | [accessRequest: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: decideAccessRequest.url(args, options),
            method: 'post',
        })
    
    decideAccessRequest.form = decideAccessRequestForm
const SchoolReportController = { saveGradingScale, saveSchoolGradingScale, saveCommentRules, saveComment, index, saveTemplate, saveMarksheet, reviewMarksheet, storeMarkSubmission, storePhysicalExam, updatePhysicalExam, deletePhysicalExam, submitMark, reviewMark, compileReport, publishReadyReports, store, submit, approveAndPublish, approve, reviewReport, reviseReport, publish, decideAccessRequest }

export default SchoolReportController