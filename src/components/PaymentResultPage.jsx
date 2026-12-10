import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import request, { getErrorMessage } from '../utils/request'
import { API_ENDPOINTS } from '../config/api'
import { useI18n } from '../i18n/I18nContext'
import '../styles/payment.css'

export default function PaymentResultPage({ onNotify, onOrderPaid }) {
    const { t } = useI18n()
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()
    const orderId = searchParams.get('orderId')
    const providerParam = (searchParams.get('provider') || '').toUpperCase()
    const isMockCheckout = searchParams.get('mockCheckout') === '1'

    const [order, setOrder] = useState(null)
    const [loaded, setLoaded] = useState(() => !orderId)
    const [syncing, setSyncing] = useState(false)
    const [completingMock, setCompletingMock] = useState(false)

    const fetchStatus = useCallback(async (showSpinner = true) => {
        if (!orderId) return
        if (showSpinner) setSyncing(true)
        try {
            const res = await request.get(API_ENDPOINTS.PAYMENT_STATUS(orderId))
            setOrder(res.data || null)
            if (res.data?.status === 'PAID') {
                onOrderPaid?.()
            }
        } catch (err) {
            onNotify?.(getErrorMessage(err, t('messages.requestFailed'), t))
        } finally {
            setLoaded(true)
            setSyncing(false)
        }
    }, [orderId, onNotify, onOrderPaid, t])

    useEffect(() => {
        if (!orderId) return
        let active = true
        request
            .get(API_ENDPOINTS.PAYMENT_STATUS(orderId))
            .then(res => {
                if (!active) return
                setOrder(res.data || null)
                if (res.data?.status === 'PAID') {
                    onOrderPaid?.()
                }
                setLoaded(true)
            })
            .catch(err => {
                if (!active) return
                onNotify?.(getErrorMessage(err, t('messages.requestFailed'), t))
                setLoaded(true)
            })
        return () => {
            active = false
        }
    }, [orderId, onNotify, onOrderPaid, t])

    async function handleCompleteMock() {
        if (!orderId || completingMock) return
        setCompletingMock(true)
        try {
            const res = await request.post(API_ENDPOINTS.PAYMENT_MOCK_COMPLETE(orderId))
            setOrder(res.data || null)
            onNotify?.(t('payment.mockPaidSuccess'))
            onOrderPaid?.()
        } catch (err) {
            onNotify?.(getErrorMessage(err, t('messages.requestFailed'), t))
        } finally {
            setCompletingMock(false)
        }
    }

    async function handleRetryCheckout() {
        if (!orderId) return
        try {
            const res = await request.post(API_ENDPOINTS.PAYMENT_CHECKOUT(orderId))
            const checkoutUrl = res.data?.checkoutUrl
            if (checkoutUrl) {
                window.location.assign(checkoutUrl)
            }
        } catch (err) {
            onNotify?.(getErrorMessage(err, t('messages.requestFailed'), t))
        }
    }

    if (!orderId) {
        return (
            <div className="payment-page">
                <div className="payment-card">
                    <span className="payment-eyebrow">{t('payment.eyebrow')}</span>
                    <p>{t('payment.missingOrderId')}</p>
                    <div className="payment-actions">
                        <button type="button" className="payment-primary-btn" onClick={() => navigate('/account?tab=orders')}>
                            {t('payment.btnViewOrders')}
                        </button>
                    </div>
                </div>
            </div>
        )
    }

    if (!loaded) {
        return (
            <div className="payment-page">
                <div className="payment-card">
                    <span className="payment-eyebrow">{t('payment.eyebrow')}</span>
                    <p>{t('catalog.loading')}</p>
                </div>
            </div>
        )
    }

    const status = order?.status || 'PENDING'
    const provider = (order?.paymentProvider || providerParam || 'MOCK').toUpperCase()
    const isPaid = status === 'PAID'
    const isCancelled = status === 'CANCELLED'
    const showMockAction = !isPaid && !isCancelled && (provider === 'MOCK' || isMockCheckout)

    const title = isPaid
        ? t('payment.titlePaid')
        : isCancelled
            ? t('payment.titleCancelled')
            : t('payment.titlePending')

    const subtitle = isPaid
        ? t('payment.subtitlePaid')
        : showMockAction
            ? t('payment.subtitleMock')
            : t('payment.subtitlePending')

    return (
        <div className="payment-page">
            <section className="payment-card">
                <span className="payment-eyebrow">{t('payment.eyebrow')}</span>
                <div className={`payment-status-pill status-${status.toLowerCase()}`}>{status}</div>
                <h1>{title}</h1>
                <p className="payment-subtitle">{subtitle}</p>

                {(order?.designImageUrl || order?.items?.[0]?.imageUrl) && (
                    <div className="payment-order-preview">
                        <img
                            src={order.designImageUrl || order.items?.[0]?.imageUrl}
                            alt={order.orderNo}
                        />
                    </div>
                )}

                {order && (
                    <dl className="payment-summary-list">
                        <div>
                            <dt>{t('payment.orderNoLabel')}</dt>
                            <dd>{order.orderNo}</dd>
                        </div>
                        <div>
                            <dt>{t('payment.providerLabel')}</dt>
                            <dd>{provider}</dd>
                        </div>
                        <div>
                            <dt>{t('payment.amountLabel')}</dt>
                            <dd>
                                <strong>¥{Number(order.totalPrice || 0).toFixed(2)}</strong>
                            </dd>
                        </div>
                        <div>
                            <dt>{t('payment.recipientLabel')}</dt>
                            <dd>{[order.name, order.phone, order.address].filter(Boolean).join(' · ')}</dd>
                        </div>
                    </dl>
                )}

                {Array.isArray(order?.items) && order.items.length > 0 && (
                    <div className="payment-items">
                        {order.items.map(item => (
                            <div key={item.productId} className="payment-item-row">
                                <span>{item.productName} × {item.quantity}</span>
                                <strong>¥{(Number(item.unitPrice || 0) * Number(item.quantity || 0)).toFixed(2)}</strong>
                            </div>
                        ))}
                    </div>
                )}

                <div className="payment-actions">
                    {showMockAction && (
                        <button
                            type="button"
                            className="payment-primary-btn"
                            disabled={completingMock}
                            onClick={handleCompleteMock}
                        >
                            {completingMock ? t('payment.btnCompleting') : t('payment.btnCompleteMock')}
                        </button>
                    )}

                    {!isPaid && !isCancelled && !showMockAction && (
                        <>
                            <button
                                type="button"
                                className="payment-primary-btn"
                                disabled={syncing}
                                onClick={() => fetchStatus(true)}
                            >
                                {syncing ? t('payment.btnRefreshing') : t('payment.btnRefreshStatus')}
                            </button>
                            <button
                                type="button"
                                className="payment-secondary-btn"
                                onClick={handleRetryCheckout}
                            >
                                {t('payment.btnGoCheckout')}
                            </button>
                        </>
                    )}

                    <button
                        type="button"
                        className={isPaid ? 'payment-primary-btn' : 'payment-secondary-btn'}
                        onClick={() => navigate('/account?tab=orders')}
                    >
                        {t('payment.btnViewOrders')}
                    </button>
                    <button
                        type="button"
                        className="payment-secondary-btn"
                        onClick={() => navigate('/diy')}
                    >
                        {t('payment.btnBackDiy')}
                    </button>
                </div>
            </section>
        </div>
    )
}
