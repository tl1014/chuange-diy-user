import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import request from '../utils/request'
import { API_ENDPOINTS } from '../config/api'
import { ACADEMIES_DATA, ACADEMY_KEYS } from '../data/academies'
import { useI18n } from '../i18n/I18nContext'

const FALLBACK_COMMUNITY_TILES = [
    {
        id: 'sample-1',
        title: '01 / FOREST NOTES',
        imageUrl: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=900&q=85'
    },
    {
        id: 'sample-2',
        title: '02 / MOONLIT PATH',
        imageUrl: 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=900&q=85'
    },
    {
        id: 'sample-3',
        title: '03 / COLOR STUDY',
        imageUrl: 'https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=900&q=85'
    },
    {
        id: 'sample-4',
        title: '04 / EARTH WHISPER',
        imageUrl: 'https://images.unsplash.com/photo-1611085583191-a3b181a88401?auto=format&fit=crop&w=900&q=85'
    }
]

export default function HomePage({ onBuyFinishedProduct }) {
    const { lang, t } = useI18n()
    const navigate = useNavigate()
    const [editions, setEditions] = useState([])
    const [editionsLoading, setEditionsLoading] = useState(true)
    const [communityPosts, setCommunityPosts] = useState([])

    useEffect(() => {
        let active = true
        request
            .get(API_ENDPOINTS.PRODUCTS, {
                params: { productType: 'FINISHED_PRODUCT', page: 0, size: 8 }
            })
            .then(res => {
                if (!active) return
                setEditions(Array.isArray(res.data?.content) ? res.data.content : [])
            })
            .catch(() => {
                if (active) setEditions([])
            })
            .finally(() => {
                if (active) setEditionsLoading(false)
            })

        request
            .get(API_ENDPOINTS.COMMUNITY_POSTS, { params: { page: 0, size: 4 } })
            .then(res => {
                if (!active) return
                const list = Array.isArray(res.data?.content) ? res.data.content : []
                setCommunityPosts(list)
            })
            .catch(() => {
                if (active) setCommunityPosts([])
            })

        return () => {
            active = false
        }
    }, [])

    const communityTiles = communityPosts.length
        ? communityPosts.slice(0, 4).map((p, idx) => ({
            id: p.id,
            to: `/community?postId=${p.id}`,
            title: `0${idx + 1} / ${p.title}`,
            imageUrl: p.imageUrl || FALLBACK_COMMUNITY_TILES[idx % 4].imageUrl
        }))
        : FALLBACK_COMMUNITY_TILES.map(item => ({ ...item, to: '/community' }))

    return (
        <div className="motif-page">
            {/* Editorial Hero Intro */}
            <section className="motif-intro section-shell">
                <div className="intro-ornate-wrap">
                    <img
                        src="/brand/motif-ornate-logo.png"
                        alt="MOTIF"
                        className="intro-ornate-logo"
                    />
                </div>
                <div className="intro-kicker">{t('motif.introKicker')}</div>
                <div className="intro-main">
                    <h1>
                        {t('motif.heroLine1')}
                        <br />
                        <em>{t('motif.heroLine2')}</em>
                    </h1>
                    <div className="intro-copy">
                        <p>{t('motif.heroCopy')}</p>
                        <a className="under-link" href="#academies">
                            {t('motif.exploreWorld')} <span>↗</span>
                        </a>
                    </div>
                </div>
                <div className="intro-note">{t('motif.heroNote')}</div>
            </section>

            {/* Four Academies 2×2 */}
            <section className="academies section-shell" id="academies">
                <div className="motif-section-heading">
                    <div>
                        <span className="motif-eyebrow">{t('motif.academiesEyebrow')}</span>
                        <h2>{t('motif.academiesHeading')}</h2>
                    </div>
                    <p>{t('motif.academiesDesc')}</p>
                </div>

                <div className="academy-grid">
                    {ACADEMY_KEYS.map(key => {
                        const item = ACADEMIES_DATA[key]
                        const copy = item[lang] || item.en
                        return (
                            <Link
                                key={key}
                                className={`academy-card ${item.cardClass}`}
                                to={`/academy/${key}`}
                            >
                                <img src={item.hero} alt={copy.plainTitle} loading="lazy" />
                                <div className="academy-overlay" />
                                <div className="academy-copy">
                                    <span className="academy-number">{copy.kicker}</span>
                                    <h3>
                                        {copy.titleLines[0]}
                                        <br />
                                        {copy.titleLines[1]}
                                    </h3>
                                    <p>{copy.shortDesc}</p>
                                    <span className="card-link">
                                        {t('motif.enterAcademy')} <b>↗</b>
                                    </span>
                                </div>
                                <span className="academy-index">{item.index}</span>
                            </Link>
                        )
                    })}
                </div>

                <div className="academy-foot">
                    <span>{t('motif.academyFootLeft')}</span>
                    <span>{t('motif.academyFootRight')}</span>
                </div>
            </section>

            {/* MOTIF Studio Feature Split */}
            <section className="studio-feature" id="studio-feature">
                <div className="studio-photo">
                    <img
                        src="https://images.unsplash.com/photo-1611085583191-a3b181a88401?auto=format&fit=crop&w=1800&q=85"
                        alt="MOTIF Studio"
                        loading="lazy"
                    />
                    <div className="photo-caption">{t('motif.studioPhotoCaption')}</div>
                </div>
                <div className="studio-content">
                    <span className="motif-eyebrow">{t('motif.studioEyebrow')}</span>
                    <h2>
                        {t('motif.studioHeading1')}
                        <br />
                        <em>{t('motif.studioHeading2')}</em>
                    </h2>
                    <p className="studio-lead">MOTIF STUDIO</p>
                    <p>{t('motif.studioDesc')}</p>
                    <Link className="motif-btn motif-btn-dark" to="/diy">
                        {t('motif.enterStudio')} <span>↗</span>
                    </Link>
                    <div className="studio-stamp">
                        YOUR
                        <br />
                        MATERIALS.
                        <br />
                        YOUR
                        <br />
                        IMAGINATION.
                    </div>
                </div>
            </section>

            {/* Two Ways to Create */}
            <section className="creation-paths section-shell">
                <div className="motif-section-heading">
                    <div>
                        <span className="motif-eyebrow">{t('motif.pathsEyebrow')}</span>
                        <h2>{t('motif.pathsHeading')}</h2>
                    </div>
                    <p>{t('motif.pathsDesc')}</p>
                </div>

                <div className="path-grid">
                    <Link className="path-card" to="/academy/eastern">
                        <div className="path-image">
                            <img
                                src="https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1000&q=85"
                                alt={t('motif.path1Title')}
                                loading="lazy"
                            />
                            <span>01</span>
                        </div>
                        <div className="path-info">
                            <div>
                                <span className="motif-eyebrow">{t('motif.path1Eyebrow')}</span>
                                <h3>{t('motif.path1Title')}</h3>
                                <p>{t('motif.path1Desc')}</p>
                            </div>
                            <span className="round-arrow">↗</span>
                        </div>
                        <div className="path-bottom">
                            {t('motif.path1Cta')} <span>↗</span>
                        </div>
                    </Link>

                    <Link className="path-card" to="/diy">
                        <div className="path-image">
                            <img
                                src="https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=1000&q=85"
                                alt={t('motif.path2Title')}
                                loading="lazy"
                            />
                            <span>02</span>
                        </div>
                        <div className="path-info">
                            <div>
                                <span className="motif-eyebrow">{t('motif.path2Eyebrow')}</span>
                                <h3>{t('motif.path2Title')}</h3>
                                <p>{t('motif.path2Desc')}</p>
                            </div>
                            <span className="round-arrow">↗</span>
                        </div>
                        <div className="path-bottom">
                            {t('motif.path2Cta')} <span>↗</span>
                        </div>
                    </Link>
                </div>
            </section>

            {/* MOTIF Editions — Live Finished Products */}
            <section className="editions section-shell" id="editions">
                <div className="motif-section-heading">
                    <div>
                        <span className="motif-eyebrow">{t('motif.editionsEyebrow')}</span>
                        <h2>{t('home.productsTitle')}</h2>
                    </div>
                    <div className="heading-action">
                        <p>{t('home.productsSubtitle')}</p>
                    </div>
                </div>

                {editionsLoading ? (
                    <div className="editions-empty">{t('catalog.loading')}</div>
                ) : !editions.length ? (
                    <div className="editions-empty">{t('home.productsEmpty')}</div>
                ) : (
                    <div className="editions-grid" id="product-grid">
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
                                            <span className="edition-placeholder">
                                                {product.categoryName || 'MOTIF'}
                                            </span>
                                        )}
                                        {product.categoryName && (
                                            <span className="edition-tag">{product.categoryName}</span>
                                        )}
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
                                            <p>{product.description || product.categoryName || 'MOTIF Editions'}</p>
                                            <Link className="product-view-link" to={`/product/${product.id}`}>
                                                {t('home.btnViewProduct')}
                                            </Link>
                                        </div>
                                        <strong>¥{Number(product.price || 0).toFixed(2)}</strong>
                                    </div>
                                </article>
                            )
                        })}
                    </div>
                )}
            </section>

            {/* Personal Discovery / Five Elements Feature */}
            <section className="consultation section-shell" id="consultation">
                <div className="consult-image">
                    <img
                        src="https://images.unsplash.com/photo-1455390582262-044cacab277a?auto=format&fit=crop&w=1200&q=85"
                        alt={t('motif.consultHeading1')}
                        loading="lazy"
                    />
                </div>
                <div className="consult-copy">
                    <span className="motif-eyebrow">{t('motif.consultEyebrow')}</span>
                    <h2>
                        {t('motif.consultHeading1')}
                        <br />
                        <em>{t('motif.consultHeading2')}</em>
                    </h2>
                    <p>{t('motif.consultDesc')}</p>
                    <Link className="under-link" to="/five-elements">
                        {t('motif.consultCta')} <span>↗</span>
                    </Link>
                </div>
            </section>

            {/* Live Community Showcase */}
            <section className="home-community section-shell" id="community">
                <div className="motif-section-heading">
                    <div>
                        <span className="motif-eyebrow">{t('motif.communityEyebrow')}</span>
                        <h2>{t('motif.communityHeading')}</h2>
                    </div>
                    <div className="heading-action">
                        <p>{t('motif.communityDesc')}</p>
                        <Link className="under-link" to="/community">
                            {t('motif.exploreCommunity')} <span>↗</span>
                        </Link>
                    </div>
                </div>

                <div className="home-community-grid">
                    {communityTiles.map((tile, idx) => (
                        <Link
                            key={tile.id}
                            to={tile.to}
                            className={`home-community-item${idx === 0 ? ' community-tall' : ''}`}
                        >
                            <img src={tile.imageUrl} alt={tile.title} loading="lazy" />
                            <span>{tile.title}</span>
                        </Link>
                    ))}
                </div>
            </section>

            {/* The MOTIF Journal */}
            <section className="journal section-shell">
                <div className="journal-head">
                    <div>
                        <span className="motif-eyebrow">{t('motif.journalEyebrow')}</span>
                        <h2>{t('motif.journalHeading')}</h2>
                    </div>
                    <p>{t('motif.journalDesc')}</p>
                </div>
                <div className="journal-grid">
                    <Link className="journal-card" to="/academy/earth">
                        <img
                            src="https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1000&q=85"
                            alt={t('motif.journal1Title')}
                            loading="lazy"
                        />
                        <span className="motif-eyebrow">{t('motif.journal1Tag')}</span>
                        <h3>{t('motif.journal1Title')}</h3>
                        <p>{t('motif.journal1Desc')}</p>
                        <span className="under-link">{t('motif.readStory')} ↗</span>
                    </Link>

                    <Link className="journal-card" to="/academy/eastern">
                        <img
                            src="https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=1000&q=85"
                            alt={t('motif.journal2Title')}
                            loading="lazy"
                        />
                        <span className="motif-eyebrow">{t('motif.journal2Tag')}</span>
                        <h3>{t('motif.journal2Title')}</h3>
                        <p>{t('motif.journal2Desc')}</p>
                        <span className="under-link">{t('motif.readStory')} ↗</span>
                    </Link>

                    <Link className="journal-card" to="/diy">
                        <img
                            src="https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1000&q=85"
                            alt={t('motif.journal3Title')}
                            loading="lazy"
                        />
                        <span className="motif-eyebrow">{t('motif.journal3Tag')}</span>
                        <h3>{t('motif.journal3Title')}</h3>
                        <p>{t('motif.journal3Desc')}</p>
                        <span className="under-link">{t('motif.readStory')} ↗</span>
                    </Link>
                </div>
            </section>

            {/* Closing Split */}
            <section className="closing" id="story">
                <div className="closing-image">
                    <img
                        src="https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1800&q=85"
                        alt="MOTIF"
                        loading="lazy"
                    />
                </div>
                <div className="closing-copy">
                    <img
                        src="/brand/motif-ornate-logo.png"
                        alt="MOTIF"
                        className="closing-ornate-logo"
                    />
                    <span className="motif-eyebrow">{t('motif.closingEyebrow')}</span>
                    <h2>
                        {t('motif.closingHeading1')}
                        <br />
                        <em>{t('motif.closingHeading2')}</em>
                    </h2>
                    <p>{t('motif.closingDesc')}</p>
                    <a className="motif-btn motif-btn-dark" href="#academies">
                        {t('motif.discoverMotif')} <span>↗</span>
                    </a>
                </div>
            </section>
        </div>
    )
}
