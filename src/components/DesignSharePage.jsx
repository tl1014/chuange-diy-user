import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import request, { getErrorMessage } from '../utils/request'
import { API_ENDPOINTS } from '../config/api'
import { productSizeLabel } from '../utils/braceletGeometry'
import { useI18n } from '../i18n/I18nContext'
import '../styles/share.css'

export default function DesignSharePage({ onLoadDesign, onNotify }) {
    const { shareCode } = useParams()
    const [searchParams] = useSearchParams()
    const navigate = useNavigate()
    const { lang, t } = useI18n()

    const [fetchState, setFetchState] = useState({ code: null, design: null, error: '' })

    const wristFromUrl = useMemo(() => {
        const raw = Number(searchParams.get('w'))
        if (Number.isFinite(raw) && raw >= 8 && raw <= 25) return raw
        return 16
    }, [searchParams])

    useEffect(() => {
        let active = true
        request
            .get(API_ENDPOINTS.DESIGN_SHARE(shareCode))
            .then(res => {
                if (!active) return
                setFetchState({ code: shareCode, design: res.data || null, error: '' })
            })
            .catch(err => {
                if (!active) return
                setFetchState({
                    code: shareCode,
                    design: null,
                    error: getErrorMessage(err, t('share.loadFailed'), t)
                })
            })
        return () => {
            active = false
        }
    }, [shareCode, t])

    const loading = fetchState.code !== shareCode
    const design = fetchState.code === shareCode ? fetchState.design : null
    const error = fetchState.code === shareCode ? fetchState.error : ''

    const groupedSummary = useMemo(() => {
        const items = Array.isArray(design?.items) ? design.items : []
        const map = new Map()
        for (const item of items) {
            const key = item.productId || item.id
            const cur = map.get(key) || {
                productId: key,
                name: item.name || `#${key}`,
                size: item.id ? productSizeLabel(item, lang) : '—',
                unitPrice: Number(item.price || 0),
                quantity: 0,
                available: item.available !== false && item.enabled !== false
            }
            cur.quantity += 1
            map.set(key, cur)
        }
        return [...map.values()]
    }, [design, lang])

    async function handleCopyLink() {
        const url = window.location.href
        try {
            await navigator.clipboard.writeText(url)
            onNotify?.(t('account.shareLinkCopied'))
        } catch {
            onNotify?.(url)
        }
    }

    if (loading) {
        return <div className="share-page"><div className="share-state">{t('catalog.loading')}</div></div>
    }

    if (error || !design) {
        return (
            <div className="share-page">
                <div className="share-state">
                    <p>{error || t('share.notFound')}</p>
                    <button type="button" className="share-primary-btn" onClick={() => navigate('/diy')}>
                        {t('auth.btnBackToDiy')}
                    </button>
                </div>
            </div>
        )
    }

    const totalCount = Array.isArray(design.items) ? design.items.length : 0

    return (
        <div className="share-page">
            <section className="share-card">
                <div className="share-preview">
                    {design.imageUrl ? (
                        <img src={design.imageUrl} alt={t('share.title')} />
                    ) : (
                        <div className="share-no-preview">{t('account.noPreview')}</div>
                    )}
                </div>

                <div className="share-info">
                    <span className="share-eyebrow">{t('share.eyebrow')}</span>
                    <h1>{t('share.title')}</h1>
                    <p className="share-meta">
                        {t('share.metaSummary', {
                            wrist: wristFromUrl.toFixed(1),
                            count: totalCount,
                            code: design.shareCode
                        })}
                    </p>

                    <div className="share-price">
                        <span>{t('board.statPriceLabel')}</span>
                        <b>${Number(design.totalPrice || 0).toFixed(2)}</b>
                    </div>

                    <div className="share-items">
                        <h3>{t('share.itemsTitle')}</h3>
                        {groupedSummary.map(row => (
                            <div key={row.productId} className="share-item-row">
                                <span>
                                    {row.name} <small>({row.size}) × {row.quantity}</small>
                                    {!row.available && <em className="share-unavailable">{t('share.unavailable')}</em>}
                                </span>
                                <strong>${(row.unitPrice * row.quantity).toFixed(2)}</strong>
                            </div>
                        ))}
                    </div>

                    <div className="share-actions">
                        <button
                            type="button"
                            className="share-primary-btn"
                            onClick={() => onLoadDesign?.({ ...design, wristCm: wristFromUrl })}
                        >
                            {t('share.btnImportToDiy')}
                        </button>
                        <button type="button" className="share-secondary-btn" onClick={handleCopyLink}>
                            {t('account.btnCopyShare')}
                        </button>
                    </div>
                </div>
            </section>
        </div>
    )
}
