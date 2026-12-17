import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import request, { getErrorMessage } from '../utils/request'
import { API_ENDPOINTS } from '../config/api'
import { useI18n } from '../i18n/I18nContext'
import '../styles/payment.css'

function loadScriptOnce(src) {
    return new Promise((resolve, reject) => {
        if (!src) {
            reject(new Error('Missing SDK URL'))
            return
        }
        const existing = document.querySelector(`script[src="${src}"]`)
        if (existing) {
            if (existing.dataset.loaded === '1') {
                resolve()
                return
            }
            existing.addEventListener('load', () => resolve(), { once: true })
            existing.addEventListener('error', () => reject(new Error('Failed to load LianLian SDK')), { once: true })
            return
        }
        const script = document.createElement('script')
        script.src = src
        script.async = true
        script.onload = () => {
            script.dataset.loaded = '1'
            resolve()
        }
        script.onerror = () => reject(new Error('Failed to load LianLian SDK'))
        document.body.appendChild(script)
    })
}

export default function EmbeddedCheckoutPage({ onNotify, onOrderPaid }) {
    const { orderId } = useParams()
    const { lang, t } = useI18n()
    const navigate = useNavigate()

    const [order, setOrder] = useState(null)
    const [session, setSession] = useState(null)
    const [loadedId, setLoadedId] = useState(null)
    const [sdkReady, setSdkReady] = useState(false)
    const [sdkError, setSdkError] = useState('')
    const [submitting, setSubmitting] = useState(false)
    const llInstanceRef = useRef(null)

    useEffect(() => {
        if (!orderId) return
        let active = true
        Promise.all([
            request.get(API_ENDPOINTS.PAYMENT_STATUS(orderId)),
            request.post(API_ENDPOINTS.PAYMENT_IFRAME_TOKEN(orderId)).catch(() => null)
        ])
            .then(([orderRes, tokenRes]) => {
                if (!active) return
                const orderData = orderRes.data || null
                setOrder(orderData)
                if (orderData?.status === 'PAID') {
                    navigate(`/payment/result?orderId=${orderId}`, { replace: true })
                    return
                }
                setSession(tokenRes?.data || null)
                setLoadedId(orderId)
            })
            .catch(err => {
                if (!active) return
                onNotify?.(getErrorMessage(err, t('messages.requestFailed'), t))
                setLoadedId(orderId)
            })
        return () => {
            active = false
        }
    }, [orderId, navigate, onNotify, t])

    useEffect(() => {
        if (!session || session.provider !== 'LIANLIAN' || !session.sdkUrl || !session.iframeToken) {
            return
        }
        let active = true
        loadScriptOnce(session.sdkUrl)
            .then(() => {
                if (!active) return
                const sdkGlobal = window.LLPaySDK || window.llpay
                if (!sdkGlobal) {
                    setSdkError(t('payment.iframeSdkLoadFailed'))
                    return
                }
                const instance = typeof sdkGlobal.getInstance === 'function'
                    ? sdkGlobal.getInstance({
                        token: session.iframeToken,
                        env: session.env || 'sandbox'
                    })
                    : sdkGlobal
                if (typeof instance.mount === 'function') {
                    instance.mount('#llpay-iframe-container', {
                        language: lang === 'en' ? 'en-US' : 'zh-CN'
                    })
                }
                if (typeof instance.setLanguage === 'function') {
                    instance.setLanguage(lang === 'en' ? 'en-US' : 'zh-CN')
                }
                llInstanceRef.current = instance
                setSdkReady(true)
            })
            .catch(() => {
                if (active) setSdkError(t('payment.iframeSdkLoadFailed'))
            })
        return () => {
            active = false
        }
    }, [session, lang, t])

    async function handleSubmitPayment() {
        if (!orderId || submitting) return
        setSubmitting(true)
        try {
            let cardToken = 'MOCK-CARD-TOKEN'
            let paymentMethod = 'inter_credit_card'

            if (session?.provider === 'LIANLIAN') {
                const instance = llInstanceRef.current
                if (!instance || typeof instance.submit !== 'function') {
                    onNotify?.(t('payment.iframeSdkNotReady'))
                    return
                }
                const sdkResult = await instance.submit()
                cardToken = sdkResult?.card_token || sdkResult?.token || ''
                if (sdkResult?.payment_method) {
                    paymentMethod = sdkResult.payment_method
                }
                if (!cardToken) {
                    onNotify?.(t('payment.iframeTokenMissing'))
                    return
                }
            }

            const res = await request.post(API_ENDPOINTS.PAYMENT_IFRAME_SUBMIT(orderId), {
                cardToken,
                paymentMethod
            })
            const data = res.data || {}
            if (data.requires3ds && data.redirectUrl) {
                window.location.assign(data.redirectUrl)
                return
            }
            if (data.paid) {
                onOrderPaid?.()
            }
            navigate(`/payment/result?orderId=${orderId}`, { replace: true })
        } catch (err) {
            onNotify?.(getErrorMessage(err, t('messages.requestFailed'), t))
        } finally {
            setSubmitting(false)
        }
    }

    const loading = loadedId !== orderId

    if (loading) {
        return (
            <div className="payment-page">
                <div className="payment-card">
                    <span className="payment-eyebrow">{t('payment.iframeEyebrow')}</span>
                    <p>{t('catalog.loading')}</p>
                </div>
            </div>
        )
    }

    if (!order) {
        return (
            <div className="payment-page">
                <div className="payment-card">
                    <span className="payment-eyebrow">{t('payment.iframeEyebrow')}</span>
                    <p>{t('errors.code_1501')}</p>
                    <Link className="motif-btn motif-btn-dark" to="/account?tab=orders">
                        {t('payment.btnViewOrders')} <span>↗</span>
                    </Link>
                </div>
            </div>
        )
    }

    const isLianLian = session?.provider === 'LIANLIAN'
    const previewUrl = order.designImageUrl || order.items?.[0]?.imageUrl || ''

    return (
        <div className="embedded-checkout-page section-shell">
            <div className="embedded-checkout-head">
                <span className="motif-eyebrow">{t('payment.iframeEyebrow')}</span>
                <h1>{t('payment.iframeTitle')}</h1>
                <p>{t('payment.iframeSubtitle')}</p>
            </div>

            <div className="embedded-checkout-grid">
                <section className="embedded-payment-box">
                    <div className="embedded-box-head">
                        <h2>{t('payment.iframeCardSectionTitle')}</h2>
                        <span className="embedded-provider-badge">
                            {isLianLian ? 'LianLian Global · PCI-DSS Secured' : 'MOCK · Embedded Preview'}
                        </span>
                    </div>

                    {isLianLian ? (
                        <div className="llpay-mount-wrap">
                            <div id="llpay-iframe-container" className="llpay-iframe-container" />
                            {!sdkReady && !sdkError && (
                                <p className="embedded-hint">{t('payment.iframeLoadingSdk')}</p>
                            )}
                            {sdkError && <p className="form-error">{sdkError}</p>}
                        </div>
                    ) : (
                        <div className="embedded-mock-card">
                            <div className="embedded-card-brands">
                                <span>VISA</span>
                                <span>Mastercard</span>
                                <span>JCB</span>
                                <span>Apple Pay</span>
                            </div>
                            <p>{t('payment.iframeMockNotice')}</p>
                        </div>
                    )}

                    <button
                        type="button"
                        className="motif-btn motif-btn-dark product-add"
                        disabled={submitting || (isLianLian && !sdkReady)}
                        onClick={handleSubmitPayment}
                    >
                        {submitting
                            ? t('payment.btnCompleting')
                            : t('payment.iframeBtnPay', {
                                price: Number(order.totalPrice || 0).toFixed(2)
                            })}
                        <span>↗</span>
                    </button>

                    <p className="embedded-security-note">{t('payment.iframeSecurityNote')}</p>
                </section>

                <aside className="embedded-summary-box">
                    <h2>{t('account.orderDetailTitle')}</h2>
                    {previewUrl && (
                        <div className="payment-order-preview">
                            <img src={previewUrl} alt={order.orderNo} />
                        </div>
                    )}

                    <dl className="payment-summary-list">
                        <div>
                            <dt>{t('payment.orderNoLabel')}</dt>
                            <dd>{order.orderNo}</dd>
                        </div>
                        <div>
                            <dt>{t('payment.recipientLabel')}</dt>
                            <dd>{[order.name, order.phone, order.address].filter(Boolean).join(' · ')}</dd>
                        </div>
                    </dl>

                    {Array.isArray(order.items) && order.items.length > 0 && (
                        <div className="payment-items">
                            {order.items.map(item => (
                                <div key={item.productId} className="payment-item-row">
                                    <span>{item.productName} × {item.quantity}</span>
                                    <strong>¥{(Number(item.unitPrice || 0) * Number(item.quantity || 0)).toFixed(2)}</strong>
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="embedded-total-row">
                        <span>{t('payment.amountLabel')}</span>
                        <b>¥{Number(order.totalPrice || 0).toFixed(2)}</b>
                    </div>
                </aside>
            </div>
        </div>
    )
}
