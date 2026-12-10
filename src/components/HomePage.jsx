import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import request from '../utils/request'
import { API_ENDPOINTS } from '../config/api'
import { useI18n } from '../i18n/I18nContext'
import FinishedProductModal from './FinishedProductModal'
import '../styles/home.css'

export default function HomePage({ onBuyFinishedProduct }) {
    const { lang, t } = useI18n()
    const navigate = useNavigate()
    const [featured, setFeatured] = useState([])
    const [loading, setLoading] = useState(true)
    const [activeProduct, setActiveProduct] = useState(null)

    useEffect(() => {
        let active = true
        request
            .get(API_ENDPOINTS.PRODUCTS, {
                params: { productType: 'FINISHED_PRODUCT', page: 0, size: 8 }
            })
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

            {/* 精选成品展示（独立上架的成品单品，可直接下单，不进 DIY 画板） */}
            <section className="home-section" id="featured-products">
                <div className="home-section-head">
                    <div>
                        <span className="home-section-eyebrow">{t('home.productsEyebrow')}</span>
                        <h2>{t('home.productsTitle')}</h2>
                        <p>{t('home.productsSubtitle')}</p>
                    </div>
                </div>

                {loading ? (
                    <div className="home-products-empty">{t('catalog.loading')}</div>
                ) : !featured.length ? (
                    <div className="home-products-empty">{t('home.productsEmpty')}</div>
                ) : (
                    <div className="home-products-grid">
                        {featured.map(product => {
                            const displayName = lang === 'en' && product.nameEn ? product.nameEn : product.name
                            const badgeText = product.categoryName
                                || (product.elementType ? t(`elements.${product.elementType}`) : '')
                            return (
                                <article
                                    key={product.id}
                                    className="home-product-card"
                                    onClick={() => setActiveProduct(product)}
                                    role="button"
                                    tabIndex={0}
                                    onKeyDown={e => {
                                        if (e.key === 'Enter' || e.key === ' ') {
                                            e.preventDefault()
                                            setActiveProduct(product)
                                        }
                                    }}
                                >
                                    <div className="home-product-photo">
                                        {product.imageUrl ? (
                                            <img src={product.imageUrl} alt={displayName} loading="lazy" />
                                        ) : (
                                            <span>{badgeText || 'Motif'}</span>
                                        )}
                                        {badgeText && <small>{badgeText}</small>}
                                    </div>
                                    <div className="home-product-body">
                                        <b>{displayName}</b>
                                        <small className="home-product-summary">
                                            {product.description || t('home.productModal.defaultDesc')}
                                        </small>
                                        <div className="home-product-foot">
                                            <strong>¥{Number(product.price || 0).toFixed(2)}</strong>
                                            <span>{t('home.btnViewProduct')}</span>
                                        </div>
                                    </div>
                                </article>
                            )
                        })}
                    </div>
                )}
            </section>

            {/* 上线以后的私人定制（纯预告展示，不做预约表单） */}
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

            <FinishedProductModal
                product={activeProduct}
                onClose={() => setActiveProduct(null)}
                onBuyNow={(product, quantity) => {
                    setActiveProduct(null)
                    onBuyFinishedProduct?.(product, quantity)
                }}
            />
        </div>
    )
}
