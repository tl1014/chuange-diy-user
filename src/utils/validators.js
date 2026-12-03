import { isValidPhoneNumber as isLibPhoneValid } from 'libphonenumber-js'

export const USERNAME_REGEX = /^[a-zA-Z0-9_-]{3,30}$/
export const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).{8,128}$/
export const EMAIL_REGEX =
    /^[-!#$%&'*+/0-9=?A-Z^_a-z{|}~](\.?[-!#$%&'*+/0-9=?A-Z^_a-z`{|}~])*@[a-zA-Z0-9](-?\.?[a-zA-Z0-9])*\.[a-zA-Z](-?[a-zA-Z0-9])+$/
export const DIAL_CODE_REGEX = /^[1-9]\d{0,3}$/
export const CN_PHONE_REGEX = /^1[3-9]\d{9}$|^(0\d{2,3}-?)?[1-9]\d{6,7}(-\d{1,6})?$/
export const INTL_LOCAL_PHONE_REGEX = /^[0-9][0-9\s-]{5,14}$/

export function isValidUsername(username) {
    if (!username || !username.trim()) return false
    return USERNAME_REGEX.test(username.trim())
}

export function isValidPassword(password) {
    if (!password) return false
    return PASSWORD_REGEX.test(password)
}

export function isValidEmail(email, optional = false) {
    if (!email || !email.trim()) return optional
    const trimmed = email.trim()
    if (trimmed.length > 120 || !EMAIL_REGEX.test(trimmed)) return false
    const parts = trimmed.split('@')
    if (parts.length !== 2 || parts[0].length > 64) return false
    return parts[1].split('.').every(part => part.length <= 64)
}

export function isValidPhoneNumber(number, dialCode = '86', optional = true, countryCode = 'CN') {
    if (!number || !number.trim()) return optional
    const trimmed = number.trim()
    if (trimmed.length > 30) return false
    const cleanDial = String(dialCode || '86').trim()
    if (!DIAL_CODE_REGEX.test(cleanDial)) return false
    if (cleanDial === '86') {
        return CN_PHONE_REGEX.test(trimmed)
    }
    const digits = trimmed.replace(/\D/g, '')
    if (!INTL_LOCAL_PHONE_REGEX.test(trimmed) || digits.length < 6 || digits.length > 15) {
        return false
    }
    if (countryCode) {
        try {
            return isLibPhoneValid(trimmed, countryCode)
        } catch {
            return true
        }
    }
    return true
}

export function isValidDisplayName(name, optional = true) {
    if (!name || !name.trim()) return optional
    return name.trim().length <= 80
}
