export const USERNAME_REGEX = /^[a-zA-Z0-9_-]{3,30}$/
export const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).{8,128}$/
export const EMAIL_REGEX =
    /^[-!#$%&'*+/0-9=?A-Z^_a-z{|}~](\.?[-!#$%&'*+/0-9=?A-Z^_a-z`{|}~])*@[a-zA-Z0-9](-?\.?[a-zA-Z0-9])*\.[a-zA-Z](-?[a-zA-Z0-9])+$/
export const COUNTRY_CODE_REGEX = /^\+[1-9]\d{0,3}$/
export const CN_PHONE_REGEX = /^1[3-9]\d{9}$|^(0\d{2,3}-?)?[1-9]\d{6,7}(-\d{1,6})?$/
export const INTL_LOCAL_PHONE_REGEX = /^[0-9][0-9\s-]{5,14}$/

export const PHONE_COUNTRY_CODES = [
    { code: '+86', zh: '中国大陆 (+86)', en: 'China (+86)' },
    { code: '+1', zh: '美国 / 加拿大 (+1)', en: 'US / Canada (+1)' },
    { code: '+852', zh: '中国香港 (+852)', en: 'Hong Kong (+852)' },
    { code: '+853', zh: '中国澳门 (+853)', en: 'Macau (+853)' },
    { code: '+886', zh: '中国台湾 (+886)', en: 'Taiwan (+886)' },
    { code: '+65', zh: '新加坡 (+65)', en: 'Singapore (+65)' },
    { code: '+44', zh: '英国 (+44)', en: 'UK (+44)' },
    { code: '+61', zh: '澳大利亚 (+61)', en: 'Australia (+61)' },
    { code: '+81', zh: '日本 (+81)', en: 'Japan (+81)' },
    { code: '+82', zh: '韩国 (+82)', en: 'South Korea (+82)' }
]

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

export function isValidPhoneNumber(phone, countryCode = '+86', optional = true) {
    if (!phone || !phone.trim()) return optional
    const trimmed = phone.trim()
    if (trimmed.length > 30) return false
    const normalizedCode = (countryCode || '+86').trim()
    if (!COUNTRY_CODE_REGEX.test(normalizedCode)) return false
    if (normalizedCode === '+86') {
        return CN_PHONE_REGEX.test(trimmed)
    }
    const digits = trimmed.replace(/\D/g, '')
    return INTL_LOCAL_PHONE_REGEX.test(trimmed) && digits.length >= 6 && digits.length <= 15
}

export function isValidDisplayName(name, optional = true) {
    if (!name || !name.trim()) return optional
    return name.trim().length <= 80
}
