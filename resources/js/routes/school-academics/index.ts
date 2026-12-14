import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../wayfinder'
import periods from './periods'
import weightedMarks from './weighted-marks'
import gradingScale from './grading-scale'
import reports from './reports'
import accessGrants from './access-grants'
import charges from './charges'
import classTuition from './class-tuition'
import payments from './payments'
import marksheets from './marksheets'
import markSubmissions from './mark-submissions'
import physicalExams from './physical-exams'
import reportDocuments from './report-documents'
import accessRequests from './access-requests'
import rosters from './rosters'
/**
* @see \App\Http\Controllers\InstitutionWorkspaceController::workspace
 * @see app/Http/Controllers/InstitutionWorkspaceController.php:13
 * @route '/dashboard/school-academics/workspace'
 */
export const workspace = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: workspace.url(options),
    method: 'get',
})

workspace.definition = {
    methods: ["get","head"],
    url: '/dashboard/school-academics/workspace',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\InstitutionWorkspaceController::workspace
 * @see app/Http/Controllers/InstitutionWorkspaceController.php:13
 * @route '/dashboard/school-academics/workspace'
 */
workspace.url = (options?: RouteQueryOptions) => {
    return workspace.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstitutionWorkspaceController::workspace
 * @see app/Http/Controllers/InstitutionWorkspaceController.php:13
 * @route '/dashboard/school-academics/workspace'
 */
workspace.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: workspace.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\InstitutionWorkspaceController::workspace
 * @see app/Http/Controllers/InstitutionWorkspaceController.php:13
 * @route '/dashboard/school-academics/workspace'
 */
workspace.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: workspace.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\InstitutionWorkspaceController::workspace
 * @see app/Http/Controllers/InstitutionWorkspaceController.php:13
 * @route '/dashboard/school-academics/workspace'
 */
    const workspaceForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: workspace.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\InstitutionWorkspaceController::workspace
 * @see app/Http/Controllers/InstitutionWorkspaceController.php:13
 * @route '/dashboard/school-academics/workspace'
 */
        workspaceForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: workspace.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\InstitutionWorkspaceController::workspace
 * @see app/Http/Controllers/InstitutionWorkspaceController.php:13
 * @route '/dashboard/school-academics/workspace'
 */
        workspaceForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: workspace.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    workspace.form = workspaceForm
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
const schoolAcademics = {
    workspace: Object.assign(workspace, workspace),
index: Object.assign(index, index),
periods: Object.assign(periods, periods),
weightedMarks: Object.assign(weightedMarks, weightedMarks),
gradingScale: Object.assign(gradingScale, gradingScale),
reports: Object.assign(reports, reports),
accessGrants: Object.assign(accessGrants, accessGrants),
charges: Object.assign(charges, charges),
classTuition: Object.assign(classTuition, classTuition),
payments: Object.assign(payments, payments),
marksheets: Object.assign(marksheets, marksheets),
markSubmissions: Object.assign(markSubmissions, markSubmissions),
physicalExams: Object.assign(physicalExams, physicalExams),
reportDocuments: Object.assign(reportDocuments, reportDocuments),
accessRequests: Object.assign(accessRequests, accessRequests),
rosters: Object.assign(rosters, rosters),
}

export default schoolAcademics