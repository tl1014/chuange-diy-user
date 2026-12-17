import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import request, { getErrorMessage } from '../utils/request'
import { API_ENDPOINTS } from '../config/api'
import { useI18n } from '../i18n/I18nContext'

export default function ProductDetailPage({ onBuyFinishedProduct, onNotify }) {
    const { id } = useParams()
    const { lang, t } = useI18n()
    const [product, setProduct] = useState(null)
    const [related, setRelated] = useState([])
    const [loadedId, setLoadedId] = useState(null)
    const [quantity, setQuantity] = useState(1)

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'auto' })
    }, [id])

    useEffect(() => {
        if (!id) return
        let active = true
        Promise.all([
            request.get(API_ENDPOINTS.PRODUCT_BY_ID(id)),
            request.get(API_ENDPOINTS.PRODUCTS, {
                params: { productType: 'FINISHED_PRODUCT', page: 0, size: 6 }
            })
        ])
            .then(([prodRes, relRes]) => {
                if (!active) return
                const item = prodRes.data || null
                setProduct(item)
                setQuantity(1)
                const list = Array.isArray(relRes.data?.content) ? relRes.data.content : []
                setRelated(list.filter(p => String(p.id) !== String(id)).slice(0, 3))
                setLoadedId(id)
            })
            .catch(err => {
                if (!active) return
                setProduct(null)
                setLoadedId(id)
                onNotify?.(getErrorMessage(err, t('messages.requestFailed'), t))
            })
        return () => {
            active = false
        }
    }, [id, onNotify, t])

    const loading = loadedId !== id

    if (loading) {
        return (
            <div className="motif-page section-shell" style={{ padding: '80px 0', textAlign: 'center' }}>
                <p style={{ color: 'var(--muted)' }}>{t('catalog.loading')}</p>
            </div>
        )
    }

    if (!product) {
        return (
            <div className="motif-page section-shell" style={{ padding: '80px 0', textAlign: 'center' }}>
                <p style={{ color: 'var(--muted)', marginBottom: 20 }}>{t('errors.code_1301')}</p>
                <Link className="motif-btn motif-btn-dark" to="/">
                    {t('motif.backToHome')} <span>↗</span>
                </Link>
            </div>
        )
    }

    const displayName = lang === 'en' && product.nameEn ? product.nameEn : product.name
    const stock = Number(product.stock ?? 0)
    const outOfStock = stock <= 0
    const maxQty = Math.max(1, Math.min(stock || 1, 99))

    return (
        <div className="motif-page">
            <div className="breadcrumbs section-shell">
                <Link to="/">{t('common.navHome')}</Link>
                <span>/</span>
                <Link to="/#editions">{t('motif.navEditions')}</Link>
                <span>/</span>
                <span>{displayName}</span>
            </div>

            <section className="product-detail section-shell">
                <div className="product-gallery">
                    <div className="product-main-image">
                        {product.imageUrl ? (
                            <img src={product.imageUrl} alt={displayName} />
                        ) : (
                            <span className="edition-placeholder">{product.categoryName || 'MOTIF'}</span>
                        )}
                    </div>
                </div>

                <div className="product-information">
                    <span className="motif-eyebrow">
                        {t('motif.editionsEyebrowShort')}
                        {product.categoryName ? ` / ${product.categoryName}` : ''}
                    </span>
                    <h1>{displayName}</h1>
                    <div className="product-price">¥{Number(product.price || 0).toFixed(2)}</div>
                    <p className="product-intro">
                        {product.description || t('home.productModal.defaultDesc')}
                    </p>

                    <div className="product-rule" />

                    <div className="product-option">
                        <span>{t('home.productModal.stockLabel')}</span>
                        <p>{outOfStock ? t('home.productModal.outOfStock') : stock}</p>
                    </div>

                    {Number(product.weight) > 0 && (
                        <div className="product-option">
                            <span>{t('home.productModal.weightLabel')}</span>
                            <p>{product.weight}g</p>
                        </div>
                    )}

                    {product.sku && (
                        <div className="product-option">
                            <span>SKU</span>
                            <p>{product.sku}</p>
                        </div>
                    )}

                    {!outOfStock && (
                        <div className="product-quantity">
                            <span>{t('home.productModal.quantityLabel')}</span>
                            <div className="quantity-control">
                                <button
                                    type="button"
                                    aria-label="Decrease quantity"
                                    disabled={quantity <= 1}
                                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                                >
                                    −
                                </button>
                                <output>{quantity}</output>
                                <button
                                    type="button"
                                    aria-label="Increase quantity"
                                    disabled={quantity >= maxQty}
                                    onClick={() => setQuantity(q => Math.min(maxQty, q + 1))}
                                >
                                    +
                                </button>
                            </div>
                        </div>
                    )}

                    <button
                        type="button"
                        className="motif-btn motif-btn-dark product-add"
                        disabled={outOfStock}
                        onClick={() => onBuyFinishedProduct?.(product, quantity)}
                    >
                        {outOfStock
                            ? t('home.productModal.outOfStock')
                            : t('home.productModal.btnBuyNow', {
                                price: (Number(product.price || 0) * quantity).toFixed(2)
                            })}
                        <span>↗</span>
                    </button>

                    <p className="product-shipping-note">{t('motif.productShippingNote')}</p>

                    <div className="product-accordions">
                        <details open>
                            <summary>{t('motif.accordionStory')}</summary>
                            <p>{product.description || t('motif.accordionStoryFallback')}</p>
                        </details>
                        <details>
                            <summary>{t('motif.accordionCare')}</summary>
                            <p>{t('motif.accordionCareBody')}</p>
                        </details>
                        <details>
                            <summary>{t('motif.accordionShipping')}</summary>
                            <p>{t('motif.accordionShippingBody')}</p>
                        </details>
                    </div>
                </div>
            </section>

            <section className="product-editorial">
                <div className="product-editorial-image">
                    <img
                        src={product.imageUrl || 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1400&q=85'}
                        alt={displayName}
                    />
                </div>
                <div className="product-editorial-copy">
                    <span className="motif-eyebrow">{t('motif.productEditorialEyebrow')}</span>
                    <h2>
                        {t('motif.productEditorialTitle1')}
                        <br />
                        <em>{t('motif.productEditorialTitle2')}</em>
                    </h2>
                    <p>{t('motif.productEditorialBody')}</p>
                    <Link to="/academy/eastern" className="under-link">
                        {t('motif.exploreFourAcademies')} <span>↗</span>
                    </Link>
                </div>
            </section>

            {related.length > 0 && (
                <section className="related-products section-shell">
                    <div className="academy-section-head">
                        <div>
                            <span className="motif-eyebrow">{t('motif.continueExploring')}</span>
                            <h2>{t('motif.youMayAlsoLike')}</h2>
                        </div>
                        <Link className="under-link" to="/#editions">
                            {t('motif.viewAllEditions')} <span>↗</span>
                        </Link>
                    </div>
                    <div className="related-grid">
                        {related.map(item => {
                            const relName = lang === 'en' && item.nameEn ? item.nameEn : item.name
                            return (
                                <Link key={item.id} className="related-card" to={`/product/${item.id}`}>
                                    {item.imageUrl ? (
                                        <img src={item.imageUrl} alt={relName} loading="lazy" />
                                    ) : (
                                        <div className="edition-image">
                                            <span className="edition-placeholder">{item.categoryName || 'MOTIF'}</span>
                                        </div>
                                    )}
                                    <div>
                                        <h3>{relName}</h3>
                                        <span>¥{Number(item.price || 0).toFixed(2)}</span>
                                    </div>
                                    <small>{item.categoryName || t('motif.editionsEyebrowShort')}</small>
                                </Link>
                            )
                        })}
                    </div>
                </section>
            )}
        </div>
    )
}
