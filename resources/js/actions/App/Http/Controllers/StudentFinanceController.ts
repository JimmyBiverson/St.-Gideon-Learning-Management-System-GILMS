import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\StudentFinanceController::requestPayment
 * @see app/Http/Controllers/StudentFinanceController.php:14
 * @route '/student/fees/payments'
 */
export const requestPayment = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: requestPayment.url(options),
    method: 'post',
})

requestPayment.definition = {
    methods: ["post"],
    url: '/student/fees/payments',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StudentFinanceController::requestPayment
 * @see app/Http/Controllers/StudentFinanceController.php:14
 * @route '/student/fees/payments'
 */
requestPayment.url = (options?: RouteQueryOptions) => {
    return requestPayment.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudentFinanceController::requestPayment
 * @see app/Http/Controllers/StudentFinanceController.php:14
 * @route '/student/fees/payments'
 */
requestPayment.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: requestPayment.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\StudentFinanceController::requestPayment
 * @see app/Http/Controllers/StudentFinanceController.php:14
 * @route '/student/fees/payments'
 */
    const requestPaymentForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: requestPayment.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\StudentFinanceController::requestPayment
 * @see app/Http/Controllers/StudentFinanceController.php:14
 * @route '/student/fees/payments'
 */
        requestPaymentForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: requestPayment.url(options),
            method: 'post',
        })
    
    requestPayment.form = requestPaymentForm
const StudentFinanceController = { requestPayment }

export default StudentFinanceController