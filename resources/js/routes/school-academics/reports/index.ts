import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
import comments from './comments'
import template from './template'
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
* @see \App\Http\Controllers\SchoolReportController::compile
 * @see app/Http/Controllers/SchoolReportController.php:861
 * @route '/dashboard/school-academics/reports/compile'
 */
export const compile = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: compile.url(options),
    method: 'post',
})

compile.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/reports/compile',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SchoolReportController::compile
 * @see app/Http/Controllers/SchoolReportController.php:861
 * @route '/dashboard/school-academics/reports/compile'
 */
compile.url = (options?: RouteQueryOptions) => {
    return compile.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolReportController::compile
 * @see app/Http/Controllers/SchoolReportController.php:861
 * @route '/dashboard/school-academics/reports/compile'
 */
compile.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: compile.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SchoolReportController::compile
 * @see app/Http/Controllers/SchoolReportController.php:861
 * @route '/dashboard/school-academics/reports/compile'
 */
    const compileForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: compile.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolReportController::compile
 * @see app/Http/Controllers/SchoolReportController.php:861
 * @route '/dashboard/school-academics/reports/compile'
 */
        compileForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: compile.url(options),
            method: 'post',
        })
    
    compile.form = compileForm
/**
* @see \App\Http\Controllers\SchoolReportController::publishReady
 * @see app/Http/Controllers/SchoolReportController.php:902
 * @route '/dashboard/school-academics/reports/publish-ready'
 */
export const publishReady = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: publishReady.url(options),
    method: 'post',
})

publishReady.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/reports/publish-ready',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SchoolReportController::publishReady
 * @see app/Http/Controllers/SchoolReportController.php:902
 * @route '/dashboard/school-academics/reports/publish-ready'
 */
publishReady.url = (options?: RouteQueryOptions) => {
    return publishReady.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolReportController::publishReady
 * @see app/Http/Controllers/SchoolReportController.php:902
 * @route '/dashboard/school-academics/reports/publish-ready'
 */
publishReady.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: publishReady.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SchoolReportController::publishReady
 * @see app/Http/Controllers/SchoolReportController.php:902
 * @route '/dashboard/school-academics/reports/publish-ready'
 */
    const publishReadyForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: publishReady.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolReportController::publishReady
 * @see app/Http/Controllers/SchoolReportController.php:902
 * @route '/dashboard/school-academics/reports/publish-ready'
 */
        publishReadyForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: publishReady.url(options),
            method: 'post',
        })
    
    publishReady.form = publishReadyForm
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
* @see \App\Http\Controllers\SchoolReportController::review
 * @see app/Http/Controllers/SchoolReportController.php:963
 * @route '/dashboard/school-academics/reports/{report}/review'
 */
export const review = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: review.url(args, options),
    method: 'post',
})

review.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/reports/{report}/review',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SchoolReportController::review
 * @see app/Http/Controllers/SchoolReportController.php:963
 * @route '/dashboard/school-academics/reports/{report}/review'
 */
review.url = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return review.definition.url
            .replace('{report}', parsedArgs.report.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolReportController::review
 * @see app/Http/Controllers/SchoolReportController.php:963
 * @route '/dashboard/school-academics/reports/{report}/review'
 */
review.post = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: review.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SchoolReportController::review
 * @see app/Http/Controllers/SchoolReportController.php:963
 * @route '/dashboard/school-academics/reports/{report}/review'
 */
    const reviewForm = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: review.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolReportController::review
 * @see app/Http/Controllers/SchoolReportController.php:963
 * @route '/dashboard/school-academics/reports/{report}/review'
 */
        reviewForm.post = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: review.url(args, options),
            method: 'post',
        })
    
    review.form = reviewForm
/**
* @see \App\Http\Controllers\SchoolReportController::revise
 * @see app/Http/Controllers/SchoolReportController.php:970
 * @route '/dashboard/school-academics/reports/{report}/revision'
 */
export const revise = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: revise.url(args, options),
    method: 'post',
})

revise.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/reports/{report}/revision',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SchoolReportController::revise
 * @see app/Http/Controllers/SchoolReportController.php:970
 * @route '/dashboard/school-academics/reports/{report}/revision'
 */
revise.url = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return revise.definition.url
            .replace('{report}', parsedArgs.report.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolReportController::revise
 * @see app/Http/Controllers/SchoolReportController.php:970
 * @route '/dashboard/school-academics/reports/{report}/revision'
 */
revise.post = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: revise.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SchoolReportController::revise
 * @see app/Http/Controllers/SchoolReportController.php:970
 * @route '/dashboard/school-academics/reports/{report}/revision'
 */
    const reviseForm = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: revise.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolReportController::revise
 * @see app/Http/Controllers/SchoolReportController.php:970
 * @route '/dashboard/school-academics/reports/{report}/revision'
 */
        reviseForm.post = (args: { report: number | { id: number } } | [report: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: revise.url(args, options),
            method: 'post',
        })
    
    revise.form = reviseForm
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
const reports = {
    comments: Object.assign(comments, comments),
index: Object.assign(index, index),
template: Object.assign(template, template),
compile: Object.assign(compile, compile),
publishReady: Object.assign(publishReady, publishReady),
store: Object.assign(store, store),
submit: Object.assign(submit, submit),
approveAndPublish: Object.assign(approveAndPublish, approveAndPublish),
approve: Object.assign(approve, approve),
review: Object.assign(review, review),
revise: Object.assign(revise, revise),
publish: Object.assign(publish, publish),
}

export default reports