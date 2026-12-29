import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\SchoolFinanceController::index
 * @see app/Http/Controllers/SchoolFinanceController.php:35
 * @route '/dashboard/school-academics'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/dashboard/school-academics',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\SchoolFinanceController::index
 * @see app/Http/Controllers/SchoolFinanceController.php:35
 * @route '/dashboard/school-academics'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolFinanceController::index
 * @see app/Http/Controllers/SchoolFinanceController.php:35
 * @route '/dashboard/school-academics'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\SchoolFinanceController::index
 * @see app/Http/Controllers/SchoolFinanceController.php:35
 * @route '/dashboard/school-academics'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\SchoolFinanceController::index
 * @see app/Http/Controllers/SchoolFinanceController.php:35
 * @route '/dashboard/school-academics'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\SchoolFinanceController::index
 * @see app/Http/Controllers/SchoolFinanceController.php:35
 * @route '/dashboard/school-academics'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\SchoolFinanceController::index
 * @see app/Http/Controllers/SchoolFinanceController.php:35
 * @route '/dashboard/school-academics'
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
* @see \App\Http\Controllers\SchoolFinanceController::storePeriod
 * @see app/Http/Controllers/SchoolFinanceController.php:138
 * @route '/dashboard/school-academics/periods'
 */
export const storePeriod = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storePeriod.url(options),
    method: 'post',
})

storePeriod.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/periods',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SchoolFinanceController::storePeriod
 * @see app/Http/Controllers/SchoolFinanceController.php:138
 * @route '/dashboard/school-academics/periods'
 */
storePeriod.url = (options?: RouteQueryOptions) => {
    return storePeriod.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolFinanceController::storePeriod
 * @see app/Http/Controllers/SchoolFinanceController.php:138
 * @route '/dashboard/school-academics/periods'
 */
storePeriod.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storePeriod.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SchoolFinanceController::storePeriod
 * @see app/Http/Controllers/SchoolFinanceController.php:138
 * @route '/dashboard/school-academics/periods'
 */
    const storePeriodForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: storePeriod.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolFinanceController::storePeriod
 * @see app/Http/Controllers/SchoolFinanceController.php:138
 * @route '/dashboard/school-academics/periods'
 */
        storePeriodForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: storePeriod.url(options),
            method: 'post',
        })
    
    storePeriod.form = storePeriodForm
/**
* @see \App\Http\Controllers\SchoolFinanceController::updatePeriod
 * @see app/Http/Controllers/SchoolFinanceController.php:236
 * @route '/dashboard/school-academics/periods/{period}'
 */
export const updatePeriod = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: updatePeriod.url(args, options),
    method: 'put',
})

updatePeriod.definition = {
    methods: ["put"],
    url: '/dashboard/school-academics/periods/{period}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\SchoolFinanceController::updatePeriod
 * @see app/Http/Controllers/SchoolFinanceController.php:236
 * @route '/dashboard/school-academics/periods/{period}'
 */
updatePeriod.url = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return updatePeriod.definition.url
            .replace('{period}', parsedArgs.period.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolFinanceController::updatePeriod
 * @see app/Http/Controllers/SchoolFinanceController.php:236
 * @route '/dashboard/school-academics/periods/{period}'
 */
updatePeriod.put = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: updatePeriod.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\SchoolFinanceController::updatePeriod
 * @see app/Http/Controllers/SchoolFinanceController.php:236
 * @route '/dashboard/school-academics/periods/{period}'
 */
    const updatePeriodForm = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: updatePeriod.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolFinanceController::updatePeriod
 * @see app/Http/Controllers/SchoolFinanceController.php:236
 * @route '/dashboard/school-academics/periods/{period}'
 */
        updatePeriodForm.put = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: updatePeriod.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PUT',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    updatePeriod.form = updatePeriodForm
/**
* @see \App\Http\Controllers\SchoolFinanceController::marksWindow
 * @see app/Http/Controllers/SchoolFinanceController.php:213
 * @route '/dashboard/school-academics/periods/{period}/marks-window'
 */
export const marksWindow = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: marksWindow.url(args, options),
    method: 'put',
})

