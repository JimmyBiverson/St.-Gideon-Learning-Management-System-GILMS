import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\SchoolReportController::save
 * @see app/Http/Controllers/SchoolReportController.php:478
 * @route '/dashboard/school-academics/report-template'
 */
export const save = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: save.url(options),
    method: 'post',
})

save.definition = {
    methods: ["post"],
    url: '/dashboard/school-academics/report-template',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SchoolReportController::save
 * @see app/Http/Controllers/SchoolReportController.php:478
 * @route '/dashboard/school-academics/report-template'
 */
save.url = (options?: RouteQueryOptions) => {
    return save.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SchoolReportController::save
 * @see app/Http/Controllers/SchoolReportController.php:478
 * @route '/dashboard/school-academics/report-template'
 */
save.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: save.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SchoolReportController::save
 * @see app/Http/Controllers/SchoolReportController.php:478
 * @route '/dashboard/school-academics/report-template'
 */
    const saveForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: save.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SchoolReportController::save
 * @see app/Http/Controllers/SchoolReportController.php:478
 * @route '/dashboard/school-academics/report-template'
 */
        saveForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: save.url(options),
            method: 'post',
        })
    
    save.form = saveForm
/**
* @see \App\Http\Controllers\AcademicReportDocumentController::preview
 * @see app/Http/Controllers/AcademicReportDocumentController.php:61
 * @route '/dashboard/school-academics/report-template/preview'
 */
export const preview = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: preview.url(options),
    method: 'get',
})

preview.definition = {
    methods: ["get","post","head"],
    url: '/dashboard/school-academics/report-template/preview',
} satisfies RouteDefinition<["get","post","head"]>

/**
* @see \App\Http\Controllers\AcademicReportDocumentController::preview
 * @see app/Http/Controllers/AcademicReportDocumentController.php:61
 * @route '/dashboard/school-academics/report-template/preview'
 */
preview.url = (options?: RouteQueryOptions) => {
    return preview.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AcademicReportDocumentController::preview
 * @see app/Http/Controllers/AcademicReportDocumentController.php:61
 * @route '/dashboard/school-academics/report-template/preview'
 */
preview.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: preview.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\AcademicReportDocumentController::preview
 * @see app/Http/Controllers/AcademicReportDocumentController.php:61
 * @route '/dashboard/school-academics/report-template/preview'
 */
preview.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: preview.url(options),
    method: 'post',
})
/**
* @see \App\Http\Controllers\AcademicReportDocumentController::preview
 * @see app/Http/Controllers/AcademicReportDocumentController.php:61
 * @route '/dashboard/school-academics/report-template/preview'
 */
preview.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: preview.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\AcademicReportDocumentController::preview
 * @see app/Http/Controllers/AcademicReportDocumentController.php:61
 * @route '/dashboard/school-academics/report-template/preview'
 */
    const previewForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: preview.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\AcademicReportDocumentController::preview
 * @see app/Http/Controllers/AcademicReportDocumentController.php:61
 * @route '/dashboard/school-academics/report-template/preview'
 */
        previewForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: preview.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\AcademicReportDocumentController::preview
 * @see app/Http/Controllers/AcademicReportDocumentController.php:61
 * @route '/dashboard/school-academics/report-template/preview'
 */
        previewForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: preview.url(options),
            method: 'post',
        })
            /**
* @see \App\Http\Controllers\AcademicReportDocumentController::preview
 * @see app/Http/Controllers/AcademicReportDocumentController.php:61
 * @route '/dashboard/school-academics/report-template/preview'
 */
        previewForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: preview.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    preview.form = previewForm
const template = {
    save: Object.assign(save, save),
preview: Object.assign(preview, preview),
}

export default template