import { useMemo, useState } from 'react'
import { isValidDisplayName, isValidPhoneNumber } from '../utils/validators'
import { formatAddressLines, validateAddressFields } from '../utils/addressUtils'
import { useI18n } from '../i18n/I18nContext'
import PhoneInput from './PhoneInput'
import AddressFields from './AddressFields'

function extractPhoneParts(item, fallbackUser) {
    const phoneObj = item?.phone?.number ? item.phone : fallbackUser?.phone
    return {
        countryCode: phoneObj?.countryCode || 'CN',
        dialCode: phoneObj?.dialCode || '86',
        number: phoneObj?.number || ''
    }
}

function extractAddressParts(item) {
    return {
        countryCode: item?.address?.countryCode || 'CN',
        addressLine1: item?.address?.addressLine1 || '',
        addressLine2: item?.address?.addressLine2 || '',
        city: item?.address?.city || '',
        provinceCode: item?.address?.provinceCode || '',
        postalCode: item?.address?.postalCode || ''
    }
}

function CheckoutModalBody({
                               user,
                               selectedCount,
                               selectedSummary,
                               totalPrice,
                               submitting,
                               onClose,
                               onNotify,
                               onConfirm
                           }) {
    const { t } = useI18n()
    const savedShipping = useMemo(
        () => (Array.isArray(user?.shippingAddresses) ? user.shippingAddresses : []),
        [user]
    )
    const defaultAddr = useMemo(
        () => savedShipping.find(a => a.isDefault) || savedShipping[0] || null,
        [savedShipping]
    )

    const [selectedAddressId, setSelectedAddressId] = useState(() => (defaultAddr ? String(defaultAddr.id) : ''))
    const [name, setName] = useState(() => defaultAddr?.recipientName || user?.name || '')
    const [phone, setPhone] = useState(() => extractPhoneParts(defaultAddr, user))
    const [addressFields, setAddressFields] = useState(() => extractAddressParts(defaultAddr))
    const [errors, setErrors] = useState({})

    const selectedSavedAddress = useMemo(
        () => (selectedAddressId ? savedShipping.find(a => String(a.id) === selectedAddressId) || null : null),
        [savedShipping, selectedAddressId]
    )
    const isUsingSaved = Boolean(selectedSavedAddress)

    const savedPreviewPhone = useMemo(() => {
        if (!selectedSavedAddress) return ''
        const p = extractPhoneParts(selectedSavedAddress, user)
        if (!p.number) return ''
        return p.dialCode ? `+${p.dialCode} ${p.number}` : p.number
    }, [selectedSavedAddress, user])

    function clearError(field) {
        setErrors(prev => {
            if (!prev[field]) return prev
            const next = { ...prev }
            delete next[field]
            return next
        })
    }

    function handleSelectSavedAddress(nextId) {
        setSelectedAddressId(nextId)
        setErrors({})
        if (!nextId) {
            setAddressFields({
                countryCode: 'CN',
                addressLine1: '',
                addressLine2: '',
                city: '',
                provinceCode: '',
                postalCode: ''
            })
            return
        }
        const picked = savedShipping.find(a => String(a.id) === nextId)
        if (!picked) return
        setName(picked.recipientName || user?.name || '')
        setPhone(extractPhoneParts(picked, user))
        setAddressFields(extractAddressParts(picked))
    }

    function handleAddressFieldChange(field, nextVal) {
        setAddressFields(prev => ({ ...prev, [field]: nextVal }))
        clearError(field)
    }

    function handleSubmit() {
        if (submitting) return
        const nextErrors = validateAddressFields(addressFields, t)
        const trimmedName = name.trim()
        if (!trimmedName) {
            nextErrors.name = t('messages.errRecipientRequired')
        } else if (!isValidDisplayName(trimmedName, false)) {
            nextErrors.name = t('errors.code_1009')
        }
        if (!phone.number.trim() || !isValidPhoneNumber(phone.number, phone.dialCode, false, phone.countryCode)) {
            nextErrors.phone = t('errors.code_1006')
        }

        setErrors(nextErrors)
        if (Object.keys(nextErrors).length > 0) {
            onNotify(t('auth.errors.fixHighlightedFields'))
            return
        }

        const cleanAddress = {
            countryCode: addressFields.countryCode.trim(),
            addressLine1: addressFields.addressLine1.trim(),
            addressLine2: addressFields.addressLine2.trim(),
            city: addressFields.city.trim(),
            provinceCode: addressFields.provinceCode.trim(),
            postalCode: addressFields.postalCode.trim()
        }
        const cleanPhone = {
            countryCode: phone.countryCode,
            dialCode: phone.dialCode,
            number: phone.number.trim()
        }
        const formattedPhone = cleanPhone.dialCode
            ? `+${cleanPhone.dialCode} ${cleanPhone.number}`
            : cleanPhone.number

        onConfirm({
            name: trimmedName,
            phone: formattedPhone,
            phoneDetail: cleanPhone,
            address: formatAddressLines(cleanAddress),
            shippingAddress: cleanAddress
        })
    }

    return (
        <div
            className="checkout-mask"
            onClick={e => {
                if (e.target === e.currentTarget && !submitting) onClose()
            }}
        >
            <section className="checkout-panel checkout-panel-wide" role="dialog" aria-modal="true" aria-labelledby="checkout-title">
                <button
                    className="checkout-close"
                    type="button"
                    aria-label={t('checkoutModal.closeAria')}
                    disabled={submitting}
                    onClick={onClose}
                >
                    ×
                </button>
                <h2 id="checkout-title">{t('checkoutModal.title')}</h2>
                <p>{t('checkoutModal.desc')}</p>

                {savedShipping.length > 0 && (
                    <label>
                        {t('checkoutModal.savedAddressLabel')}
                        <select
                            value={selectedAddressId}
                            onChange={e => handleSelectSavedAddress(e.target.value)}
                        >
                            {savedShipping.map(item => (
                                <option key={item.id} value={String(item.id)}>
                                    {(item.isDefault ? `[${t('account.badgeDefault')}] ` : '') +
                                        [item.recipientName || user?.name, formatAddressLines(item.address)]
                                            .filter(Boolean)
                                            .join(' · ')}
                                </option>
                            ))}
                            <option value="">{t('checkoutModal.savedAddressManual')}</option>
                        </select>
                    </label>
                )}

                {isUsingSaved ? (
                    <div className="checkout-address-preview">
                        <div className="checkout-address-preview-head">
                            <b>{selectedSavedAddress.recipientName || user?.name || '—'}</b>
                            {selectedSavedAddress.isDefault && (
                                <span className="checkout-address-badge">{t('account.badgeDefault')}</span>
                            )}
                        </div>
                        {savedPreviewPhone && (
                            <div className="checkout-address-preview-phone">{savedPreviewPhone}</div>
                        )}
                        <p className="checkout-address-preview-line">
                            {formatAddressLines(selectedSavedAddress.address)}
                        </p>
                    </div>
                ) : (
                    <>
                        <label className={errors.name ? 'has-error' : ''}>
                            <span>{t('checkoutModal.labelRecipient')} *</span>
                            <input
                                value={name}
                                onChange={e => {
                                    setName(e.target.value)
                                    clearError('name')
                                }}
                                autoComplete="name"
                                maxLength={80}
                                required
                                placeholder={t('saveModal.placeholderName')}
                            />
                            {errors.name && <small className="field-error-text">{errors.name}</small>}
                        </label>

                        <div className="checkout-phone-wrap">
                            <PhoneInput
                                label={`${t('checkoutModal.labelPhone')} *`}
                                countryCode={phone.countryCode}
                                dialCode={phone.dialCode}
                                value={phone.number}
                                placeholder={t('saveModal.placeholderPhone')}
                                error={errors.phone || ''}
                                disabled={submitting}
                                onChange={({ countryCode, dialCode, number }) => {
                                    setPhone({ countryCode, dialCode, number })
                                    clearError('phone')
                                }}
                            />
                        </div>

                        <AddressFields
                            value={addressFields}
                            errors={errors}
                            disabled={submitting}
                            onChange={handleAddressFieldChange}
                        />
                    </>
                )}

                <div className="order-review">
                    <b>{t('checkoutModal.reviewTitle')}</b>
                    {selectedSummary.map(item => (
                        <div key={item.productId} className="order-review-row">
                            <span>
                                {item.name} <small>× {item.quantity}</small>
                            </span>
                            <strong>${item.subtotal.toFixed(2)}</strong>
                        </div>
                    ))}
                </div>
                <div className="checkout-total">
                    <span>{t('checkoutModal.totalCount', { count: selectedCount })}</span>
                    <b>${totalPrice.toFixed(2)}</b>
                </div>
                <button
                    type="button"
                    className="checkout-button"
                    disabled={submitting}
                    onClick={handleSubmit}
                >
                    {submitting ? t('checkoutModal.btnSubmitting') : t('checkoutModal.btnConfirm')}
                </button>
            </section>
        </div>
    )
}

export default function CheckoutModal(props) {
    if (!props.open) return null
    return <CheckoutModalBody {...props} />
}
