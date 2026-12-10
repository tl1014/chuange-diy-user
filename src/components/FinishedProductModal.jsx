import { useState } from 'react'
import { useI18n } from '../i18n/I18nContext'

function FinishedProductModalBody({ product, onClose, onBuyNow }) {
    const { lang, t } = useI18n()
    const stock = Number(product.stock ?? 0)
    const maxQty = Math.max(1, Math.min(stock || 1, 99))
    const [quantity, setQuantity] = useState(1)

    const displayName = lang === 'en' && product.nameEn ? product.nameEn : product.name
    const outOfStock = stock <= 0

    return (
        <div
            className="checkout-mask"
            onClick={e => {
                if (e.target === e.currentTarget) onClose?.()
            }}
        >
            <section className="finished-modal" role="dialog" aria-modal="true" aria-labelledby="finished-modal-title">
                <button
                    type="button"
                    className="checkout-close"
                    aria-label={t('common.close')}
                    onClick={onClose}
                >
                    ×
                </button>

                <div className="finished-modal-grid">
                    <div className="finished-modal-media">
                        {product.imageUrl ? (
                            <img src={product.imageUrl} alt={displayName} />
                        ) : (
                            <span>{product.categoryName || 'Motif'}</span>
                        )}
                    </div>

                    <div className="finished-modal-info">
                        {product.categoryName && (
                            <span className="finished-modal-tag">{product.categoryName}</span>
                        )}
                        <h2 id="finished-modal-title">{displayName}</h2>
                        <strong className="finished-modal-price">
                            ¥{Number(product.price || 0).toFixed(2)}
                        </strong>

                        <p className="finished-modal-desc">
                            {product.description || t('home.productModal.defaultDesc')}
                        </p>

                        <div className="finished-modal-meta">
                            <span>
                                {t('home.productModal.stockLabel')}:{' '}
                                <b>{outOfStock ? t('home.productModal.outOfStock') : stock}</b>
                            </span>
                            {Number(product.weight) > 0 && (
                                <span>
                                    {t('home.productModal.weightLabel')}: <b>{product.weight}g</b>
                                </span>
                            )}
                        </div>

                        {!outOfStock && (
                            <div className="finished-qty-row">
                                <span>{t('home.productModal.quantityLabel')}</span>
                                <div className="finished-qty-control">
                                    <button
                                        type="button"
                                        disabled={quantity <= 1}
                                        onClick={() => setQuantity(q => Math.max(1, q - 1))}
                                    >
                                        −
                                    </button>
                                    <b>{quantity}</b>
                                    <button
                                        type="button"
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
                            className="checkout-button"
                            disabled={outOfStock}
                            onClick={() => onBuyNow?.(product, quantity)}
                        >
                            {outOfStock
                                ? t('home.productModal.outOfStock')
                                : t('home.productModal.btnBuyNow', {
                                    price: (Number(product.price || 0) * quantity).toFixed(2)
                                })}
                        </button>
                    </div>
                </div>
            </section>
        </div>
    )
}

export default function FinishedProductModal({ product, onClose, onBuyNow }) {
    if (!product) return null
    return (
        <FinishedProductModalBody
            key={product.id}
            product={product}
            onClose={onClose}
            onBuyNow={onBuyNow}
        />
    )
}
