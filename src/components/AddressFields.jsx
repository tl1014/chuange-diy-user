import { useMemo } from 'react'
import { buildCountryList } from '../utils/addressUtils'
import { useI18n } from '../i18n/I18nContext'

export default function AddressFields({
                                          value,
                                          errors = {},
                                          disabled = false,
                                          onChange
                                      }) {
    const { lang, t } = useI18n()
    const countryOptions = useMemo(() => buildCountryList(lang), [lang])

    function handleFieldChange(field, nextVal) {
        onChange?.(field, nextVal)
    }

    return (
        <div className="address-fields-group">
            <label className={errors.countryCode ? 'has-error' : ''}>
                <span>{t('account.labelCountryRegion')}</span>
                <select
                    value={value.countryCode || ''}
                    disabled={disabled}
                    onChange={e => handleFieldChange('countryCode', e.target.value)}
                >
                    <option value="">{t('account.placeholderCountryRegion')}</option>
                    {countryOptions.map(c => (
                        <option key={c.code} value={c.code}>
                            {c.label}
                        </option>
                    ))}
                </select>
                {errors.countryCode && <small className="field-error-text">{errors.countryCode}</small>}
            </label>

            <label className={errors.addressLine1 ? 'has-error' : ''}>
                <span>{t('account.labelAddressLine1')}</span>
                <input
                    type="text"
                    value={value.addressLine1 || ''}
                    disabled={disabled}
                    maxLength={120}
                    placeholder={t('account.placeholderAddressLine1')}
                    onChange={e => handleFieldChange('addressLine1', e.target.value)}
                />
                {errors.addressLine1 && <small className="field-error-text">{errors.addressLine1}</small>}
            </label>

            <label className={errors.addressLine2 ? 'has-error' : ''}>
                <span>{t('account.labelAddressLine2')}</span>
                <input
                    type="text"
                    value={value.addressLine2 || ''}
                    disabled={disabled}
                    maxLength={120}
                    placeholder={t('account.placeholderAddressLine2')}
                    onChange={e => handleFieldChange('addressLine2', e.target.value)}
                />
                {errors.addressLine2 && <small className="field-error-text">{errors.addressLine2}</small>}
            </label>

            <div className="address-fields-row three">
                <label className={errors.city ? 'has-error' : ''}>
                    <span>{t('account.labelCity')}</span>
                    <input
                        type="text"
                        value={value.city || ''}
                        disabled={disabled}
                        maxLength={50}
                        placeholder={t('account.placeholderCity')}
                        onChange={e => handleFieldChange('city', e.target.value)}
                    />
                    {errors.city && <small className="field-error-text">{errors.city}</small>}
                </label>

                <label className={errors.provinceCode ? 'has-error' : ''}>
                    <span>{t('account.labelProvince')}</span>
                    <input
                        type="text"
                        value={value.provinceCode || ''}
                        disabled={disabled}
                        maxLength={20}
                        placeholder={t('account.placeholderProvince')}
                        onChange={e => handleFieldChange('provinceCode', e.target.value)}
                    />
                    {errors.provinceCode && <small className="field-error-text">{errors.provinceCode}</small>}
                </label>

                <label className={errors.postalCode ? 'has-error' : ''}>
                    <span>{t('account.labelPostalCode')}</span>
                    <input
                        type="text"
                        value={value.postalCode || ''}
                        disabled={disabled}
                        maxLength={20}
                        placeholder={t('account.placeholderPostalCode')}
                        onChange={e => handleFieldChange('postalCode', e.target.value)}
                    />
                    {errors.postalCode && <small className="field-error-text">{errors.postalCode}</small>}
                </label>
            </div>
        </div>
    )
}
