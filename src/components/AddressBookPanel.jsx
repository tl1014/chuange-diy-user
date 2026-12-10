import { useCallback, useEffect, useMemo, useState } from 'react'
import request, { getErrorMessage } from '../utils/request'
import { API_ENDPOINTS } from '../config/api'
import { isValidDisplayName, isValidPhoneNumber } from '../utils/validators'
import { formatAddressLines, validateAddressFields } from '../utils/addressUtils'
import { useI18n } from '../i18n/I18nContext'
import PhoneInput from './PhoneInput'
import AddressFields from './AddressFields'

function emptyForm(type) {
    return {
        type,
        recipientName: '',
        phoneCountryCode: 'CN',
        phoneDialCode: '86',
        phoneNumber: '',
        addressLine1: '',
        addressLine2: '',
        city: '',
        provinceCode: '',
        postalCode: '',
        countryCode: 'CN',
        isDefault: false,
        alsoAddToOtherType: false
    }
}

export default function AddressBookPanel({ onNotify, onRequestConfirm, onAddressesChanged }) {
    const { t } = useI18n()
    const [activeType, setActiveType] = useState('SHIPPING')
    const [addresses, setAddresses] = useState([])
    const [loaded, setLoaded] = useState(false)

    const [formOpen, setFormOpen] = useState(false)
    const [editingId, setEditingId] = useState(null)
    const [form, setForm] = useState(() => emptyForm('SHIPPING'))
    const [fieldErrors, setFieldErrors] = useState({})
    const [saving, setSaving] = useState(false)

    const refreshAddresses = useCallback(async () => {
        try {
            const res = await request.get(API_ENDPOINTS.ADDRESSES)
            setAddresses(Array.isArray(res.data) ? res.data : [])
        } catch (err) {
            onNotify?.(getErrorMessage(err, t('messages.requestFailed'), t))
        } finally {
            setLoaded(true)
        }
    }, [onNotify, t])

    useEffect(() => {
        let active = true
        request
            .get(API_ENDPOINTS.ADDRESSES)
            .then(res => {
                if (!active) return
                setAddresses(Array.isArray(res.data) ? res.data : [])
                setLoaded(true)
            })
            .catch(err => {
                if (!active) return
                onNotify?.(getErrorMessage(err, t('messages.requestFailed'), t))
                setLoaded(true)
            })
        return () => {
            active = false
        }
    }, [onNotify, t])

    const shippingList = useMemo(
        () => addresses.filter(a => a.type === 'SHIPPING'),
        [addresses]
    )
    const billingList = useMemo(
        () => addresses.filter(a => a.type === 'BILLING'),
        [addresses]
    )
    const visibleList = activeType === 'SHIPPING' ? shippingList : billingList

    function openCreateForm() {
        setEditingId(null)
        setForm(emptyForm(activeType))
        setFieldErrors({})
        setFormOpen(true)
    }

    function openEditForm(item) {
        setEditingId(item.id)
        setForm({
            type: item.type || activeType,
            recipientName: item.recipientName || '',
            phoneCountryCode: item.phone?.countryCode || 'CN',
            phoneDialCode: item.phone?.dialCode || '86',
            phoneNumber: item.phone?.number || '',
            addressLine1: item.address?.addressLine1 || '',
            addressLine2: item.address?.addressLine2 || '',
            city: item.address?.city || '',
            provinceCode: item.address?.provinceCode || '',
            postalCode: item.address?.postalCode || '',
            countryCode: item.address?.countryCode || 'CN',
            isDefault: Boolean(item.isDefault),
            alsoAddToOtherType: false
        })
        setFieldErrors({})
        setFormOpen(true)
    }

    function closeForm() {
        setFormOpen(false)
        setEditingId(null)
        setFieldErrors({})
    }

    function updateField(field, value) {
        setForm(prev => ({ ...prev, [field]: value }))
        setFieldErrors(prev => {
            if (!prev[field]) return prev
            const next = { ...prev }
            delete next[field]
            return next
        })
    }

    function validateForm() {
        const nextErrors = validateAddressFields(form, t)
        if (!isValidDisplayName(form.recipientName, true)) {
            nextErrors.recipientName = t('errors.code_1009')
        }
        if (
            form.phoneNumber.trim() &&
            !isValidPhoneNumber(form.phoneNumber, form.phoneDialCode, true, form.phoneCountryCode)
        ) {
            nextErrors.phone = t('errors.code_1006')
        }
        setFieldErrors(nextErrors)
        return Object.keys(nextErrors).length === 0
    }

    async function handleSubmit(e) {
        e.preventDefault()
        if (saving) return
        if (!validateForm()) {
            onNotify?.(t('auth.errors.fixHighlightedFields'))
            return
        }

        const payload = {
            type: form.type,
            recipientName: form.recipientName.trim() || null,
            phone: form.phoneNumber.trim()
                ? {
                    countryCode: form.phoneCountryCode,
                    dialCode: form.phoneDialCode,
                    number: form.phoneNumber.trim()
                }
                : null,
            address: {
                addressLine1: form.addressLine1.trim(),
                addressLine2: form.addressLine2.trim(),
                city: form.city.trim(),
                provinceCode: form.provinceCode.trim(),
                postalCode: form.postalCode.trim(),
                countryCode: form.countryCode.trim()
            },
            isDefault: Boolean(form.isDefault),
            alsoAddToOtherType: !editingId && Boolean(form.alsoAddToOtherType)
        }

        setSaving(true)
        try {
            if (editingId) {
                await request.put(API_ENDPOINTS.ADDRESS_BY_ID(editingId), payload)
                onNotify?.(t('account.addressUpdated'))
            } else {
                await request.post(API_ENDPOINTS.ADDRESSES, payload)
                onNotify?.(t('account.addressCreated'))
            }
            closeForm()
            await refreshAddresses()
            await onAddressesChanged?.()
        } catch (err) {
            onNotify?.(getErrorMessage(err, t('messages.requestFailed'), t))
        } finally {
            setSaving(false)
        }
    }

    async function handleSetDefault(item) {
        try {
            await request.put(API_ENDPOINTS.ADDRESS_SET_DEFAULT(item.id))
            onNotify?.(t('account.addressDefaultUpdated'))
            await refreshAddresses()
            await onAddressesChanged?.()
        } catch (err) {
            onNotify?.(getErrorMessage(err, t('messages.requestFailed'), t))
        }
    }

    function handleDelete(item) {
        onRequestConfirm?.({
            title: t('account.deleteAddressTitle'),
            message: t('account.deleteAddressConfirm'),
            confirmText: t('account.btnDelete'),
            cancelText: t('common.cancel'),
            tone: 'danger',
            onConfirm: async () => {
                try {
                    await request.delete(API_ENDPOINTS.ADDRESS_BY_ID(item.id))
                    onNotify?.(t('account.addressDeleted'))
                    if (editingId === item.id) closeForm()
                    await refreshAddresses()
                    await onAddressesChanged?.()
                } catch (err) {
                    onNotify?.(getErrorMessage(err, t('messages.requestFailed'), t))
                }
            }
        })
    }

    return (
        <div className="account-card">
            <div className="account-section-head row">
                <div>
                    <h3>{t('account.addressesTitle')}</h3>
                    <p>{t('account.addressesSubtitle')}</p>
                </div>
                <button type="button" className="account-primary-btn" onClick={openCreateForm}>
                    + {t('account.btnAddAddress')}
                </button>
            </div>

            <div className="address-type-tabs" role="tablist">
                <button
                    type="button"
                    role="tab"
                    aria-selected={activeType === 'SHIPPING'}
                    className={activeType === 'SHIPPING' ? 'active' : ''}
                    onClick={() => {
                        setActiveType('SHIPPING')
                        closeForm()
                    }}
                >
                    {t('account.addressTypeShipping')} ({shippingList.length})
                </button>
                <button
                    type="button"
                    role="tab"
                    aria-selected={activeType === 'BILLING'}
                    className={activeType === 'BILLING' ? 'active' : ''}
                    onClick={() => {
                        setActiveType('BILLING')
                        closeForm()
                    }}
                >
                    {t('account.addressTypeBilling')} ({billingList.length})
                </button>
            </div>

            {formOpen && (
                <form className="account-form address-form" onSubmit={handleSubmit} noValidate>
                    <div className="address-form-head">
                        <h4>{editingId ? t('account.formEditAddressTitle') : t('account.formAddAddressTitle')}</h4>
                        <button type="button" className="account-ghost-btn" onClick={closeForm}>
                            {t('common.cancel')}
                        </button>
                    </div>

                    <label className={fieldErrors.recipientName ? 'has-error' : ''}>
                        <span>{t('account.labelRecipientName')}</span>
                        <input
                            type="text"
                            value={form.recipientName}
                            placeholder={t('account.placeholderRecipientName')}
                            onChange={e => updateField('recipientName', e.target.value)}
                        />
                        {fieldErrors.recipientName && (
                            <small className="field-error-text">{fieldErrors.recipientName}</small>
                        )}
                    </label>

                    <PhoneInput
                        label={t('auth.labelPhoneOptional')}
                        countryCode={form.phoneCountryCode}
                        dialCode={form.phoneDialCode}
                        value={form.phoneNumber}
                        placeholder={t('auth.placeholderPhoneNumber')}
                        error={fieldErrors.phone || ''}
                        onChange={({ countryCode, dialCode, number }) => {
                            setForm(prev => ({
                                ...prev,
                                phoneCountryCode: countryCode,
                                phoneDialCode: dialCode,
                                phoneNumber: number
                            }))
                            setFieldErrors(prev => {
                                if (!prev.phone) return prev
                                const next = { ...prev }
                                delete next.phone
                                return next
                            })
                        }}
                    />

                    <AddressFields
                        value={form}
                        errors={fieldErrors}
                        onChange={updateField}
                    />

                    <div className="account-checkbox-group">
                        <label className="account-checkbox-row">
                            <input
                                type="checkbox"
                                checked={form.isDefault}
                                onChange={e => updateField('isDefault', e.target.checked)}
                            />
                            <span>{t('account.labelSetDefaultAddress')}</span>
                        </label>

                        {!editingId && (
                            <label className="account-checkbox-row">
                                <input
                                    type="checkbox"
                                    checked={form.alsoAddToOtherType}
                                    onChange={e => updateField('alsoAddToOtherType', e.target.checked)}
                                />
                                <span>
                                    {activeType === 'SHIPPING'
                                        ? t('account.labelAlsoAddToBilling')
                                        : t('account.labelAlsoAddToShipping')}
                                </span>
                            </label>
                        )}
                    </div>

                    <div className="account-form-actions">
                        <button type="submit" className="account-primary-btn" disabled={saving}>
                            {saving ? t('account.btnSaving') : t('account.btnSaveAddress')}
                        </button>
                        <button type="button" className="account-ghost-btn" onClick={closeForm}>
                            {t('common.cancel')}
                        </button>
                    </div>
                </form>
            )}

            {!loaded ? (
                <div className="account-empty">{t('catalog.loading')}</div>
            ) : !visibleList.length ? (
                <div className="account-empty">
                    <p>{t('account.emptyAddresses')}</p>
                    {!formOpen && (
                        <button type="button" className="account-primary-btn" onClick={openCreateForm}>
                            + {t('account.btnAddAddress')}
                        </button>
                    )}
                </div>
            ) : (
                <div className="address-list">
                    {visibleList.map(item => {
                        const phoneText = item.phone?.number
                            ? (item.phone.dialCode ? `+${item.phone.dialCode} ${item.phone.number}` : item.phone.number)
                            : ''
                        return (
                            <article key={item.id} className={`address-item${item.isDefault ? ' is-default' : ''}`}>
                                <div className="address-item-top">
                                    <div className="address-item-title">
                                        <b>{item.recipientName || '—'}</b>
                                        {phoneText && <span>{phoneText}</span>}
                                    </div>
                                    {item.isDefault && (
                                        <span className="address-default-badge">{t('account.badgeDefault')}</span>
                                    )}
                                </div>
                                <p className="address-item-line">{formatAddressLines(item.address)}</p>
                                <div className="account-design-actions">
                                    {!item.isDefault && (
                                        <button type="button" onClick={() => handleSetDefault(item)}>
                                            {t('account.btnSetDefault')}
                                        </button>
                                    )}
                                    <button type="button" onClick={() => openEditForm(item)}>
                                        {t('account.btnEditAddress')}
                                    </button>
                                    <button type="button" className="danger" onClick={() => handleDelete(item)}>
                                        {t('account.btnDelete')}
                                    </button>
                                </div>
                            </article>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
