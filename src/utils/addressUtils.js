import { getCountries } from 'libphonenumber-js'

const PROVINCE_REGEX = /^[A-Za-z0-9\u4e00-\u9fa5 -]{1,20}$/

export function buildCountryList(lang) {
    let display = null
    try {
        display = new Intl.DisplayNames([lang], { type: 'region' })
    } catch {
        // fallback to ISO code
    }
    return getCountries()
        .map(iso => ({
            code: iso,
            label: display?.of(iso) ? `${display.of(iso)} (${iso})` : iso
        }))
        .sort((a, b) => a.label.localeCompare(b.label, lang))
}

export function formatAddressLines(addr) {
    if (!addr) return ''
    return [
        addr.addressLine1,
        addr.addressLine2,
        addr.city,
        addr.provinceCode,
        addr.postalCode,
        addr.countryCode
    ]
        .map(v => (v ? String(v).trim() : ''))
        .filter(Boolean)
        .join(', ')
}

export function validateAddressFields(addr, t) {
    const errors = {}
    const country = String(addr?.countryCode || '').trim()
    if (!country || country.length !== 2) {
        errors.countryCode = t('account.errCountryRequired')
    }
    const line1 = String(addr?.addressLine1 || '').trim()
    if (!line1 || line1.length > 120) {
        errors.addressLine1 = t('account.errAddressLine1Required')
    }
    if (String(addr?.addressLine2 || '').trim().length > 120) {
        errors.addressLine2 = t('account.errAddressLine2TooLong')
    }
    const city = String(addr?.city || '').trim()
    if (!city || city.length > 50) {
        errors.city = t('account.errCityRequired')
    }
    const province = String(addr?.provinceCode || '').trim()
    if (!province) {
        errors.provinceCode = t('account.errProvinceRequired')
    } else if (!PROVINCE_REGEX.test(province)) {
        errors.provinceCode = t('account.errProvinceInvalid')
    }
    const postal = String(addr?.postalCode || '').trim()
    if (!postal) {
        errors.postalCode = t('account.errPostalRequired')
    } else if (postal.length > 20) {
        errors.postalCode = t('account.errPostalTooLong')
    }
    return errors
}
