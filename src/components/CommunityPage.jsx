import { useNavigate } from 'react-router-dom'
import { useI18n } from '../i18n/I18nContext'
import '../styles/home.css'

export default function CommunityPage() {
    const { t } = useI18n()
    const navigate = useNavigate()

    return (
        <div className="community-page">
            <section className="community-hero">
                <span className="home-section-eyebrow">{t('community.eyebrow')}</span>
                <h1>{t('community.title')}</h1>
                <p>{t('community.desc')}</p>
                <div className="community-hero-actions">
                    <button
                        type="button"
                        className="community-btn-dark"
                        onClick={() => navigate('/diy')}
                    >
                        {t('community.btnGoDiy')}
                    </button>
                    <button
                        type="button"
                        className="community-btn-light"
                        onClick={() => navigate('/account?tab=designs')}
                    >
                        {t('community.btnMyDesigns')}
                    </button>
                </div>
            </section>
        </div>
    )
}
