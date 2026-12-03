import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import request, { getErrorMessage } from '../utils/request'
import { API_ENDPOINTS } from '../config/api'
import { useI18n } from '../i18n/I18nContext'
import '../styles/account.css'

const TABS = ['profile', 'designs', 'orders', 'replies']

export default function AccountCenter({
                                          user,
                                          onLogout,
                                          onLoadDesign,
                                          onNotify,
                                          onRequestConfirm
                                      }) {
    const { t } = useI18n()
    const navigate = useNavigate()
    const [searchParams, setSearchParams] = useSearchParams()
    const rawTab = searchParams.get('tab')
    const activeTab = TABS.includes(rawTab) ? rawTab : 'profile'

    const [designs, setDesigns] = useState([])
    const [maxSaved, setMaxSaved] = useState(20)
    const [designsLoaded, setDesignsLoaded] = useState(false)

    const [orders, setOrders] = useState([])
    const [ordersLoaded, setOrdersLoaded] = useState(false)

    const refreshDesigns = useCallback(async () => {
        try {
            const res = await request.get(API_ENDPOINTS.DESIGNS_MINE)
            const data = res.data || {}
            setDesigns(Array.isArray(data.items) ? data.items : [])
            if (Number.isFinite(Number(data.maxSaved))) {
                setMaxSaved(Number(data.maxSaved))
            }
        } catch (err) {
            onNotify?.(getErrorMessage(err, t('messages.requestFailed'), t))
        } finally {
            setDesignsLoaded(true)
        }
    }, [onNotify, t])

    useEffect(() => {
        if (!user) return
        let active = true
        if (activeTab === 'designs') {
            request
                .get(API_ENDPOINTS.DESIGNS_MINE)
                .then(res => {
                    if (!active) return
                    const data = res.data || {}
                    setDesigns(Array.isArray(data.items) ? data.items : [])
                    if (Number.isFinite(Number(data.maxSaved))) {
                        setMaxSaved(Number(data.maxSaved))
                    }
                    setDesignsLoaded(true)
                })
                .catch(err => {
                    if (!active) return
                    onNotify?.(getErrorMessage(err, t('messages.requestFailed'), t))
                    setDesignsLoaded(true)
                })
        } else if (activeTab === 'orders') {
            request
                .get(API_ENDPOINTS.ORDERS_MINE)
                .then(res => {
                    if (!active) return
                    setOrders(Array.isArray(res.data) ? res.data : [])
                    setOrdersLoaded(true)
                })
                .catch(err => {
                    if (!active) return
                    onNotify?.(getErrorMessage(err, t('messages.requestFailed'), t))
                    setOrdersLoaded(true)
                })
        }
        return () => {
            active = false
        }
    }, [user, activeTab, onNotify, t])

    const designsLoading = activeTab === 'designs' && !designsLoaded
    const ordersLoading = activeTab === 'orders' && !ordersLoaded

    function switchTab(tab) {
        setSearchParams({ tab }, { replace: true })
    }

    async function handleCopyShareLink(design) {
        const wrist = design.wristCm ? `?w=${design.wristCm}` : ''
        const url = `${window.location.origin}/design/${design.shareCode}${wrist}`
        try {
            await navigator.clipboard.writeText(url)
            onNotify?.(t('account.shareLinkCopied'))
        } catch {
            onNotify?.(url)
        }
    }

    function handleDeleteDesign(design) {
        onRequestConfirm?.({
            title: t('account.deleteDesignTitle'),
            message: t('account.deleteDesignConfirm', { title: design.title || t('messages.defaultDesignTitle') }),
            confirmText: t('account.btnDelete'),
            cancelText: t('common.cancel'),
            tone: 'danger',
            onConfirm: async () => {
                try {
                    await request.delete(API_ENDPOINTS.DESIGN_BY_ID(design.id))
                    onNotify?.(t('account.designDeleted'))
                    await refreshDesigns()
                } catch (err) {
                    onNotify?.(getErrorMessage(err, t('messages.requestFailed'), t))
                }
            }
        })
    }

    if (!user) return null

    const displayPhone = user.phone?.number
        ? (user.phone.dialCode ? `+${user.phone.dialCode} ${user.phone.number}` : user.phone.number)
        : '—'
    const shippingCount = Array.isArray(user.shippingAddresses) ? user.shippingAddresses.length : 0
    const billingCount = Array.isArray(user.billingAddresses) ? user.billingAddresses.length : 0

    return (
        <div className="account-page">
            <aside className="account-sidebar">
                <div className="account-user-card">
                    <span className="account-eyebrow">{t('auth.profileEyebrow')}</span>
                    <h2>{user.name || user.username}</h2>
                    <small>{user.email || user.username}</small>
                </div>

                <nav className="account-nav" aria-label={t('account.navAria')}>
                    <button
                        type="button"
                        className={activeTab === 'profile' ? 'active' : ''}
                        onClick={() => switchTab('profile')}
                    >
                        {t('account.tabProfile')}
                    </button>
                    <button
                        type="button"
                        className={activeTab === 'designs' ? 'active' : ''}
                        onClick={() => switchTab('designs')}
                    >
                        {t('account.tabDesigns')}
                    </button>
                    <button
                        type="button"
                        className={activeTab === 'orders' ? 'active' : ''}
                        onClick={() => switchTab('orders')}
                    >
                        {t('account.tabOrders')}
                    </button>
                    <button
                        type="button"
                        className={activeTab === 'replies' ? 'active' : ''}
                        onClick={() => switchTab('replies')}
                    >
                        {t('account.tabReplies')}
                    </button>
                </nav>

                <button type="button" className="account-logout-btn" onClick={onLogout}>
                    {t('auth.btnLogout')}
                </button>
            </aside>

            <section className="account-main">
                {activeTab === 'profile' && (
                    <div className="account-card">
                        <div className="account-section-head">
                            <h3>{t('account.tabProfile')}</h3>
                            <p>{t('auth.profileSubtitle')}</p>
                        </div>

                        <dl className="account-profile-list">
                            <div>
                                <dt>{t('auth.labelUsername')}</dt>
                                <dd>{user.username || '—'}</dd>
                            </div>
                            <div>
                                <dt>{t('auth.labelName')}</dt>
                                <dd>{user.name || '—'}</dd>
                            </div>
                            <div>
                                <dt>{t('auth.labelEmail')}</dt>
                                <dd>{user.email || '—'}</dd>
                            </div>
                            <div>
                                <dt>{t('auth.labelPhone')}</dt>
                                <dd>{displayPhone}</dd>
                            </div>
                            <div>
                                <dt>{t('account.labelShippingAddresses')}</dt>
                                <dd>{t('account.addressCount', { count: shippingCount })}</dd>
                            </div>
                            <div>
                                <dt>{t('account.labelBillingAddresses')}</dt>
                                <dd>{t('account.addressCount', { count: billingCount })}</dd>
                            </div>
                        </dl>
                    </div>
                )}

                {activeTab === 'designs' && (
                    <div className="account-card">
                        <div className="account-section-head row">
                            <div>
                                <h3>{t('account.tabDesigns')}</h3>
                                <p>{t('account.designsSubtitle')}</p>
                            </div>
                            <span className="account-quota-badge">
                                {t('account.savedQuota', { count: designs.length, max: maxSaved })}
                            </span>
                        </div>

                        {designsLoading ? (
                            <div className="account-empty">{t('catalog.loading')}</div>
                        ) : !designs.length ? (
                            <div className="account-empty">
                                <p>{t('account.emptyDesigns')}</p>
                                <button type="button" className="account-primary-btn" onClick={() => navigate('/')}>
                                    {t('auth.btnBackToDiy')}
                                </button>
                            </div>
                        ) : (
                            <div className="account-design-grid">
                                {designs.map(design => {
                                    const itemCount = Array.isArray(design.items) ? design.items.length : 0
                                    return (
                                        <article key={design.id} className="account-design-item">
                                            <div className="account-design-thumb">
                                                {design.imageUrl ? (
                                                    <img src={design.imageUrl} alt={design.title} />
                                                ) : (
                                                    <span>{t('account.noPreview')}</span>
                                                )}
                                            </div>
                                            <div className="account-design-body">
                                                <b>{design.title || t('messages.defaultDesignTitle')}</b>
                                                <small>
                                                    {t('account.designMeta', {
                                                        wrist: Number(design.wristCm || 16).toFixed(1),
                                                        count: itemCount
                                                    })}
                                                </small>
                                                <strong>¥{Number(design.totalPrice || 0).toFixed(2)}</strong>
                                                <div className="account-design-actions">
                                                    <button
                                                        type="button"
                                                        className="primary"
                                                        onClick={() => onLoadDesign?.(design)}
                                                    >
                                                        {t('account.btnLoadToDiy')}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleCopyShareLink(design)}
                                                    >
                                                        {t('account.btnCopyShare')}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            navigate(
                                                                `/design/${design.shareCode}${design.wristCm ? `?w=${design.wristCm}` : ''}`
                                                            )
                                                        }
                                                    >
                                                        {t('account.btnViewShare')}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="danger"
                                                        onClick={() => handleDeleteDesign(design)}
                                                    >
                                                        {t('account.btnDelete')}
                                                    </button>
                                                </div>
                                            </div>
                                        </article>
                                    )
                                })}
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'orders' && (
                    <div className="account-card">
                        <div className="account-section-head">
                            <h3>{t('account.tabOrders')}</h3>
                            <p>{t('account.ordersSubtitle')}</p>
                        </div>

                        {ordersLoading ? (
                            <div className="account-empty">{t('catalog.loading')}</div>
                        ) : !orders.length ? (
                            <div className="account-empty">{t('account.emptyOrders')}</div>
                        ) : (
                            <div className="account-order-list">
                                {orders.map(order => (
                                    <article key={order.id} className="account-order-item">
                                        <div className="account-order-top">
                                            <b>{order.orderNo}</b>
                                            <span className={`order-status status-${String(order.status || '').toLowerCase()}`}>
                                                {order.status}
                                            </span>
                                        </div>
                                        <div className="account-order-meta">
                                            <span>{order.address || '—'}</span>
                                            <strong>¥{Number(order.totalPrice || 0).toFixed(2)}</strong>
                                        </div>
                                        {Array.isArray(order.items) && order.items.length > 0 && (
                                            <div className="account-order-lines">
                                                {order.items.map((line, idx) => (
                                                    <small key={`${order.id}-${line.productId}-${idx}`}>
                                                        {line.productName} × {line.quantity}
                                                    </small>
                                                ))}
                                            </div>
                                        )}
                                    </article>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'replies' && (
                    <div className="account-card">
                        <div className="account-section-head">
                            <h3>{t('account.tabReplies')}</h3>
                            <p>{t('account.repliesSubtitle')}</p>
                        </div>
                        <div className="account-empty">{t('account.emptyReplies')}</div>
                    </div>
                )}
            </section>
        </div>
    )
}
