const HOST_API_MAP = {
    localhost: 'http://localhost:8080',
    '127.0.0.1': 'http://localhost:8080',
    'dev.motifcrystal.com': 'https://api-dev.motifcrystal.com',
    'uat.motifcrystal.com': 'https://api-uat.motifcrystal.com',
    'motifcrystal.com': 'https://api.motifcrystal.com',
    'www.motifcrystal.com': 'https://api.motifcrystal.com'
}

function resolveApiBaseUrl() {
    if (typeof window !== 'undefined' && window.location?.hostname) {
        const host = window.location.hostname.toLowerCase()
        if (HOST_API_MAP[host]) {
            return HOST_API_MAP[host]
        }
        if (host.endsWith('.pages.dev')) {
            return 'https://api-dev.motifcrystal.com'
        }
    }
    return import.meta.env.PROD ? 'https://api.motifcrystal.com' : 'http://localhost:8080'
}

export const API_BASE_URL = resolveApiBaseUrl().replace(/\/+$/, '')

export const API_ENDPOINTS = {
    AUTH_LOGIN: '/api/auth/login',
    AUTH_REGISTER: '/api/auth/register',
    AUTH_ME: '/api/auth/me',
    AUTH_ME_PASSWORD: '/api/auth/me/password',
    ADDRESSES: '/api/addresses',
    ADDRESS_BY_ID: id => `/api/addresses/${id}`,
    ADDRESS_SET_DEFAULT: id => `/api/addresses/${id}/default`,
    CATEGORIES: '/api/categories',
    PRODUCTS: '/api/products',
    PRODUCT_BY_ID: id => `/api/products/${id}`,
    DESIGN_IMAGE: '/api/designs/image',
    DESIGNS: '/api/designs',
    DESIGNS_MINE: '/api/designs/mine',
    DESIGN_BY_ID: id => `/api/designs/${id}`,
    DESIGN_SHARE: shareCode => `/api/designs/share/${shareCode}`,
    ORDERS: '/api/orders',
    ORDERS_MINE: '/api/orders/mine',
    PAYMENT_IFRAME_TOKEN: orderId => `/api/payments/iframe/${orderId}/token`,
    PAYMENT_IFRAME_SUBMIT: orderId => `/api/payments/iframe/${orderId}/submit`,
    PAYMENT_STATUS: orderId => `/api/payments/status/${orderId}`,
    COMMUNITY_POSTS: '/api/community/posts',
    COMMUNITY_POST_BY_ID: id => `/api/community/posts/${id}`,
    COMMUNITY_POST_LIKE: id => `/api/community/posts/${id}/like`,
    COMMUNITY_POST_COMMENTS: id => `/api/community/posts/${id}/comments`,
    COMMUNITY_COMMENT_BY_ID: id => `/api/community/comments/${id}`,
    COMMUNITY_REPLIES_MINE: '/api/community/replies/mine'
}
