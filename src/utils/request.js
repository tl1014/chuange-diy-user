import axios from 'axios'
import { API_BASE_URL } from '../config/api'
import { getErrorCodeI18nKey } from '../config/errorCodes'

const TOKEN_STORAGE_KEY = 'token'

export function getToken() {
    try {
        return localStorage.getItem(TOKEN_STORAGE_KEY) || ''
    } catch {
        return ''
    }
}

export function setToken(token) {
    try {
        if (token) {
            localStorage.setItem(TOKEN_STORAGE_KEY, token)
        } else {
            localStorage.removeItem(TOKEN_STORAGE_KEY)
        }
    } catch {
        // 忽略存储限制
    }
}

export function clearToken() {
    setToken('')
}

const request = axios.create({
    baseURL: API_BASE_URL,
    timeout: 15000
})

request.interceptors.request.use(config => {
    const token = getToken()
    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

request.interceptors.response.use(
    response => response,
    error => {
        const hadAuthHeader = Boolean(error?.config?.headers?.Authorization)
        if (error.response?.status === 401 && hadAuthHeader) {
            clearToken()
            window.dispatchEvent(new CustomEvent('auth:unauthorized'))
        }
        return Promise.reject(error)
    }
)

export function getErrorMessage(error, fallback = '请求失败，请稍后重试', t = null) {
    const code = error?.response?.data?.code
    const i18nKey = getErrorCodeI18nKey(code)
    if (i18nKey && typeof t === 'function') {
        return t(i18nKey)
    }
    return error?.response?.data?.message || error?.message || fallback
}

export default request