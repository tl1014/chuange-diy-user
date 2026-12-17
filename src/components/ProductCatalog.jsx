import { useMemo, useRef, useState } from 'react'
import { productSizeLabel } from '../utils/braceletGeometry'
import { useI18n } from '../i18n/I18nContext'

function buildPageNumbers(currentPage, totalPages) {
    if (totalPages <= 7) {
        return Array.from({ length: totalPages }, (_, i) => i + 1)
    }
    if (currentPage <= 3) {
        return [1, 2, 3, 4, 'ellipsis-right', totalPages]
    }
    if (currentPage >= totalPages - 2) {
        return [1, 'ellipsis-left', totalPages - 3, totalPages - 2, totalPages - 1, totalPages]
    }
    return [1, 'ellipsis-left', currentPage - 1, currentPage, currentPage + 1, 'ellipsis-right', totalPages]
}

export default function ProductCatalog({
                                           categories,
                                           products,
                                           loading,
                                           page,
                                           totalElements,
                                           totalPages,
                                           categoryId,
                                           activeMainCategory,
                                           keyword,
                                           fiveRecommendation,
                                           onSelectMainCategory,
                                           onSelectSubCategory,
                                           onSelectAllSubCategories,
                                           onKeywordChange,
                                           onPageChange,
                                           onClearFiveRecommendation,
                                           onAddProduct,
                                           onProductImageLoad
                                       }) {
    const { lang, t } = useI18n()
    const [failedImages, setFailedImages] = useState({})
    const [selectedVariantMap, setSelectedVariantMap] = useState({})
    const resultsRef = useRef(null)

    const safeTotalPages = Math.max(1, Number(totalPages || 0))
    const safePage = Math.min(Math.max(1, Number(page || 1)), safeTotalPages)
    const displayTotal = Number(totalElements || 0)
    const pageItems = useMemo(
        () => buildPageNumbers(safePage, safeTotalPages),
        [safePage, safeTotalPages]
    )

    const mainCategories = useMemo(
        () =>
            categories
                .filter(item => item.code !== 'ALL' && item.code !== 'EDITIONS' && item.parentId == null)
                .sort(
                    (a, b) =>
                        Number(a.sortNo || 0) - Number(b.sortNo || 0) ||
                        Number(a.id) - Number(b.id)
                ),
        [categories]
    )

    const subCategories = useMemo(() => {
        if (!activeMainCategory) return []
        return categories
            .filter(item => item.code !== 'ALL' && item.parentId === activeMainCategory)
            .sort(
                (a, b) =>
                    Number(a.sortNo || 0) - Number(b.sortNo || 0) ||
                    Number(a.id) - Number(b.id)
            )
    }, [categories, activeMainCategory])

    function changePage(next) {
        const target = Math.min(safeTotalPages, Math.max(1, Number(next) || 1))
        if (target === safePage) return
        onPageChange?.(target)
        resultsRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
    }

    const recommendedElementLabels = (fiveRecommendation?.targetKeys || [])
        .map(key => t(`elements.${key}`))
        .join(lang === 'en' ? ', ' : '、')

    return (
        <section className="catalog">
            <div className="catalog-head">
                <div>
                    <h2>{t('catalog.title')}</h2>
                    {fiveRecommendation ? (
                        <p>{t('catalog.filteredHint', { elements: recommendedElementLabels })}</p>
                    ) : (
                        <p>{t('catalog.defaultHint')}</p>
                    )}
                </div>

                <div className="catalog-count">
                    <span>{t('catalog.count', { count: displayTotal })}</span>
                    {fiveRecommendation && (
                        <button
                            type="button"
                            className="clear-element-filter"
                            onClick={onClearFiveRecommendation}
                        >
                            {t('catalog.btnShowAll')}
                        </button>
                    )}
                </div>
            </div>

            <div className="category-browser">
                <nav className="main-category-nav" aria-label={t('catalog.mainCatAria')}>
                    <button
                        type="button"
                        className={!activeMainCategory ? 'active' : ''}
                        onClick={() => onSelectMainCategory(null)}
                    >
                        {t('common.all')}
                    </button>

                    {mainCategories.map(category => (
                        <button
                            type="button"
                            key={category.id}
                            className={activeMainCategory === category.id ? 'active' : ''}
                            onClick={() => onSelectMainCategory(category)}
                        >
                            {lang === 'en' && category.nameEn ? category.nameEn : category.name}
                        </button>
                    ))}
                </nav>

                <div
                    className={`catalog-content${
                        activeMainCategory && subCategories.length ? ' has-sub-categories' : ''
                    }`}
                >
                    {activeMainCategory && subCategories.length > 0 && (
                        <aside className="sub-category-nav" aria-label={t('catalog.subCatAria')}>
                            <button
                                type="button"
                                className={categoryId === activeMainCategory ? 'active' : ''}
                                onClick={onSelectAllSubCategories}
                            >
                                {t('common.all')}
                            </button>

                            {subCategories.map(category => (
                                <button
                                    type="button"
                                    key={category.id}
                                    className={categoryId === category.id ? 'active' : ''}
                                    onClick={() => onSelectSubCategory(category)}
                                >
                                    {lang === 'en' && category.nameEn ? category.nameEn : category.name}
                                </button>
                            ))}
                        </aside>
                    )}

                    <div ref={resultsRef} className="catalog-results">
                        <div className="catalog-search">
                            <div className="search-box">
                                <span aria-hidden="true">⌕</span>
                                <input
                                    value={keyword}
                                    placeholder={t('catalog.searchPlaceholder')}
                                    onChange={e => onKeywordChange(e.target.value)}
                                />
                                {keyword && (
                                    <button
                                        type="button"
                                        aria-label={t('catalog.clearSearchAria')}
                                        onClick={() => onKeywordChange('')}
                                    >
                                        ×
                                    </button>
                                )}
                            </div>
                        </div>

                        {loading ? (
                            <div className="empty">{t('catalog.loading')}</div>
                        ) : !products.length ? (
                            <div className="empty">
                                {fiveRecommendation
                                    ? t('catalog.emptyFiltered')
                                    : t('catalog.emptySearch')}
                            </div>
                        ) : (
                            <div className="products">
                                {products.map(product => {
                                    const groupKey = product.groupCode || `id-${product.id}`
                                    const variants = Array.isArray(product.variants) && product.variants.length > 0
                                        ? product.variants
                                        : [product]
                                    const pickedId = selectedVariantMap[groupKey]
                                    const activeVariant = variants.find(v => v.id === pickedId) || product
                                    const activeOutOfStock = Number(activeVariant.stock ?? 0) <= 0
                                    const allOutOfStock = variants.every(v => Number(v.stock ?? 0) <= 0)
                                    const isError = !!failedImages[activeVariant.id]
                                    const displayName =
                                        lang === 'en' && activeVariant.nameEn
                                            ? activeVariant.nameEn
                                            : activeVariant.name
                                    const elLabel = activeVariant.elementType
                                        ? t(`elements.${activeVariant.elementType}`)
                                        : t('catalog.unclassified')
                                    const handlePickAdd = () => {
                                        if (activeOutOfStock || allOutOfStock) return
                                        onAddProduct({ ...activeVariant, variants })
                                    }
                                    return (
                                        <article key={groupKey} className={allOutOfStock ? 'product-sold-out' : ''}>
                                            <div
                                                className={`photo${isError ? ' image-error' : ''}${activeOutOfStock ? ' disabled' : ''}`}
                                                role="button"
                                                tabIndex={activeOutOfStock ? -1 : 0}
                                                aria-disabled={activeOutOfStock}
                                                aria-label={t('catalog.photoAddAria', { name: displayName })}
                                                title={t('catalog.photoAddTitle', { name: displayName })}
                                                onClick={handlePickAdd}
                                                onKeyDown={e => {
                                                    if (e.key === 'Enter' || e.key === ' ') {
                                                        e.preventDefault()
                                                        handlePickAdd()
                                                    }
                                                }}
                                            >
                                                {activeVariant.imageUrl && !isError ? (
                                                    <img
                                                        src={activeVariant.imageUrl}
                                                        alt={displayName}
                                                        loading="lazy"
                                                        onLoad={e => onProductImageLoad(activeVariant, e)}
                                                        onError={() =>
                                                            setFailedImages(prev => ({ ...prev, [activeVariant.id]: true }))
                                                        }
                                                        draggable={false}
                                                    />
                                                ) : (
                                                    !isError && <span>{t('catalog.noImageAdd')}</span>
                                                )}

                                                <small>{t('catalog.elementBadge', { el: elLabel })}</small>
                                            </div>

                                            <b className="product-name">{displayName}</b>

                                            {variants.length > 1 ? (
                                                <div className="variant-size-row" role="group" aria-label={lang === 'en' ? 'Size options' : '尺寸选择'}>
                                                    {variants.map(v => {
                                                        const out = Number(v.stock ?? 0) <= 0
                                                        const isSel = v.id === activeVariant.id
                                                        const label = v.diameterMm ? `${Number(v.diameterMm)}mm` : productSizeLabel(v, lang)
                                                        return (
                                                            <button
                                                                key={v.id}
                                                                type="button"
                                                                disabled={out}
                                                                className={`variant-pill${isSel ? ' active' : ''}${out ? ' sold-out' : ''}`}
                                                                onClick={() =>
                                                                    setSelectedVariantMap(prev => ({ ...prev, [groupKey]: v.id }))
                                                                }
                                                                title={out ? (lang === 'en' ? 'Out of stock' : '缺货') : `${label} · $${Number(v.price || 0).toFixed(2)}`}
                                                            >
                                                                {label}
                                                            </button>
                                                        )
                                                    })}
                                                </div>
                                            ) : null}

                                            <small className="product-info">
                                                {productSizeLabel(activeVariant, lang)} · {activeVariant.weight || 0}g
                                            </small>

                                            <div className="buy">
                                                <strong>${Number(activeVariant.price).toFixed(2)}</strong>
                                                <button
                                                    type="button"
                                                    disabled={activeOutOfStock || allOutOfStock}
                                                    onClick={handlePickAdd}
                                                    aria-label={t('catalog.addAria', { name: displayName })}
                                                >
                                                    {activeOutOfStock || allOutOfStock
                                                        ? (lang === 'en' ? 'Sold Out' : '缺货')
                                                        : t('catalog.btnAdd')}
                                                </button>
                                            </div>
                                        </article>
                                    )
                                })}
                            </div>
                        )}

                        {safeTotalPages > 1 && (
                            <div className="catalog-pagination" aria-label={t('catalog.paginationAria')}>
                <span>
                  {t('catalog.paginationInfo', {
                      total: displayTotal,
                      page: safePage,
                      totalPages: safeTotalPages
                  })}
                </span>
                                <div className="pagination-actions">
                                    <button
                                        type="button"
                                        disabled={loading || safePage <= 1}
                                        onClick={() => changePage(1)}
                                    >
                                        {t('common.firstPage')}
                                    </button>
                                    <button
                                        type="button"
                                        disabled={loading || safePage <= 1}
                                        onClick={() => changePage(safePage - 1)}
                                    >
                                        {t('common.prevPage')}
                                    </button>
                                    {pageItems.map(item =>
                                        typeof item === 'number' ? (
                                            <button
                                                type="button"
                                                key={item}
                                                className={`page-num${item === safePage ? ' active' : ''}`}
                                                aria-label={t('catalog.pageNumberAria', { page: item })}
                                                aria-current={item === safePage ? 'page' : undefined}
                                                disabled={loading}
                                                onClick={() => changePage(item)}
                                            >
                                                {item}
                                            </button>
                                        ) : (
                                            <span key={item} className="pagination-ellipsis" aria-hidden="true">
                                                …
                                            </span>
                                        )
                                    )}
                                    <button
                                        type="button"
                                        disabled={loading || safePage >= safeTotalPages}
                                        onClick={() => changePage(safePage + 1)}
                                    >
                                        {t('common.nextPage')}
                                    </button>
                                    <button
                                        type="button"
                                        disabled={loading || safePage >= safeTotalPages}
                                        onClick={() => changePage(safeTotalPages)}
                                    >
                                        {t('common.lastPage')}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </section>
    )
}