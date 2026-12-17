import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import request from '../utils/request'
import { API_ENDPOINTS } from '../config/api'
import { ACADEMIES_DATA, ACADEMY_KEYS } from '../data/academies'
import { useI18n } from '../i18n/I18nContext'

export default function AcademyPage({ onBuyFinishedProduct }) {
    const { slug } = useParams()
    const navigate = useNavigate()
    const { lang, t } = useI18n()
    const key = ACADEMY_KEYS.includes(slug) ? slug : 'eastern'
    const academy = ACADEMIES_DATA[key]
    const copy = academy[lang] || academy.en
    const [editionsState, setEditionsState] = useState({ key: null, items: [] })
    const editions = editionsState.key === key ? editionsState.items : []
    const editionsLoading = editionsState.key !== key

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'auto' })
    }, [key])

    useEffect(() => {
        let active = true
        request
            .get(API_ENDPOINTS.PRODUCTS, {
                params: { productType: 'FINISHED_PRODUCT', academyCode: key, page: 0, size: 12 }
            })
            .then(res => {
                if (!active) return
                setEditionsState({
                    key,
                    items: Array.isArray(res.data?.content) ? res.data.content : []
                })
            })
            .catch(() => {
                if (active) setEditionsState({ key, items: [] })
            })
        return () => {
            active = false
        }
    }, [key])

    return (
        <div className="motif-page">
            <section className="academy-hero-v2">
                <img src={academy.hero} alt={copy.plainTitle} />
                <div className="academy-hero-shade" />
                <div className="academy-hero-inner">
                    <div className="academy-hero-top">
                        <span>{copy.kicker}</span>
                        <span>{t('motif.academiesLabel')}</span>
                    </div>
                    <div className="academy-hero-title">
                        <h1>
                            {copy.titleLines[0]}
                            <br />
                            <em>{copy.titleLines[1]}</em>
                        </h1>
                        <div>
                            <p>{copy.description}</p>
                            <a className="motif-btn motif-btn-light" href="#academy-explore">
                                {t('motif.academyExploreWorld')} <span>↘</span>
                            </a>
                        </div>
                    </div>
                </div>
            </section>

            <div className="academy-switcher">
                {ACADEMY_KEYS.map(k => {
                    const itemCopy = ACADEMIES_DATA[k][lang] || ACADEMIES_DATA[k].en
                    return (
                        <Link
                            key={k}
                            to={`/academy/${k}`}
                            className={k === key ? 'active' : ''}
                        >
                            {itemCopy.switchLabel}
                        </Link>
                    )
                })}
            </div>

            <section className="academy-intro-v2 section-shell" id="academy-explore">
                <div className="academy-intro-heading">
                    <span className="motif-eyebrow">{t('motif.academyIntroEyebrow')}</span>
                    <h2>{copy.manifesto}</h2>
                </div>
                <div className="academy-intro-copy">
                    <p>{copy.story}</p>
                    <p>{copy.story2}</p>
                    <span className="academy-note">{t('motif.academyNote')}</span>
                </div>
            </section>

            <section className="academy-editorial section-shell">
                <div className="academy-editorial-image">
                    <img src={academy.editorialImage} alt={copy.editorialTitle} />
                </div>
                <div className="academy-editorial-copy">
                    <span className="motif-eyebrow">{copy.editorialKicker}</span>
                    <h2>{copy.editorialTitle}</h2>
                    <p>{copy.editorialCopy}</p>
                    <a className="under-link" href="#academy-collection">
                        {t('motif.academyDiscoverCollection')} <span>↘</span>
                    </a>
                </div>
            </section>

            <section className="academy-pillars">
                <div className="section-shell">
                    <div className="academy-section-head">
                        <div>
                            <span className="motif-eyebrow">{t('motif.academyCloserLook')}</span>
                            <h2>{copy.pillarsTitle}</h2>
                        </div>
                        <p>{copy.pillarsIntro}</p>
                    </div>
                    <div className="academy-pillar-grid">
                        {copy.pillars.map((pillar, i) => (
                            <article key={pillar[0]} className="academy-pillar">
                                <span>0{i + 1}</span>
                                <h3>{pillar[0]}</h3>
                                <b>{pillar[1]}</b>
                                <p>{pillar[2]}</p>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            <section className="editions section-shell" id="academy-editions">
                <div className="motif-section-heading">
                    <div>
                        <span className="motif-eyebrow">
                            {lang === 'en' ? `${copy.plainTitle.toUpperCase()} · EDITIONS` : `${copy.plainTitle} · 学院臻品`}
                        </span>
                        <h2>{lang === 'en' ? 'Academy Editions' : '学院限定成品'}</h2>
                    </div>
                    <p>
                        {lang === 'en'
                            ? `Finished signature pieces curated for ${copy.plainTitle}.`
                            : `专为「${copy.plainTitle}」打造的限定成品系列。`}
                    </p>
                </div>

                {editionsLoading ? (
                    <div className="editions-empty">{t('catalog.loading')}</div>
                ) : !editions.length ? (
                    <div className="editions-empty">{t('home.productsEmpty')}</div>
                ) : (
                    <div className="editions-grid">
                        {editions.map(product => {
                            const displayName = lang === 'en' && product.nameEn ? product.nameEn : product.name
                            const outOfStock = Number(product.stock ?? 0) <= 0
                            return (
                                <article key={product.id} className="edition-card">
                                    <button
                                        type="button"
                                        className="edition-image"
                                        onClick={() => navigate(`/product/${product.id}`)}
                                    >
                                        {product.imageUrl ? (
                                            <img src={product.imageUrl} alt={displayName} loading="lazy" />
                                        ) : (
                                            <span className="edition-placeholder">{copy.plainTitle}</span>
                                        )}
                                        <span className="edition-tag">{copy.plainTitle}</span>
                                        {!outOfStock && (
                                            <span
                                                className="edition-quick-add"
                                                onClick={e => {
                                                    e.stopPropagation()
                                                    onBuyFinishedProduct?.(product, 1)
                                                }}
                                            >
                                                ＋ {t('motif.quickBuy')}
                                            </span>
                                        )}
                                    </button>
                                    <div className="edition-meta">
                                        <div>
                                            <h3>
                                                <Link to={`/product/${product.id}`}>{displayName}</Link>
                                            </h3>
                                            <p>{product.description || copy.shortDesc}</p>
                                            <Link className="product-view-link" to={`/product/${product.id}`}>
                                                {t('home.btnViewProduct')}
                                            </Link>
                                        </div>
                                        <strong>${Number(product.price || 0).toFixed(2)}</strong>
                                    </div>
                                </article>
                            )
                        })}
                    </div>
                )}
            </section>

            <section className="academy-collection section-shell" id="academy-collection">
                <div className="academy-section-head">
                    <div>
                        <span className="motif-eyebrow">{t('motif.academyCurated')}</span>
                        <h2>{t('motif.academyMaterialsTitle')}</h2>
                    </div>
                    <p>{copy.collectionIntro}</p>
                </div>
                <div className="academy-material-grid">
                    {copy.materials.map((mat, i) => (
                        <article key={mat[0]} className="academy-material">
                            <img src={mat[1]} alt={mat[0]} loading="lazy" />
                            <div>
                                <span>0{i + 1}</span>
                                <h3>{mat[0]}</h3>
                            </div>
                        </article>
                    ))}
                </div>
                <div className="academy-collection-foot">
                    <p>{t('motif.academyStoneVariationNote')}</p>
                    <Link className="motif-btn motif-btn-dark" to="/#editions">
                        {t('motif.exploreEditions')} <span>↗</span>
                    </Link>
                </div>
            </section>

            <section className="academy-diy-feature">
                <div className="academy-diy-photo">
                    <img src={academy.diyImage} alt={copy.plainTitle} />
                </div>
                <div className="academy-diy-copy">
                    <span className="motif-eyebrow">{t('motif.academyTakeHands')}</span>
                    <h2>
                        {t('motif.makeItYourOwnLine1')}
                        <br />
                        <em>{t('motif.makeItYourOwnLine2')}</em>
                    </h2>
                    <p>{copy.diyCopy}</p>
                    <div className="academy-diy-actions">
                        <Link className="motif-btn motif-btn-dark" to="/diy">
                            {t('motif.createWithAcademy')} <span>↗</span>
                        </Link>
                        {key === 'eastern' && (
                            <Link className="motif-btn motif-btn-light" to="/five-elements">
                                {t('common.navFive')} <span>↗</span>
                            </Link>
                        )}
                    </div>
                    <span className="academy-diy-caption">{t('motif.academyDiyCaption')}</span>
                </div>
            </section>

            <section className="academy-next section-shell">
                <div>
                    <span className="motif-eyebrow">{t('motif.keepExploring')}</span>
                    <h2>
                        {t('motif.fourWorldsLine1')}
                        <br />
                        <em>{t('motif.fourWorldsLine2')}</em>
                    </h2>
                </div>
                <div className="academy-next-links">
                    {ACADEMY_KEYS.map(k => {
                        const itemCopy = ACADEMIES_DATA[k][lang] || ACADEMIES_DATA[k].en
                        return (
                            <Link key={k} to={`/academy/${k}`}>
                                {itemCopy.plainTitle} <span>↗</span>
                            </Link>
                        )
                    })}
                    <Link to="/diy">
                        {t('motif.exploreOpenStudio')} <span>↗</span>
                    </Link>
                </div>
            </section>
        </div>
    )
}
