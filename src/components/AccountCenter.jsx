import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import request, { getErrorMessage } from '../utils/request'
import { API_ENDPOINTS } from '../config/api'
import { isValidDisplayName, isValidPassword, isValidPhoneNumber } from '../utils/validators'
import { useI18n } from '../i18n/I18nContext'
import PhoneInput from './PhoneInput'
import AddressBookPanel from './AddressBookPanel'
import '../styles/account.css'

const TABS = ['profile', 'addresses', 'designs', 'orders', 'replies']

export default function AccountCenter({
                                          user,
                                          onUserChange,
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

    const [profileForm, setProfileForm] = useState(() => ({
        name: user?.name || '',
        phoneCountryCode: user?.phone?.countryCode || 'CN',
        phoneDialCode: user?.phone?.dialCode || '86',
        phoneNumber: user?.phone?.number || ''
    }))
    const [profileErrors, setProfileErrors] = useState({})
    const [profileSaving, setProfileSaving] = useState(false)

    const [pwdForm, setPwdForm] = useState({
        currentPassword: '',
        newPassword: '',
        confirmNewPassword: ''
    })
    const [pwdErrors, setPwdErrors] = useState({})
    const [pwdSaving, setPwdSaving] = useState(false)

    const [designs, setDesigns] = useState([])
    const [maxSaved, setMaxSaved] = useState(20)
    const [designsLoaded, setDesignsLoaded] = useState(false)

    const [orders, setOrders] = useState([])
    const [ordersLoaded, setOrdersLoaded] = useState(false)

    const refreshProfile = useCallback(async () => {
        try {
            const res = await request.get(API_ENDPOINTS.AUTH_ME)
            if (res.data) {
                onUserChange?.(res.data)
            }
        } catch {
            // ignore background refresh errors
        }
    }, [onUserChange])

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

    async function handleSaveProfile(e) {
        e.preventDefault()
        if (profileSaving) return
        const nextErrors = {}
        if (!isValidDisplayName(profileForm.name, true)) {
            nextErrors.name = t('errors.code_1009')
        }
        if (
            profileForm.phoneNumber.trim() &&
            !isValidPhoneNumber(
                profileForm.phoneNumber,
                profileForm.phoneDialCode,
                true,
                profileForm.phoneCountryCode
            )
        ) {
            nextErrors.phone = t('errors.code_1006')
        }
        setProfileErrors(nextErrors)
        if (Object.keys(nextErrors).length > 0) {
            onNotify?.(t('auth.errors.fixHighlightedFields'))
            return
        }

        setProfileSaving(true)
        try {
            const payload = {
                name: profileForm.name.trim(),
                phone: profileForm.phoneNumber.trim()
                    ? {
                        countryCode: profileForm.phoneCountryCode,
                        dialCode: profileForm.phoneDialCode,
                        number: profileForm.phoneNumber.trim()
                    }
                    : null
            }
            const res = await request.put(API_ENDPOINTS.AUTH_ME, payload)
            if (res.data) {
                onUserChange?.(res.data)
                setProfileForm({
                    name: res.data.name || '',
                    phoneCountryCode: res.data.phone?.countryCode || 'CN',
                    phoneDialCode: res.data.phone?.dialCode || '86',
                    phoneNumber: res.data.phone?.number || ''
                })
            }
            onNotify?.(t('account.profileUpdated'))
        } catch (err) {
            onNotify?.(getErrorMessage(err, t('messages.requestFailed'), t))
        } finally {
            setProfileSaving(false)
        }
    }

    async function handleChangePassword(e) {
        e.preventDefault()
        if (pwdSaving) return
        const nextErrors = {}
        if (!pwdForm.currentPassword) {
            nextErrors.currentPassword = t('account.errCurrentPasswordRequired')
        }
        if (!pwdForm.newPassword) {
            nextErrors.newPassword = t('account.errNewPasswordRequired')
        } else if (!isValidPassword(pwdForm.newPassword)) {
            nextErrors.newPassword = t('errors.code_1007')
        }
        if (!pwdForm.confirmNewPassword) {
            nextErrors.confirmNewPassword = t('auth.errors.confirmPasswordRequired')
        } else if (pwdForm.newPassword !== pwdForm.confirmNewPassword) {
            nextErrors.confirmNewPassword = t('auth.errors.passwordMismatch')
        }
        setPwdErrors(nextErrors)
        if (Object.keys(nextErrors).length > 0) {
            onNotify?.(t('auth.errors.fixHighlightedFields'))
            return
        }

        setPwdSaving(true)
        try {
            await request.put(API_ENDPOINTS.AUTH_ME_PASSWORD, {
                currentPassword: pwdForm.currentPassword,
                newPassword: pwdForm.newPassword
            })
            setPwdForm({ currentPassword: '', newPassword: '', confirmNewPassword: '' })
            onNotify?.(t('account.passwordUpdated'))
        } catch (err) {
            onNotify?.(getErrorMessage(err, t('messages.requestFailed'), t))
        } finally {
            setPwdSaving(false)
        }
    }

    if (!user) return null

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
                        className={activeTab === 'addresses' ? 'active' : ''}
                        onClick={() => switchTab('addresses')}
                    >
                        {t('account.tabAddresses')}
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
                    <div className="account-stack">
                        <div className="account-card">
                            <div className="account-section-head">
                                <h3>{t('account.tabProfile')}</h3>
                                <p>{t('account.editProfileSubtitle')}</p>
                            </div>

                            <dl className="account-profile-list">
                                <div>
                                    <dt>{t('auth.labelUsername')}</dt>
                                    <dd>{user.username || '—'}</dd>
                                </div>
                                <div>
                                    <dt>{t('auth.labelEmail')}</dt>
                                    <dd>{user.email || '—'}</dd>
                                </div>
                                <div>
                                    <dt>{t('account.labelShippingAddresses')}</dt>
                                    <dd>
                                        <button
                                            type="button"
                                            className="account-inline-link"
                                            onClick={() => switchTab('addresses')}
                                        >
                                            {t('account.addressCount', { count: shippingCount })}
                                        </button>
                                    </dd>
                                </div>
                                <div>
                                    <dt>{t('account.labelBillingAddresses')}</dt>
                                    <dd>
                                        <button
                                            type="button"
                                            className="account-inline-link"
                                            onClick={() => switchTab('addresses')}
                                        >
                                            {t('account.addressCount', { count: billingCount })}
                                        </button>
                                    </dd>
                                </div>
                            </dl>

                            <form className="account-form profile-edit-form" onSubmit={handleSaveProfile} noValidate>
                                <h4>{t('account.editProfileTitle')}</h4>

                                <label className={profileErrors.name ? 'has-error' : ''}>
                                    <span>{t('auth.labelName')}</span>
                                    <input
                                        type="text"
                                        value={profileForm.name}
                                        placeholder={t('auth.placeholderName')}
                                        onChange={e => {
                                            setProfileForm(prev => ({ ...prev, name: e.target.value }))
                                            setProfileErrors(prev => {
                                                if (!prev.name) return prev
                                                const next = { ...prev }
                                                delete next.name
                                                return next
                                            })
                                        }}
                                    />
                                    {profileErrors.name && (
                                        <small className="field-error-text">{profileErrors.name}</small>
                                    )}
                                </label>

                                <PhoneInput
                                    label={t('auth.labelPhoneOptional')}
                                    countryCode={profileForm.phoneCountryCode}
                                    dialCode={profileForm.phoneDialCode}
                                    value={profileForm.phoneNumber}
                                    placeholder={t('auth.placeholderPhoneNumber')}
                                    error={profileErrors.phone || ''}
                                    onChange={({ countryCode, dialCode, number }) => {
                                        setProfileForm(prev => ({
                                            ...prev,
                                            phoneCountryCode: countryCode,
                                            phoneDialCode: dialCode,
                                            phoneNumber: number
                                        }))
                                        setProfileErrors(prev => {
                                            if (!prev.phone) return prev
                                            const next = { ...prev }
                                            delete next.phone
                                            return next
                                        })
                                    }}
                                />

                                <div className="account-form-actions">
                                    <button type="submit" className="account-primary-btn" disabled={profileSaving}>
                                        {profileSaving ? t('account.btnSaving') : t('account.btnSaveProfile')}
                                    </button>
                                </div>
                            </form>
                        </div>

                        <div className="account-card">
                            <div className="account-section-head">
                                <h3>{t('account.changePasswordTitle')}</h3>
                                <p>{t('account.changePasswordSubtitle')}</p>
                            </div>

                            <form className="account-form" onSubmit={handleChangePassword} noValidate>
                                <label className={pwdErrors.currentPassword ? 'has-error' : ''}>
                                    <span>{t('account.labelCurrentPassword')}</span>
                                    <input
                                        type="password"
                                        autoComplete="current-password"
                                        value={pwdForm.currentPassword}
                                        placeholder={t('account.placeholderCurrentPassword')}
                                        onChange={e => {
                                            setPwdForm(prev => ({ ...prev, currentPassword: e.target.value }))
                                            setPwdErrors(prev => {
                                                if (!prev.currentPassword) return prev
                                                const next = { ...prev }
                                                delete next.currentPassword
                                                return next
                                            })
                                        }}
                                    />
                                    {pwdErrors.currentPassword && (
                                        <small className="field-error-text">{pwdErrors.currentPassword}</small>
                                    )}
                                </label>

                                <label className={pwdErrors.newPassword ? 'has-error' : ''}>
                                    <span>{t('account.labelNewPassword')}</span>
                                    <input
                                        type="password"
                                        autoComplete="new-password"
                                        value={pwdForm.newPassword}
                                        placeholder={t('account.placeholderNewPassword')}
                                        onChange={e => {
                                            setPwdForm(prev => ({ ...prev, newPassword: e.target.value }))
                                            setPwdErrors(prev => {
                                                if (!prev.newPassword) return prev
                                                const next = { ...prev }
                                                delete next.newPassword
                                                return next
                                            })
                                        }}
                                    />
                                    <small className="account-field-hint">{t('auth.passwordRuleHint')}</small>
                                    {pwdErrors.newPassword && (
                                        <small className="field-error-text">{pwdErrors.newPassword}</small>
                                    )}
                                </label>

                                <label className={pwdErrors.confirmNewPassword ? 'has-error' : ''}>
                                    <span>{t('account.labelConfirmNewPassword')}</span>
                                    <input
                                        type="password"
                                        autoComplete="new-password"
                                        value={pwdForm.confirmNewPassword}
                                        placeholder={t('account.placeholderConfirmNewPassword')}
                                        onChange={e => {
                                            setPwdForm(prev => ({ ...prev, confirmNewPassword: e.target.value }))
                                            setPwdErrors(prev => {
                                                if (!prev.confirmNewPassword) return prev
                                                const next = { ...prev }
                                                delete next.confirmNewPassword
                                                return next
                                            })
                                        }}
                                    />
                                    {pwdErrors.confirmNewPassword && (
                                        <small className="field-error-text">{pwdErrors.confirmNewPassword}</small>
                                    )}
                                </label>

                                <div className="account-form-actions">
                                    <button type="submit" className="account-primary-btn" disabled={pwdSaving}>
                                        {pwdSaving ? t('account.btnSaving') : t('account.btnUpdatePassword')}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {activeTab === 'addresses' && (
                    <AddressBookPanel
                        onNotify={onNotify}
                        onRequestConfirm={onRequestConfirm}
                        onAddressesChanged={refreshProfile}
                    />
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
                                <button type="button" className="account-primary-btn" onClick={() => navigate('/diy')}>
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