marksWindow.definition = {
    methods: ["put"],
    url: '/dashboard/school-academics/periods/{period}/marks-window',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\SchoolFinanceController::marksWindow
 * @see app/Http/Controllers/SchoolFinanceController.php:213
 * @route '/dashboard/school-academics/periods/{period}/marks-window'
 */
marksWindow.url = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return marksWindow.definition.url
            .replace('{period}', parsedArgs.period.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolFinanceController::marksWindow
 * @see app/Http/Controllers/SchoolFinanceController.php:213
 * @route '/dashboard/school-academics/periods/{period}/marks-window'
 */
marksWindow.put = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: marksWindow.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\SchoolFinanceController::marksWindow
 * @see app/Http/Controllers/SchoolFinanceController.php:213
 * @route '/dashboard/school-academics/periods/{period}/marks-window'
 */
    const marksWindowForm = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: marksWindow.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolFinanceController::marksWindow
 * @see app/Http/Controllers/SchoolFinanceController.php:213
 * @route '/dashboard/school-academics/periods/{period}/marks-window'
 */
        marksWindowForm.put = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: marksWindow.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PUT',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    marksWindow.form = marksWindowForm
/**
* @see \App\Http\Controllers\SchoolFinanceController::deletePeriod
 * @see app/Http/Controllers/SchoolFinanceController.php:270
 * @route '/dashboard/school-academics/periods/{period}'
 */
export const deletePeriod = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: deletePeriod.url(args, options),
    method: 'delete',
})

deletePeriod.definition = {
    methods: ["delete"],
    url: '/dashboard/school-academics/periods/{period}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\SchoolFinanceController::deletePeriod
 * @see app/Http/Controllers/SchoolFinanceController.php:270
 * @route '/dashboard/school-academics/periods/{period}'
 */
deletePeriod.url = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return deletePeriod.definition.url
            .replace('{period}', parsedArgs.period.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolFinanceController::deletePeriod
 * @see app/Http/Controllers/SchoolFinanceController.php:270
 * @route '/dashboard/school-academics/periods/{period}'
 */
deletePeriod.delete = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: deletePeriod.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\SchoolFinanceController::deletePeriod
 * @see app/Http/Controllers/SchoolFinanceController.php:270
 * @route '/dashboard/school-academics/periods/{period}'
 */
    const deletePeriodForm = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: deletePeriod.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolFinanceController::deletePeriod
 * @see app/Http/Controllers/SchoolFinanceController.php:270
 * @route '/dashboard/school-academics/periods/{period}'
 */
        deletePeriodForm.delete = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: deletePeriod.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    deletePeriod.form = deletePeriodForm
/**
* @see \App\Http\Controllers\SchoolFinanceController::updateAccessPolicy
 * @see app/Http/Controllers/SchoolFinanceController.php:313
 * @route '/dashboard/school-academics/periods/{period}/access-policy'
 */
export const updateAccessPolicy = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: updateAccessPolicy.url(args, options),
    method: 'put',
})

updateAccessPolicy.definition = {
    methods: ["put"],
    url: '/dashboard/school-academics/periods/{period}/access-policy',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\SchoolFinanceController::updateAccessPolicy
 * @see app/Http/Controllers/SchoolFinanceController.php:313
 * @route '/dashboard/school-academics/periods/{period}/access-policy'
 */
updateAccessPolicy.url = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return updateAccessPolicy.definition.url
            .replace('{period}', parsedArgs.period.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolFinanceController::updateAccessPolicy
 * @see app/Http/Controllers/SchoolFinanceController.php:313
 * @route '/dashboard/school-academics/periods/{period}/access-policy'
 */
updateAccessPolicy.put = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: updateAccessPolicy.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\SchoolFinanceController::updateAccessPolicy
 * @see app/Http/Controllers/SchoolFinanceController.php:313
 * @route '/dashboard/school-academics/periods/{period}/access-policy'
 */
    const updateAccessPolicyForm = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: updateAccessPolicy.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolFinanceController::updateAccessPolicy
 * @see app/Http/Controllers/SchoolFinanceController.php:313
 * @route '/dashboard/school-academics/periods/{period}/access-policy'
 */
        updateAccessPolicyForm.put = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: updateAccessPolicy.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PUT',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    updateAccessPolicy.form = updateAccessPolicyForm
/**
* @see \App\Http\Controllers\SchoolFinanceController::updateIndividualPolicy
 * @see app/Http/Controllers/SchoolFinanceController.php:353
 * @route '/dashboard/school-academics/periods/{period}/individual-policy'
 */
export const updateIndividualPolicy = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: updateIndividualPolicy.url(args, options),
    method: 'put',
})

