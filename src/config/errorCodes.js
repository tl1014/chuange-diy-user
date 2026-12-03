export const ERROR_CODE_I18N_MAP = {
    101: 'errors.code_101',
    102: 'errors.code_102',
    103: 'errors.code_103',
    105: 'errors.code_105',
    106: 'errors.code_106',
    310: 'errors.code_310',
    403: 'errors.code_403',
    404: 'errors.code_404',
    500: 'errors.code_500',
    1001: 'errors.code_1001',
    1002: 'errors.code_1002',
    1003: 'errors.code_1003',
    1006: 'errors.code_1006',
    1007: 'errors.code_1007',
    1008: 'errors.code_1008',
    1009: 'errors.code_1009',
    1010: 'errors.code_1010',
    1047: 'errors.code_1047'
}

export function getErrorCodeI18nKey(code) {
    if (code == null) return null
    return ERROR_CODE_I18N_MAP[Number(code)] || null
}
