import { useEffect, useMemo, useRef, useState } from 'react'
import { getCountries, getCountryCallingCode } from 'libphonenumber-js'
import { useI18n } from '../i18n/I18nContext'
import '../styles/phone-input.css'

function buildCountryOptions(lang) {
    let localizedDisplay = null
    let englishDisplay = null
    try {
        localizedDisplay = new Intl.DisplayNames([lang], { type: 'region' })
        englishDisplay = new Intl.DisplayNames(['en'], { type: 'region' })
    } catch {
        // 浏览器不支持 Intl.DisplayNames 时退回 ISO 代码
    }

    return getCountries()
        .map(iso => {
            const dialCode = getCountryCallingCode(iso)
            const label = localizedDisplay?.of(iso) || iso
            const englishName = englishDisplay?.of(iso) || iso
            return {
                countryCode: iso,
                dialCode,
                label,
                englishName,
                searchText: `${label} ${englishName} ${iso} +${dialCode} ${dialCode}`.toLowerCase()
            }
        })
        .sort((a, b) => a.label.localeCompare(b.label, lang))
}

export default function PhoneInput({
                                       label,
                                       countryCode = 'CN',
                                       dialCode = '86',
                                       value = '',
                                       placeholder,
                                       error = '',
                                       disabled = false,
                                       onChange
                                   }) {
    const { lang, t } = useI18n()
    const [open, setOpen] = useState(false)
    const [query, setQuery] = useState('')
    const containerRef = useRef(null)
    const searchInputRef = useRef(null)

    const allCountries = useMemo(() => buildCountryOptions(lang), [lang])

    const selectedCountry = useMemo(() => {
        if (countryCode) {
            const normalizedIso = String(countryCode).trim().toUpperCase()
            const byIso = allCountries.find(c => c.countryCode === normalizedIso)
            if (byIso) return byIso
        }
        if (dialCode) {
            const cleanDial = String(dialCode).trim().replace(/^\+/, '')
            const byDial = allCountries.find(c => c.dialCode === cleanDial)
            if (byDial) return byDial
        }
        return allCountries.find(c => c.countryCode === 'CN') || allCountries[0]
    }, [allCountries, countryCode, dialCode])

    const filteredCountries = useMemo(() => {
        const q = query.trim().toLowerCase()
        if (!q) return allCountries
        return allCountries.filter(item => item.searchText.includes(q))
    }, [allCountries, query])

    useEffect(() => {
        if (!open) return
        searchInputRef.current?.focus()

        function handleClickOutside(event) {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setOpen(false)
                setQuery('')
            }
        }

        function handleKeyDown(event) {
            if (event.key === 'Escape') {
                setOpen(false)
                setQuery('')
            }
        }

        document.addEventListener('mousedown', handleClickOutside)
        window.addEventListener('keydown', handleKeyDown)
        return () => {
            document.removeEventListener('mousedown', handleClickOutside)
            window.removeEventListener('keydown', handleKeyDown)
        }
    }, [open])

    function handleSelectCountry(item) {
        setOpen(false)
        setQuery('')
        onChange?.({
            countryCode: item.countryCode,
            dialCode: item.dialCode,
            number: value
        })
    }

    function handlePhoneChange(nextNumber) {
        onChange?.({
            countryCode: selectedCountry?.countryCode || countryCode,
            dialCode: selectedCountry?.dialCode || dialCode,
            number: nextNumber
        })
    }

    const displayDial = selectedCountry?.dialCode || String(dialCode).replace(/^\+/, '')

    return (
        <div
            ref={containerRef}
            className={`phone-input-field${error ? ' has-error' : ''}`}
        >
            {label && <span className="phone-input-label">{label}</span>}

            <div className="phone-input-row">
                <div className="phone-country-picker">
                    <button
                        type="button"
                        className={`phone-country-trigger${error ? ' is-invalid' : ''}${open ? ' is-open' : ''}`}
                        aria-label={t('phoneInput.countrySelectAria')}
                        aria-haspopup="listbox"
                        aria-expanded={open}
                        disabled={disabled}
                        onClick={() => {
                            setOpen(prev => {
                                if (prev) setQuery('')
                                return !prev
                            })
                        }}
                    >
                        <span className="phone-country-iso">{selectedCountry?.countryCode || 'CN'}</span>
                        <span className="phone-country-code">+{displayDial}</span>
                        <span className="phone-country-caret" aria-hidden="true">▾</span>
                    </button>

                    {open && (
                        <div className="phone-country-dropdown" role="listbox">
                            <div className="phone-country-search">
                                <input
                                    ref={searchInputRef}
                                    type="text"
                                    value={query}
                                    placeholder={t('phoneInput.searchPlaceholder')}
                                    onChange={e => setQuery(e.target.value)}
                                />
                            </div>
                            <div className="phone-country-list">
                                {filteredCountries.length ? (
                                    filteredCountries.map(item => {
                                        const isSelected = item.countryCode === selectedCountry?.countryCode
                                        return (
                                            <button
                                                type="button"
                                                key={item.countryCode}
                                                role="option"
                                                aria-selected={isSelected}
                                                className={`phone-country-option${isSelected ? ' selected' : ''}`}
                                                onClick={() => handleSelectCountry(item)}
                                            >
                                                <span className="phone-option-name">
                                                    {item.label} <small>({item.countryCode})</small>
                                                </span>
                                                <strong className="phone-option-code">+{item.dialCode}</strong>
                                            </button>
                                        )
                                    })
                                ) : (
                                    <div className="phone-country-empty">{t('phoneInput.noMatch')}</div>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                <input
                    type="tel"
                    autoComplete="tel-national"
                    inputMode="tel"
                    maxLength={30}
                    disabled={disabled}
                    value={value}
                    placeholder={placeholder || t('auth.placeholderPhoneNumber')}
                    aria-invalid={Boolean(error)}
                    className={`phone-number-input${error ? ' is-invalid' : ''}`}
                    onChange={e => handlePhoneChange(e.target.value)}
                />
            </div>

            {error && <span className="phone-input-error">{error}</span>}
        </div>
    )
}
