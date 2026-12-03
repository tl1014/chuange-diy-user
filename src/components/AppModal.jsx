import { useEffect } from 'react'
import { useI18n } from '../i18n/I18nContext'
import '../styles/modal.css'

export default function AppModal({
                                     open,
                                     title,
                                     message,
                                     children,
                                     confirmText,
                                     cancelText,
                                     showCancel = true,
                                     tone = 'default',
                                     busy = false,
                                     onConfirm,
                                     onCancel
                                 }) {
    const { t } = useI18n()

    useEffect(() => {
        if (!open) return
        function handleKeyDown(event) {
            if (event.key === 'Escape' && !busy) {
                onCancel?.()
            }
        }
        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [open, busy, onCancel])

    if (!open) return null

    const resolvedConfirmText = confirmText || t('common.confirm')
    const resolvedCancelText = cancelText || t('common.cancel')

    return (
        <div
            className="app-modal-mask"
            onClick={e => {
                if (e.target === e.currentTarget && !busy) {
                    onCancel?.()
                }
            }}
        >
            <section
                className="app-modal-panel"
                role="dialog"
                aria-modal="true"
                aria-labelledby="app-modal-title"
            >
                <button
                    type="button"
                    className="app-modal-close"
                    aria-label={t('common.close')}
                    disabled={busy}
                    onClick={onCancel}
                >
                    ×
                </button>

                {title && <h2 id="app-modal-title">{title}</h2>}
                {message && <p className="app-modal-message">{message}</p>}
                {children && <div className="app-modal-body">{children}</div>}

                <div className={`app-modal-actions${showCancel ? '' : ' single'}`}>
                    {showCancel && (
                        <button
                            type="button"
                            className="app-modal-btn secondary"
                            disabled={busy}
                            onClick={onCancel}
                        >
                            {resolvedCancelText}
                        </button>
                    )}
                    <button
                        type="button"
                        className={`app-modal-btn primary${tone === 'danger' ? ' danger' : ''}`}
                        disabled={busy}
                        onClick={onConfirm}
                    >
                        {resolvedConfirmText}
                    </button>
                </div>
            </section>
        </div>
    )
}
