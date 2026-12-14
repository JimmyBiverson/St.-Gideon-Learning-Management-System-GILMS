import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\SchoolFinanceController::store
 * @see app/Http/Controllers/SchoolFinanceController.php:469
 * @route '/dashboard/school-academics/payments'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/payments',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SchoolFinanceController::store
 * @see app/Http/Controllers/SchoolFinanceController.php:469
 * @route '/dashboard/school-academics/payments'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolFinanceController::store
 * @see app/Http/Controllers/SchoolFinanceController.php:469
 * @route '/dashboard/school-academics/payments'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SchoolFinanceController::store
 * @see app/Http/Controllers/SchoolFinanceController.php:469
 * @route '/dashboard/school-academics/payments'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolFinanceController::store
 * @see app/Http/Controllers/SchoolFinanceController.php:469
 * @route '/dashboard/school-academics/payments'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\SchoolFinanceController::summary
 * @see app/Http/Controllers/SchoolFinanceController.php:453
 * @route '/dashboard/school-academics/payments/summary'
 */
export const summary = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: summary.url(options),
    method: 'get',
})

summary.definition = {
    methods: ["get","head"],
    url: '/dashboard/school-academics/payments/summary',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\SchoolFinanceController::summary
 * @see app/Http/Controllers/SchoolFinanceController.php:453
 * @route '/dashboard/school-academics/payments/summary'
 */
summary.url = (options?: RouteQueryOptions) => {
    return summary.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolFinanceController::summary
 * @see app/Http/Controllers/SchoolFinanceController.php:453
 * @route '/dashboard/school-academics/payments/summary'
 */
summary.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: summary.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\SchoolFinanceController::summary
 * @see app/Http/Controllers/SchoolFinanceController.php:453
 * @route '/dashboard/school-academics/payments/summary'
 */
summary.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: summary.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\SchoolFinanceController::summary
 * @see app/Http/Controllers/SchoolFinanceController.php:453
 * @route '/dashboard/school-academics/payments/summary'
 */
    const summaryForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: summary.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\SchoolFinanceController::summary
 * @see app/Http/Controllers/SchoolFinanceController.php:453
 * @route '/dashboard/school-academics/payments/summary'
 */
        summaryForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: summary.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\SchoolFinanceController::summary
 * @see app/Http/Controllers/SchoolFinanceController.php:453
 * @route '/dashboard/school-academics/payments/summary'
 */
        summaryForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: summary.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    summary.form = summaryForm
/**
* @see \App\Http\Controllers\SchoolFinanceController::confirm
 * @see app/Http/Controllers/SchoolFinanceController.php:512
 * @route '/dashboard/school-academics/payments/{payment}/confirm'
 */
export const confirm = (args: { payment: number | { id: number } } | [payment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: confirm.url(args, options),
    method: 'post',
})

confirm.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/payments/{payment}/confirm',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SchoolFinanceController::confirm
 * @see app/Http/Controllers/SchoolFinanceController.php:512
 * @route '/dashboard/school-academics/payments/{payment}/confirm'
 */
confirm.url = (args: { payment: number | { id: number } } | [payment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return confirm.definition.url
            .replace('{payment}', parsedArgs.payment.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolFinanceController::confirm
 * @see app/Http/Controllers/SchoolFinanceController.php:512
 * @route '/dashboard/school-academics/payments/{payment}/confirm'
 */
confirm.post = (args: { payment: number | { id: number } } | [payment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: confirm.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SchoolFinanceController::confirm
 * @see app/Http/Controllers/SchoolFinanceController.php:512
 * @route '/dashboard/school-academics/payments/{payment}/confirm'
 */
    const confirmForm = (args: { payment: number | { id: number } } | [payment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: confirm.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolFinanceController::confirm
 * @see app/Http/Controllers/SchoolFinanceController.php:512
 * @route '/dashboard/school-academics/payments/{payment}/confirm'
 */
        confirmForm.post = (args: { payment: number | { id: number } } | [payment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: confirm.url(args, options),
            method: 'post',
        })
    
    confirm.form = confirmForm
/**
* @see \App\Http\Controllers\SchoolFinanceController::reverse
 * @see app/Http/Controllers/SchoolFinanceController.php:519
 * @route '/dashboard/school-academics/payments/{payment}/reverse'
 */
export const reverse = (args: { payment: number | { id: number } } | [payment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: reverse.url(args, options),
    method: 'post',
})

reverse.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/payments/{payment}/reverse',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SchoolFinanceController::reverse
 * @see app/Http/Controllers/SchoolFinanceController.php:519
 * @route '/dashboard/school-academics/payments/{payment}/reverse'
 */
reverse.url = (args: { payment: number | { id: number } } | [payment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return reverse.definition.url
            .replace('{payment}', parsedArgs.payment.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolFinanceController::reverse
 * @see app/Http/Controllers/SchoolFinanceController.php:519
 * @route '/dashboard/school-academics/payments/{payment}/reverse'
 */
reverse.post = (args: { payment: number | { id: number } } | [payment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: reverse.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SchoolFinanceController::reverse
 * @see app/Http/Controllers/SchoolFinanceController.php:519
 * @route '/dashboard/school-academics/payments/{payment}/reverse'
 */
    const reverseForm = (args: { payment: number | { id: number } } | [payment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: reverse.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolFinanceController::reverse
 * @see app/Http/Controllers/SchoolFinanceController.php:519
 * @route '/dashboard/school-academics/payments/{payment}/reverse'
 */
        reverseForm.post = (args: { payment: number | { id: number } } | [payment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: reverse.url(args, options),
            method: 'post',
        })
    
    reverse.form = reverseForm
const payments = {
    store: Object.assign(store, store),
summary: Object.assign(summary, summary),
confirm: Object.assign(confirm, confirm),
reverse: Object.assign(reverse, reverse),
}

export default payments