updateIndividualPolicy.definition = {
    methods: ["put"],
    url: '/dashboard/school-academics/periods/{period}/individual-policy',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\SchoolFinanceController::updateIndividualPolicy
 * @see app/Http/Controllers/SchoolFinanceController.php:353
 * @route '/dashboard/school-academics/periods/{period}/individual-policy'
 */
updateIndividualPolicy.url = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return updateIndividualPolicy.definition.url
            .replace('{period}', parsedArgs.period.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolFinanceController::updateIndividualPolicy
 * @see app/Http/Controllers/SchoolFinanceController.php:353
 * @route '/dashboard/school-academics/periods/{period}/individual-policy'
 */
updateIndividualPolicy.put = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: updateIndividualPolicy.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\SchoolFinanceController::updateIndividualPolicy
 * @see app/Http/Controllers/SchoolFinanceController.php:353
 * @route '/dashboard/school-academics/periods/{period}/individual-policy'
 */
    const updateIndividualPolicyForm = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: updateIndividualPolicy.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolFinanceController::updateIndividualPolicy
 * @see app/Http/Controllers/SchoolFinanceController.php:353
 * @route '/dashboard/school-academics/periods/{period}/individual-policy'
 */
        updateIndividualPolicyForm.put = (args: { period: number | { id: number } } | [period: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: updateIndividualPolicy.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PUT',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    updateIndividualPolicy.form = updateIndividualPolicyForm
/**
* @see \App\Http\Controllers\SchoolFinanceController::grantTemporaryAccess
 * @see app/Http/Controllers/SchoolFinanceController.php:390
 * @route '/dashboard/school-academics/access-grants'
 */
export const grantTemporaryAccess = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: grantTemporaryAccess.url(options),
    method: 'post',
})

grantTemporaryAccess.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/access-grants',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SchoolFinanceController::grantTemporaryAccess
 * @see app/Http/Controllers/SchoolFinanceController.php:390
 * @route '/dashboard/school-academics/access-grants'
 */
grantTemporaryAccess.url = (options?: RouteQueryOptions) => {
    return grantTemporaryAccess.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolFinanceController::grantTemporaryAccess
 * @see app/Http/Controllers/SchoolFinanceController.php:390
 * @route '/dashboard/school-academics/access-grants'
 */
grantTemporaryAccess.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: grantTemporaryAccess.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SchoolFinanceController::grantTemporaryAccess
 * @see app/Http/Controllers/SchoolFinanceController.php:390
 * @route '/dashboard/school-academics/access-grants'
 */
    const grantTemporaryAccessForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: grantTemporaryAccess.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolFinanceController::grantTemporaryAccess
 * @see app/Http/Controllers/SchoolFinanceController.php:390
 * @route '/dashboard/school-academics/access-grants'
 */
        grantTemporaryAccessForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: grantTemporaryAccess.url(options),
            method: 'post',
        })
    
    grantTemporaryAccess.form = grantTemporaryAccessForm
/**
* @see \App\Http\Controllers\SchoolFinanceController::storeCharge
 * @see app/Http/Controllers/SchoolFinanceController.php:447
 * @route '/dashboard/school-academics/charges'
 */
export const storeCharge = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeCharge.url(options),
    method: 'post',
})

storeCharge.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/charges',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SchoolFinanceController::storeCharge
 * @see app/Http/Controllers/SchoolFinanceController.php:447
 * @route '/dashboard/school-academics/charges'
 */
storeCharge.url = (options?: RouteQueryOptions) => {
    return storeCharge.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolFinanceController::storeCharge
 * @see app/Http/Controllers/SchoolFinanceController.php:447
 * @route '/dashboard/school-academics/charges'
 */
storeCharge.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeCharge.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SchoolFinanceController::storeCharge
 * @see app/Http/Controllers/SchoolFinanceController.php:447
 * @route '/dashboard/school-academics/charges'
 */
    const storeChargeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: storeCharge.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolFinanceController::storeCharge
 * @see app/Http/Controllers/SchoolFinanceController.php:447
 * @route '/dashboard/school-academics/charges'
 */
        storeChargeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: storeCharge.url(options),
            method: 'post',
        })
    
    storeCharge.form = storeChargeForm
