import { useState } from 'react'
import { useI18n } from '../i18n/I18nContext'

export default function SaveDesignModal({
                                            open,
                                            selectedCount,
                                            totalPrice,
                                            submitting,
                                            onClose,
                                            onNotify,
                                            onConfirm
                                        }) {
    const { t } = useI18n()
    const [title, setTitle] = useState('')

    if (!open) return null

    function handleSubmit() {
        if (submitting) return
        if (!selectedCount) {
            onNotify(t('messages.errNoAddFirst'))
            return
        }
        const trimmedTitle = title.trim() || t('messages.defaultDesignTitle')
        onConfirm({ title: trimmedTitle })
    }

    return (
        <div
            className="checkout-mask"
            onClick={e => {
                if (e.target === e.currentTarget && !submitting) onClose()
            }}
        >
            <section className="checkout-panel" role="dialog" aria-modal="true" aria-labelledby="save-title">
                <button
                    className="checkout-close"
                    type="button"
                    aria-label={t('common.close')}
                    disabled={submitting}
                    onClick={onClose}
                >
                    ×
                </button>
                <h2 id="save-title">{t('saveModal.title')}</h2>
                <p>{t('saveModal.descLoggedIn')}</p>
                <label>
                    {t('saveModal.labelTitle')}
                    <input
                        value={title}
                        onChange={e => setTitle(e.target.value)}
                        placeholder={t('saveModal.placeholderTitle')}
                        maxLength={100}
                    />
                </label>
                <div className="checkout-total">
                    <span>{t('saveModal.currentDesignLabel')}</span>
                    <b>{t('saveModal.currentDesignSummary', { count: selectedCount, price: totalPrice.toFixed(2) })}</b>
                </div>
                <button
                    type="button"
                    className="checkout-button"
                    disabled={submitting}
                    onClick={handleSubmit}
                >
                    {submitting ? t('saveModal.btnSaving') : t('saveModal.btnConfirm')}
                </button>
            </section>
        </div>
    )
}
