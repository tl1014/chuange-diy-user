import { useState } from 'react'
import request, { getErrorMessage, setToken } from '../utils/request'
import { API_ENDPOINTS } from '../config/api'
import {
    PHONE_COUNTRY_CODES,
    isValidDisplayName,
    isValidEmail,
    isValidPassword,
    isValidPhoneNumber,
    isValidUsername
} from '../utils/validators'
import { useI18n } from '../i18n/I18nContext'
import '../styles/auth.css'

const ERROR_CODE_TO_FIELDS = {
    102: ['email'],
    103: ['account', 'password'],
    105: ['username'],
    106: ['username'],
    1006: ['phone'],
    1007: ['password'],
    1008: ['email'],
    1009: ['name']
}

export default function AuthPage({
                                     initialMode = 'login',
                                     user,
                                     onAuthSuccess,
                                     onLogout,
                                     onBackToDiy
                                 }) {
    const { lang, t } = useI18n()
    const [mode, setMode] = useState(initialMode === 'register' ? 'register' : 'login')
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState('')
    const [fieldErrors, setFieldErrors] = useState({})

    const [loginForm, setLoginForm] = useState({
        account: '',
        password: ''
    })

    const [registerForm, setRegisterForm] = useState({
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        name: '',
        phoneCountryCode: '+86',
        phone: ''
    })

    function switchMode(nextMode) {
        setMode(nextMode)
        setError('')
        setFieldErrors({})
    }

    function clearFieldError(field) {
        setFieldErrors(prev => {
            if (!prev[field]) return prev
            const next = { ...prev }
            delete next[field]
            return next
        })
    }

    function applyServerError(err, fallbackMsg) {
        const msg = getErrorMessage(err, fallbackMsg, t)
        setError(msg)
        const code = Number(err?.response?.data?.code)
        const targetFields = ERROR_CODE_TO_FIELDS[code]
        if (targetFields?.length) {
            const nextFieldErrors = {}
            targetFields.forEach(field => {
                nextFieldErrors[field] = msg
            })
            setFieldErrors(nextFieldErrors)
        }
    }

    async function handleLoginSubmit(event) {
        event.preventDefault()
        if (submitting) return

        const account = loginForm.account.trim()
        const password = loginForm.password
        const nextErrors = {}

        if (!account) {
            nextErrors.account = t('auth.errors.accountRequired')
        } else if (account.length > 120) {
            nextErrors.account = t('errors.code_101')
        }
        if (!password) {
            nextErrors.password = t('auth.errors.passwordRequired')
        } else if (password.length > 128) {
            nextErrors.password = t('errors.code_101')
        }

        if (Object.keys(nextErrors).length > 0) {
            setFieldErrors(nextErrors)
            setError(t('auth.errors.fixHighlightedFields'))
            return
        }

        setSubmitting(true)
        setError('')
        setFieldErrors({})
        try {
            const res = await request.post(API_ENDPOINTS.AUTH_LOGIN, { account, password })
            const payload = res.data || {}
            if (payload.token) {
                setToken(payload.token)
            }
            let profile = payload
            try {
                const meRes = await request.get(API_ENDPOINTS.AUTH_ME)
                if (meRes.data) profile = meRes.data
            } catch {
                // 使用登录返回的基础用户信息兜底
            }
            onAuthSuccess?.(profile, 'login')
        } catch (err) {
            applyServerError(err, t('auth.errors.loginFailed'))
        } finally {
            setSubmitting(false)
        }
    }

    async function handleRegisterSubmit(event) {
        event.preventDefault()
        if (submitting) return

        const username = registerForm.username.trim()
        const email = registerForm.email.trim()
        const password = registerForm.password
        const confirmPassword = registerForm.confirmPassword
        const name = registerForm.name.trim()
        const phoneCountryCode = registerForm.phoneCountryCode
        const phone = registerForm.phone.trim()

        const nextErrors = {}
        if (!username) {
            nextErrors.username = t('auth.errors.usernameRequired')
        } else if (!isValidUsername(username)) {
            nextErrors.username = t('errors.code_106')
        }

        if (!email) {
            nextErrors.email = t('auth.errors.emailRequired')
        } else if (!isValidEmail(email, false)) {
            nextErrors.email = t('errors.code_1008')
        }

        if (!password) {
            nextErrors.password = t('auth.errors.passwordRequired')
        } else if (!isValidPassword(password)) {
            nextErrors.password = t('errors.code_1007')
        }

        if (!confirmPassword) {
            nextErrors.confirmPassword = t('auth.errors.confirmPasswordRequired')
        } else if (password !== confirmPassword) {
            nextErrors.confirmPassword = t('auth.errors.passwordMismatch')
        }

        if (!isValidDisplayName(name, true)) {
            nextErrors.name = t('errors.code_1009')
        }

        if (!isValidPhoneNumber(phone, phoneCountryCode, true)) {
            nextErrors.phone = t('errors.code_1006')
        }

        if (Object.keys(nextErrors).length > 0) {
            setFieldErrors(nextErrors)
            setError(t('auth.errors.fixHighlightedFields'))
            return
        }

        setSubmitting(true)
        setError('')
        setFieldErrors({})
        try {
            const res = await request.post(API_ENDPOINTS.AUTH_REGISTER, {
                username,
                email,
                password,
                name: name || null,
                phoneCountryCode: phone ? phoneCountryCode : null,
                phone: phone || null
            })
            const payload = res.data || {}
            if (payload.token) {
                setToken(payload.token)
            }
            let profile = payload
            try {
                const meRes = await request.get(API_ENDPOINTS.AUTH_ME)
                if (meRes.data) profile = meRes.data
            } catch {
                // 使用注册返回的基础用户信息兜底
            }
            onAuthSuccess?.(profile, 'register')
        } catch (err) {
            applyServerError(err, t('auth.errors.registerFailed'))
        } finally {
            setSubmitting(false)
        }
    }

    if (user) {
        const displayPhone = user.phone
            ? (user.phoneCountryCode ? `${user.phoneCountryCode} ${user.phone}` : user.phone)
            : '—'

        return (
            <div className="auth-page">
                <section className="auth-card auth-profile-card">
                    <span className="auth-eyebrow">{t('auth.profileEyebrow')}</span>
                    <h2>{t('auth.profileTitle', { name: user.name || user.username })}</h2>
                    <p className="auth-subtitle">{t('auth.profileSubtitle')}</p>

                    <dl className="auth-profile-list">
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
                    </dl>

                    <div className="auth-profile-actions">
                        <button type="button" className="auth-primary-btn" onClick={onBackToDiy}>
                            {t('auth.btnBackToDiy')}
                        </button>
                        <button type="button" className="auth-secondary-btn" onClick={onLogout}>
                            {t('auth.btnLogout')}
                        </button>
                    </div>
                </section>
            </div>
        )
    }

    return (
        <div className="auth-page">
            <section className="auth-card">
                <div className="auth-tabs" role="tablist" aria-label={t('auth.tabsAria')}>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={mode === 'login'}
                        className={mode === 'login' ? 'active' : ''}
                        onClick={() => switchMode('login')}
                    >
                        {t('auth.tabLogin')}
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={mode === 'register'}
                        className={mode === 'register' ? 'active' : ''}
                        onClick={() => switchMode('register')}
                    >
                        {t('auth.tabRegister')}
                    </button>
                </div>

                {mode === 'login' ? (
                    <form className="auth-form" onSubmit={handleLoginSubmit} noValidate>
                        <div className="auth-head">
                            <h2>{t('auth.loginTitle')}</h2>
                            <p>{t('auth.loginSubtitle')}</p>
                        </div>

                        <label className={fieldErrors.account ? 'has-error' : ''}>
                            <span>{t('auth.labelAccount')}</span>
                            <input
                                type="text"
                                autoComplete="username"
                                maxLength={120}
                                value={loginForm.account}
                                placeholder={t('auth.placeholderAccount')}
                                aria-invalid={Boolean(fieldErrors.account)}
                                className={fieldErrors.account ? 'is-invalid' : ''}
                                onChange={e => {
                                    setLoginForm(prev => ({ ...prev, account: e.target.value }))
                                    clearFieldError('account')
                                }}
                            />
                            {fieldErrors.account && (
                                <span className="auth-field-error">{fieldErrors.account}</span>
                            )}
                        </label>

                        <label className={fieldErrors.password ? 'has-error' : ''}>
                            <span>{t('auth.labelPassword')}</span>
                            <input
                                type="password"
                                autoComplete="current-password"
                                maxLength={128}
                                value={loginForm.password}
                                placeholder={t('auth.placeholderPassword')}
                                aria-invalid={Boolean(fieldErrors.password)}
                                className={fieldErrors.password ? 'is-invalid' : ''}
                                onChange={e => {
                                    setLoginForm(prev => ({ ...prev, password: e.target.value }))
                                    clearFieldError('password')
                                }}
                            />
                            {fieldErrors.password && (
                                <span className="auth-field-error">{fieldErrors.password}</span>
                            )}
                        </label>

                        {error && <p className="auth-error" role="alert">{error}</p>}

                        <button type="submit" className="auth-primary-btn" disabled={submitting}>
                            {submitting ? t('auth.btnLoggingIn') : t('auth.btnLogin')}
                        </button>

                        <p className="auth-switch-hint">
                            {t('auth.noAccountHint')}{' '}
                            <button type="button" className="auth-link-btn" onClick={() => switchMode('register')}>
                                {t('auth.linkGoRegister')}
                            </button>
                        </p>
                    </form>
                ) : (
                    <form className="auth-form" onSubmit={handleRegisterSubmit} noValidate>
                        <div className="auth-head">
                            <h2>{t('auth.registerTitle')}</h2>
                            <p>{t('auth.registerSubtitle')}</p>
                        </div>

                        <div className="auth-grid">
                            <label className={fieldErrors.username ? 'has-error' : ''}>
                                <span>{t('auth.labelUsernameRequired')}</span>
                                <input
                                    type="text"
                                    autoComplete="username"
                                    maxLength={30}
                                    value={registerForm.username}
                                    placeholder={t('auth.placeholderUsername')}
                                    aria-invalid={Boolean(fieldErrors.username)}
                                    className={fieldErrors.username ? 'is-invalid' : ''}
                                    onChange={e => {
                                        setRegisterForm(prev => ({ ...prev, username: e.target.value }))
                                        clearFieldError('username')
                                    }}
                                />
                                {fieldErrors.username && (
                                    <span className="auth-field-error">{fieldErrors.username}</span>
                                )}
                            </label>

                            <label className={fieldErrors.email ? 'has-error' : ''}>
                                <span>{t('auth.labelEmailRequired')}</span>
                                <input
                                    type="email"
                                    autoComplete="email"
                                    maxLength={120}
                                    value={registerForm.email}
                                    placeholder={t('auth.placeholderEmail')}
                                    aria-invalid={Boolean(fieldErrors.email)}
                                    className={fieldErrors.email ? 'is-invalid' : ''}
                                    onChange={e => {
                                        setRegisterForm(prev => ({ ...prev, email: e.target.value }))
                                        clearFieldError('email')
                                    }}
                                />
                                {fieldErrors.email && (
                                    <span className="auth-field-error">{fieldErrors.email}</span>
                                )}
                            </label>
                        </div>

                        <label className={fieldErrors.password ? 'has-error' : ''}>
                            <span>{t('auth.labelPasswordRequired')}</span>
                            <input
                                type="password"
                                autoComplete="new-password"
                                maxLength={128}
                                value={registerForm.password}
                                placeholder={t('auth.placeholderPassword')}
                                aria-invalid={Boolean(fieldErrors.password)}
                                className={fieldErrors.password ? 'is-invalid' : ''}
                                onChange={e => {
                                    setRegisterForm(prev => ({ ...prev, password: e.target.value }))
                                    clearFieldError('password')
                                }}
                            />
                            <small className="auth-field-hint">{t('auth.passwordRuleHint')}</small>
                            {fieldErrors.password && (
                                <span className="auth-field-error">{fieldErrors.password}</span>
                            )}
                        </label>

                        <label className={fieldErrors.confirmPassword ? 'has-error' : ''}>
                            <span>{t('auth.labelConfirmPassword')}</span>
                            <input
                                type="password"
                                autoComplete="new-password"
                                maxLength={128}
                                value={registerForm.confirmPassword}
                                placeholder={t('auth.placeholderConfirmPassword')}
                                aria-invalid={Boolean(fieldErrors.confirmPassword)}
                                className={fieldErrors.confirmPassword ? 'is-invalid' : ''}
                                onChange={e => {
                                    setRegisterForm(prev => ({ ...prev, confirmPassword: e.target.value }))
                                    clearFieldError('confirmPassword')
                                }}
                            />
                            {fieldErrors.confirmPassword && (
                                <span className="auth-field-error">{fieldErrors.confirmPassword}</span>
                            )}
                        </label>

                        <label className={fieldErrors.name ? 'has-error' : ''}>
                            <span>{t('auth.labelNameOptional')}</span>
                            <input
                                type="text"
                                autoComplete="name"
                                maxLength={80}
                                value={registerForm.name}
                                placeholder={t('auth.placeholderName')}
                                aria-invalid={Boolean(fieldErrors.name)}
                                className={fieldErrors.name ? 'is-invalid' : ''}
                                onChange={e => {
                                    setRegisterForm(prev => ({ ...prev, name: e.target.value }))
                                    clearFieldError('name')
                                }}
                            />
                            {fieldErrors.name && (
                                <span className="auth-field-error">{fieldErrors.name}</span>
                            )}
                        </label>

                        <div className={`auth-field-group${fieldErrors.phone ? ' has-error' : ''}`}>
                            <span className="auth-field-label">{t('auth.labelPhoneOptional')}</span>
                            <div className="auth-phone-row">
                                <select
                                    aria-label={t('auth.labelPhoneCountryCode')}
                                    value={registerForm.phoneCountryCode}
                                    className={fieldErrors.phone ? 'is-invalid' : ''}
                                    onChange={e => {
                                        setRegisterForm(prev => ({ ...prev, phoneCountryCode: e.target.value }))
                                        clearFieldError('phone')
                                    }}
                                >
                                    {PHONE_COUNTRY_CODES.map(item => (
                                        <option key={item.code} value={item.code}>
                                            {lang === 'en' ? item.en : item.zh}
                                        </option>
                                    ))}
                                </select>
                                <input
                                    type="tel"
                                    autoComplete="tel-national"
                                    inputMode="tel"
                                    maxLength={30}
                                    value={registerForm.phone}
                                    placeholder={t('auth.placeholderPhoneNumber')}
                                    aria-invalid={Boolean(fieldErrors.phone)}
                                    className={fieldErrors.phone ? 'is-invalid' : ''}
                                    onChange={e => {
                                        setRegisterForm(prev => ({ ...prev, phone: e.target.value }))
                                        clearFieldError('phone')
                                    }}
                                />
                            </div>
                            {fieldErrors.phone && (
                                <span className="auth-field-error">{fieldErrors.phone}</span>
                            )}
                        </div>

                        {error && <p className="auth-error" role="alert">{error}</p>}

                        <button type="submit" className="auth-primary-btn" disabled={submitting}>
                            {submitting ? t('auth.btnRegistering') : t('auth.btnRegister')}
                        </button>

                        <p className="auth-switch-hint">
                            {t('auth.hasAccountHint')}{' '}
                            <button type="button" className="auth-link-btn" onClick={() => switchMode('login')}>
                                {t('auth.linkGoLogin')}
                            </button>
                        </p>
                    </form>
                )}
            </section>
        </div>
    )
}