/**
* @see \App\Http\Controllers\SchoolFinanceController::storeClassTuition
 * @see app/Http/Controllers/SchoolFinanceController.php:424
 * @route '/dashboard/school-academics/class-tuition'
 */
export const storeClassTuition = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeClassTuition.url(options),
    method: 'post',
})

storeClassTuition.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/class-tuition',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SchoolFinanceController::storeClassTuition
 * @see app/Http/Controllers/SchoolFinanceController.php:424
 * @route '/dashboard/school-academics/class-tuition'
 */
storeClassTuition.url = (options?: RouteQueryOptions) => {
    return storeClassTuition.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolFinanceController::storeClassTuition
 * @see app/Http/Controllers/SchoolFinanceController.php:424
 * @route '/dashboard/school-academics/class-tuition'
 */
storeClassTuition.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeClassTuition.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SchoolFinanceController::storeClassTuition
 * @see app/Http/Controllers/SchoolFinanceController.php:424
 * @route '/dashboard/school-academics/class-tuition'
 */
    const storeClassTuitionForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: storeClassTuition.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolFinanceController::storeClassTuition
 * @see app/Http/Controllers/SchoolFinanceController.php:424
 * @route '/dashboard/school-academics/class-tuition'
 */
        storeClassTuitionForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: storeClassTuition.url(options),
            method: 'post',
        })
    
    storeClassTuition.form = storeClassTuitionForm
/**
* @see \App\Http\Controllers\SchoolFinanceController::storePayment
 * @see app/Http/Controllers/SchoolFinanceController.php:498
 * @route '/dashboard/school-academics/payments'
 */
export const storePayment = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storePayment.url(options),
    method: 'post',
})

storePayment.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/payments',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SchoolFinanceController::storePayment
 * @see app/Http/Controllers/SchoolFinanceController.php:498
 * @route '/dashboard/school-academics/payments'
 */
storePayment.url = (options?: RouteQueryOptions) => {
    return storePayment.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolFinanceController::storePayment
 * @see app/Http/Controllers/SchoolFinanceController.php:498
 * @route '/dashboard/school-academics/payments'
 */
storePayment.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storePayment.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SchoolFinanceController::storePayment
 * @see app/Http/Controllers/SchoolFinanceController.php:498
 * @route '/dashboard/school-academics/payments'
 */
    const storePaymentForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: storePayment.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolFinanceController::storePayment
 * @see app/Http/Controllers/SchoolFinanceController.php:498
 * @route '/dashboard/school-academics/payments'
 */
        storePaymentForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: storePayment.url(options),
            method: 'post',
        })
    
    storePayment.form = storePaymentForm
/**
* @see \App\Http\Controllers\SchoolFinanceController::paymentSummary
 * @see app/Http/Controllers/SchoolFinanceController.php:482
 * @route '/dashboard/school-academics/payments/summary'
 */
export const paymentSummary = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: paymentSummary.url(options),
    method: 'get',
})

