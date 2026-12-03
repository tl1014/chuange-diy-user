const ENV_DOMAINS = {
    development: 'http://localhost:8080',
    production: 'http://localhost:8080'
}

const currentEnv = import.meta.env.PROD ? 'production' : 'development'

export const API_BASE_URL = (ENV_DOMAINS[currentEnv] || ENV_DOMAINS.development).replace(/\/+$/, '')

export const API_ENDPOINTS = {
    AUTH_LOGIN: '/api/auth/login',
    AUTH_REGISTER: '/api/auth/register',
    AUTH_ME: '/api/auth/me',
    CATEGORIES: '/api/categories',
    PRODUCTS: '/api/products',
    DESIGNS: '/api/designs',
    ORDERS: '/api/orders',
    ORDER_PAY: id => `/api/orders/${id}/pay`,
    USERS: '/api/users',
    UPLOAD_IMAGE: '/api/upload/image'
}
