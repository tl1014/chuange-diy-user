import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import request from '../utils/request'
import { API_ENDPOINTS } from '../config/api'
import { productSizeLabel } from '../utils/braceletGeometry'
import { useI18n } from '../i18n/I18nContext'
import '../styles/home.css'

export default function HomePage({ onPickProductToDiy }) {
    const { lang, t } = useI18n()
    const navigate = useNavigate()
    const [featured, setFeatured] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        let active = true
        request
            .get(API_ENDPOINTS.PRODUCTS, { params: { page: 0, size: 8 } })
            .then(res => {
                if (!active) return
                const list = Array.isArray(res.data?.content) ? res.data.content : []
                setFeatured(list)
            })
            .catch(() => {
                if (!active) return
                setFeatured([])
            })
            .finally(() => {
                if (active) setLoading(false)
            })
        return () => {
            active = false
        }
    }, [])

    return (
        <div className="home-page">
            {/* 品牌主视觉：深色胡桃底托出半透明冰玉 Motif Logo */}
            <section className="home-hero">
                <div className="home-hero-brand">
                    <img
                        src="/brand/motif-logo.svg"
                        alt="Motif"
                        className="home-hero-logo"
                    />
                </div>
                <div className="home-hero-copy">
                    <span className="home-eyebrow">{t('home.heroEyebrow')}</span>
                    <h1>{t('home.heroTitle')}</h1>
                    <p>{t('home.heroSubtitle')}</p>
                    <div className="home-hero-actions">
                        <button
                            type="button"
                            className="home-btn-primary"
                            onClick={() => navigate('/diy')}
                        >
                            {t('home.btnStartDiy')}
                        </button>
                        <button
                            type="button"
                            className="home-btn-ghost"
                            onClick={() => navigate('/five-elements')}
                        >
                            {t('home.btnFiveElements')}
                        </button>
                    </div>
                </div>
            </section>

            {/* 2×2 四宫格核心入口（对应草图顶部 2×2 区块） */}
            <section className="home-section" aria-label={t('home.quadAria')}>
                <div className="home-quad-grid">
                    <button
                        type="button"
                        className="home-quad-card quad-diy"
                        onClick={() => navigate('/diy')}
                    >
                        <span className="quad-index">01</span>
                        <div className="quad-content">
                            <h2>{t('home.quad.diyTitle')}</h2>
                            <p>{t('home.quad.diyDesc')}</p>
                        </div>
                        <span className="quad-arrow" aria-hidden="true">→</span>
                    </button>

                    <button
                        type="button"
                        className="home-quad-card quad-five"
                        onClick={() => navigate('/five-elements')}
                    >
                        <span className="quad-index">02</span>
                        <div className="quad-content">
                            <h2>{t('home.quad.fiveTitle')}</h2>
                            <p>{t('home.quad.fiveDesc')}</p>
                        </div>
                        <span className="quad-arrow" aria-hidden="true">→</span>
                    </button>

                    <button
                        type="button"
                        className="home-quad-card quad-community"
                        onClick={() => navigate('/community')}
                    >
                        <span className="quad-index">03</span>
                        <div className="quad-content">
                            <h2>{t('home.quad.communityTitle')}</h2>
                            <p>{t('home.quad.communityDesc')}</p>
                        </div>
                        <span className="quad-arrow" aria-hidden="true">→</span>
                    </button>

                    <button
                        type="button"
                        className="home-quad-card quad-atelier"
                        onClick={() => navigate('/account?tab=designs')}
                    >
                        <span className="quad-index">04</span>
                        <div className="quad-content">
                            <h2>{t('home.quad.atelierTitle')}</h2>
                            <p>{t('home.quad.atelierDesc')}</p>
                        </div>
                        <span className="quad-arrow" aria-hidden="true">→</span>
                    </button>
                </div>
            </section>

            {/* 精选商品展示（对应草图中间“商品”区块） */}
            <section className="home-section" id="featured-products">
                <div className="home-section-head">
                    <div>
                        <span className="home-section-eyebrow">{t('home.productsEyebrow')}</span>
                        <h2>{t('home.productsTitle')}</h2>
                        <p>{t('home.productsSubtitle')}</p>
                    </div>
                    <button
                        type="button"
                        className="home-link-action"
                        onClick={() => navigate('/diy')}
                    >
                        {t('home.btnExploreAll')} →
                    </button>
                </div>

                {loading ? (
                    <div className="home-products-empty">{t('catalog.loading')}</div>
                ) : !featured.length ? (
                    <div className="home-products-empty">{t('home.productsEmpty')}</div>
                ) : (
                    <div className="home-products-grid">
                        {featured.map(product => {
                            const displayName = lang === 'en' && product.nameEn ? product.nameEn : product.name
                            const elLabel = product.elementType
                                ? t(`elements.${product.elementType}`)
                                : t('catalog.unclassified')
                            return (
                                <article
                                    key={product.id}
                                    className="home-product-card"
                                    onClick={() => onPickProductToDiy?.(product)}
                                    role="button"
                                    tabIndex={0}
                                    onKeyDown={e => {
                                        if (e.key === 'Enter' || e.key === ' ') {
                                            e.preventDefault()
                                            onPickProductToDiy?.(product)
                                        }
                                    }}
                                >
                                    <div className="home-product-photo">
                                        {product.imageUrl ? (
                                            <img src={product.imageUrl} alt={displayName} loading="lazy" />
                                        ) : (
                                            <span>{elLabel}</span>
                                        )}
                                        <small>{t('catalog.elementBadge', { el: elLabel })}</small>
                                    </div>
                                    <div className="home-product-body">
                                        <b>{displayName}</b>
                                        <small>{productSizeLabel(product, lang)} · {product.weight || 0}g</small>
                                        <div className="home-product-foot">
                                            <strong>¥{Number(product.price || 0).toFixed(2)}</strong>
                                            <span>{t('home.btnTryInDiy')}</span>
                                        </div>
                                    </div>
                                </article>
                            )
                        })}
                    </div>
                )}
            </section>

            {/* 上线以后的私人定制（对应草图底部区块） */}
            <section className="home-section">
                <div className="home-bespoke-banner">
                    <div className="home-bespoke-mark" aria-hidden="true">
                        <img src="/brand/motif-mark.svg" alt="" />
                    </div>
                    <div className="home-bespoke-body">
                        <div className="home-bespoke-badge">{t('home.bespokeBadge')}</div>
                        <h2>{t('home.bespokeTitle')}</h2>
                        <p>{t('home.bespokeDesc')}</p>
                        <ul className="home-bespoke-points">
                            <li>{t('home.bespokePoint1')}</li>
                            <li>{t('home.bespokePoint2')}</li>
                            <li>{t('home.bespokePoint3')}</li>
                        </ul>
                    </div>
                    <div className="home-bespoke-cta">
                        <button
                            type="button"
                            className="home-btn-primary"
                            onClick={() => navigate('/diy')}
                        >
                            {t('home.btnTryDiyNow')}
                        </button>
                    </div>
                </div>
            </section>
        </div>
    )
}