paymentSummary.definition = {
    methods: ["get","head"],
    url: '/dashboard/school-academics/payments/summary',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\SchoolFinanceController::paymentSummary
 * @see app/Http/Controllers/SchoolFinanceController.php:482
 * @route '/dashboard/school-academics/payments/summary'
 */
paymentSummary.url = (options?: RouteQueryOptions) => {
    return paymentSummary.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolFinanceController::paymentSummary
 * @see app/Http/Controllers/SchoolFinanceController.php:482
 * @route '/dashboard/school-academics/payments/summary'
 */
paymentSummary.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: paymentSummary.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\SchoolFinanceController::paymentSummary
 * @see app/Http/Controllers/SchoolFinanceController.php:482
 * @route '/dashboard/school-academics/payments/summary'
 */
paymentSummary.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: paymentSummary.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\SchoolFinanceController::paymentSummary
 * @see app/Http/Controllers/SchoolFinanceController.php:482
 * @route '/dashboard/school-academics/payments/summary'
 */
    const paymentSummaryForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: paymentSummary.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\SchoolFinanceController::paymentSummary
 * @see app/Http/Controllers/SchoolFinanceController.php:482
 * @route '/dashboard/school-academics/payments/summary'
 */
        paymentSummaryForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: paymentSummary.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\SchoolFinanceController::paymentSummary
 * @see app/Http/Controllers/SchoolFinanceController.php:482
 * @route '/dashboard/school-academics/payments/summary'
 */
        paymentSummaryForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: paymentSummary.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    paymentSummary.form = paymentSummaryForm
/**
* @see \App\Http\Controllers\SchoolFinanceController::confirmPayment
 * @see app/Http/Controllers/SchoolFinanceController.php:541
 * @route '/dashboard/school-academics/payments/{payment}/confirm'
 */
export const confirmPayment = (args: { payment: number | { id: number } } | [payment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: confirmPayment.url(args, options),
    method: 'post',
})

confirmPayment.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/payments/{payment}/confirm',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SchoolFinanceController::confirmPayment
 * @see app/Http/Controllers/SchoolFinanceController.php:541
 * @route '/dashboard/school-academics/payments/{payment}/confirm'
 */
confirmPayment.url = (args: { payment: number | { id: number } } | [payment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { payment: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { payment: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    payment: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        payment: typeof args.payment === 'object'
                ? args.payment.id
                : args.payment,
                }

    return confirmPayment.definition.url
            .replace('{payment}', parsedArgs.payment.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolFinanceController::confirmPayment
 * @see app/Http/Controllers/SchoolFinanceController.php:541
 * @route '/dashboard/school-academics/payments/{payment}/confirm'
 */
confirmPayment.post = (args: { payment: number | { id: number } } | [payment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: confirmPayment.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SchoolFinanceController::confirmPayment
 * @see app/Http/Controllers/SchoolFinanceController.php:541
 * @route '/dashboard/school-academics/payments/{payment}/confirm'
 */
    const confirmPaymentForm = (args: { payment: number | { id: number } } | [payment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: confirmPayment.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolFinanceController::confirmPayment
 * @see app/Http/Controllers/SchoolFinanceController.php:541
 * @route '/dashboard/school-academics/payments/{payment}/confirm'
 */
        confirmPaymentForm.post = (args: { payment: number | { id: number } } | [payment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: confirmPayment.url(args, options),
            method: 'post',
        })
    
    confirmPayment.form = confirmPaymentForm
/**
* @see \App\Http\Controllers\SchoolFinanceController::reversePayment
 * @see app/Http/Controllers/SchoolFinanceController.php:548
 * @route '/dashboard/school-academics/payments/{payment}/reverse'
 */
export const reversePayment = (args: { payment: number | { id: number } } | [payment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: reversePayment.url(args, options),
    method: 'post',
})

reversePayment.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/payments/{payment}/reverse',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SchoolFinanceController::reversePayment
 * @see app/Http/Controllers/SchoolFinanceController.php:548
 * @route '/dashboard/school-academics/payments/{payment}/reverse'
 */
reversePayment.url = (args: { payment: number | { id: number } } | [payment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { payment: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { payment: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    payment: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        payment: typeof args.payment === 'object'
                ? args.payment.id
                : args.payment,
                }

    return reversePayment.definition.url
            .replace('{payment}', parsedArgs.payment.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolFinanceController::reversePayment
 * @see app/Http/Controllers/SchoolFinanceController.php:548
 * @route '/dashboard/school-academics/payments/{payment}/reverse'
 */
reversePayment.post = (args: { payment: number | { id: number } } | [payment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: reversePayment.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SchoolFinanceController::reversePayment
 * @see app/Http/Controllers/SchoolFinanceController.php:548
 * @route '/dashboard/school-academics/payments/{payment}/reverse'
 */
    const reversePaymentForm = (args: { payment: number | { id: number } } | [payment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: reversePayment.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolFinanceController::reversePayment
 * @see app/Http/Controllers/SchoolFinanceController.php:548
 * @route '/dashboard/school-academics/payments/{payment}/reverse'
 */
        reversePaymentForm.post = (args: { payment: number | { id: number } } | [payment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: reversePayment.url(args, options),
            method: 'post',
        })
    
    reversePayment.form = reversePaymentForm
const SchoolFinanceController = { index, storePeriod, updatePeriod, marksWindow, deletePeriod, updateAccessPolicy, updateIndividualPolicy, grantTemporaryAccess, storeCharge, storeClassTuition, storePayment, paymentSummary, confirmPayment, reversePayment }

export default SchoolFinanceController