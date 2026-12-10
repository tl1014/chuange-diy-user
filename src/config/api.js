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
    AUTH_ME_PASSWORD: '/api/auth/me/password',
    ADDRESSES: '/api/addresses',
    ADDRESS_BY_ID: id => `/api/addresses/${id}`,
    ADDRESS_SET_DEFAULT: id => `/api/addresses/${id}/default`,
    CATEGORIES: '/api/categories',
    PRODUCTS: '/api/products',
    DESIGN_IMAGE: '/api/designs/image',
    DESIGNS: '/api/designs',
    DESIGNS_MINE: '/api/designs/mine',
    DESIGN_BY_ID: id => `/api/designs/${id}`,
    DESIGN_SHARE: shareCode => `/api/designs/share/${shareCode}`,
    ORDERS: '/api/orders',
    ORDERS_MINE: '/api/orders/mine',
    ORDER_PAY: id => `/api/orders/${id}/pay`,
    PAYMENT_CHECKOUT: orderId => `/api/payments/checkout/${orderId}`,
    PAYMENT_STATUS: orderId => `/api/payments/status/${orderId}`,
    PAYMENT_MOCK_COMPLETE: orderId => `/api/payments/mock/${orderId}/complete`,
    COMMUNITY_POSTS: '/api/community/posts',
    COMMUNITY_POST_BY_ID: id => `/api/community/posts/${id}`,
    COMMUNITY_POST_LIKE: id => `/api/community/posts/${id}/like`,
    COMMUNITY_POST_COMMENTS: id => `/api/community/posts/${id}/comments`,
    COMMUNITY_COMMENT_BY_ID: id => `/api/community/comments/${id}`,
    COMMUNITY_REPLIES_MINE: '/api/community/replies/mine'
}
