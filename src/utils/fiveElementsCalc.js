import * as LunarCalendar from 'lunar-javascript'
import { createTranslator } from '../i18n/translations'

const Solar = LunarCalendar.Solar || LunarCalendar.default?.Solar
const defaultT = createTranslator('zh-CN')

export const ELEMENTS = [
    { key: 'WOOD', name: '木', nameEn: 'Wood', color: '#668b68', description: '青绿、木质、植物意象', materials: '绿檀、沉香、青玉、绿幽灵等', enHint: 'Green sandalwood, agarwood, jade', zhHint: '绿檀、沉香、青玉、绿幽灵等' },
    { key: 'FIRE', name: '火', nameEn: 'Fire', color: '#c96d57', description: '红、紫、暖色意象', materials: '南红、红玛瑙、朱砂色系等', enHint: 'Red agate, carnelian', zhHint: '南红、红玛瑙、朱砂色系等' },
    { key: 'EARTH', name: '土', nameEn: 'Earth', color: '#b28b58', description: '黄、棕、大地色意象', materials: '黄水晶、虎眼石、蜜蜡色系等', enHint: 'Tiger eye, amber, yellow crystal', zhHint: '黄水晶、虎眼石、蜜蜡色系等' },
    { key: 'GOLD', name: '金', nameEn: 'Metal', color: '#c3a65c', description: '白、金、银色意象', materials: '白玉、白水晶、金曜石等', enHint: 'White jade, clear crystal', zhHint: '白玉、白水晶、金曜石等' },
    { key: 'WATER', name: '水', nameEn: 'Water', color: '#63869f', description: '黑、蓝、深色意象', materials: '黑曜石、海蓝宝、青金石等', enHint: 'Obsidian, aquamarine, lapis lazuli', zhHint: '黑曜石、海蓝宝、青金石等' }
]

const BRANCH_TO_ELEMENT_KEY = {
    子: 'WATER',
    丑: 'EARTH',
    寅: 'WOOD',
    卯: 'WOOD',
    辰: 'EARTH',
    巳: 'FIRE',
    午: 'FIRE',
    未: 'EARTH',
    申: 'GOLD',
    酉: 'GOLD',
    戌: 'EARTH',
    亥: 'WATER'
}

const STEM_TO_ELEMENT_KEY = {
    甲: 'WOOD',
    乙: 'WOOD',
    丙: 'FIRE',
    丁: 'FIRE',
    戊: 'EARTH',
    己: 'EARTH',
    庚: 'GOLD',
    辛: 'GOLD',
    壬: 'WATER',
    癸: 'WATER'
}

const HIDDEN_STEM_WEIGHTS_BY_BRANCH = {
    子: [['癸', 1]],
    丑: [['己', 0.6], ['癸', 0.3], ['辛', 0.1]],
    寅: [['甲', 0.6], ['丙', 0.3], ['戊', 0.1]],
    卯: [['乙', 1]],
    辰: [['戊', 0.6], ['乙', 0.3], ['癸', 0.1]],
    巳: [['丙', 0.6], ['戊', 0.3], ['庚', 0.1]],
    午: [['丁', 0.7], ['己', 0.3]],
    未: [['己', 0.6], ['丁', 0.3], ['乙', 0.1]],
    申: [['庚', 0.6], ['壬', 0.3], ['戊', 0.1]],
    酉: [['辛', 1]],
    戌: [['戊', 0.6], ['辛', 0.3], ['丁', 0.1]],
    亥: [['壬', 0.7], ['甲', 0.3]]
}

export const SHICHEN_OPTIONS = [
    { key: 'zi', branch: '子', hour: 0, minute: 30, range: '23:00–01:00', zhLabel: '子时 (23:00–01:00)', enLabel: 'Zi (23:00–01:00)' },
    { key: 'chou', branch: '丑', hour: 2, minute: 0, range: '01:00–03:00', zhLabel: '丑时 (01:00–03:00)', enLabel: 'Chou (01:00–03:00)' },
    { key: 'yin', branch: '寅', hour: 4, minute: 0, range: '03:00–05:00', zhLabel: '寅时 (03:00–05:00)', enLabel: 'Yin (03:00–05:00)' },
    { key: 'mao', branch: '卯', hour: 6, minute: 0, range: '05:00–07:00', zhLabel: '卯时 (05:00–07:00)', enLabel: 'Mao (05:00–07:00)' },
    { key: 'chen', branch: '辰', hour: 8, minute: 0, range: '07:00–09:00', zhLabel: '辰时 (07:00–09:00)', enLabel: 'Chen (07:00–09:00)' },
    { key: 'si', branch: '巳', hour: 10, minute: 0, range: '09:00–11:00', zhLabel: '巳时 (09:00–11:00)', enLabel: 'Si (09:00–11:00)' },
    { key: 'wu', branch: '午', hour: 12, minute: 0, range: '11:00–13:00', zhLabel: '午时 (11:00–13:00)', enLabel: 'Wu (11:00–13:00)' },
    { key: 'wei', branch: '未', hour: 14, minute: 0, range: '13:00–15:00', zhLabel: '未时 (13:00–15:00)', enLabel: 'Wei (13:00–15:00)' },
    { key: 'shen', branch: '申', hour: 16, minute: 0, range: '15:00–17:00', zhLabel: '申时 (15:00–17:00)', enLabel: 'Shen (15:00–17:00)' },
    { key: 'you', branch: '酉', hour: 18, minute: 0, range: '17:00–19:00', zhLabel: '酉时 (17:00–19:00)', enLabel: 'You (17:00–19:00)' },
    { key: 'xu', branch: '戌', hour: 20, minute: 0, range: '19:00–21:00', zhLabel: '戌时 (19:00–21:00)', enLabel: 'Xu (19:00–21:00)' },
    { key: 'hai', branch: '亥', hour: 22, minute: 0, range: '21:00–23:00', zhLabel: '亥时 (21:00–23:00)', enLabel: 'Hai (21:00–23:00)' }
]

export const TIMEZONE_OPTIONS = [
    { offsetMinutes: -720, utcLabel: 'UTC-12:00', zhLabel: 'UTC-12:00 贝克岛', enLabel: 'UTC-12:00 Baker Island' },
    { offsetMinutes: -660, utcLabel: 'UTC-11:00', zhLabel: 'UTC-11:00 美属萨摩亚 / 中途岛', enLabel: 'UTC-11:00 American Samoa / Midway' },
    { offsetMinutes: -600, utcLabel: 'UTC-10:00', zhLabel: 'UTC-10:00 檀香山 / 夏威夷', enLabel: 'UTC-10:00 Honolulu / Hawaii' },
    { offsetMinutes: -540, utcLabel: 'UTC-09:00', zhLabel: 'UTC-09:00 安克雷奇 / 阿拉斯加', enLabel: 'UTC-09:00 Anchorage / Alaska' },
    { offsetMinutes: -480, utcLabel: 'UTC-08:00', zhLabel: 'UTC-08:00 洛杉矶 / 温哥华（太平洋）', enLabel: 'UTC-08:00 Los Angeles / Vancouver (PT)' },
    { offsetMinutes: -420, utcLabel: 'UTC-07:00', zhLabel: 'UTC-07:00 丹佛 / 凤凰城（山地）', enLabel: 'UTC-07:00 Denver / Phoenix (MT)' },
    { offsetMinutes: -360, utcLabel: 'UTC-06:00', zhLabel: 'UTC-06:00 芝加哥 / 墨西哥城（中部）', enLabel: 'UTC-06:00 Chicago / Mexico City (CT)' },
    { offsetMinutes: -300, utcLabel: 'UTC-05:00', zhLabel: 'UTC-05:00 纽约 / 多伦多（东部）', enLabel: 'UTC-05:00 New York / Toronto (ET)' },
    { offsetMinutes: -240, utcLabel: 'UTC-04:00', zhLabel: 'UTC-04:00 哈利法克斯 / 圣地亚哥', enLabel: 'UTC-04:00 Halifax / Santiago' },
    { offsetMinutes: -210, utcLabel: 'UTC-03:30', zhLabel: 'UTC-03:30 圣约翰斯（纽芬兰）', enLabel: "UTC-03:30 St. John's (Newfoundland)" },
    { offsetMinutes: -180, utcLabel: 'UTC-03:00', zhLabel: 'UTC-03:00 圣保罗 / 布宜诺斯艾利斯', enLabel: 'UTC-03:00 São Paulo / Buenos Aires' },
    { offsetMinutes: -120, utcLabel: 'UTC-02:00', zhLabel: 'UTC-02:00 南乔治亚', enLabel: 'UTC-02:00 South Georgia' },
    { offsetMinutes: -60, utcLabel: 'UTC-01:00', zhLabel: 'UTC-01:00 亚速尔群岛 / 佛得角', enLabel: 'UTC-01:00 Azores / Cape Verde' },
    { offsetMinutes: 0, utcLabel: 'UTC+00:00', zhLabel: 'UTC+00:00 伦敦 / 里斯本 / 格林威治', enLabel: 'UTC+00:00 London / Lisbon / GMT' },
    { offsetMinutes: 60, utcLabel: 'UTC+01:00', zhLabel: 'UTC+01:00 巴黎 / 柏林 / 罗马', enLabel: 'UTC+01:00 Paris / Berlin / Rome' },
    { offsetMinutes: 120, utcLabel: 'UTC+02:00', zhLabel: 'UTC+02:00 雅典 / 开罗 / 约翰内斯堡', enLabel: 'UTC+02:00 Athens / Cairo / Johannesburg' },
    { offsetMinutes: 180, utcLabel: 'UTC+03:00', zhLabel: 'UTC+03:00 莫斯科 / 利雅得 / 内罗毕', enLabel: 'UTC+03:00 Moscow / Riyadh / Nairobi' },
    { offsetMinutes: 210, utcLabel: 'UTC+03:30', zhLabel: 'UTC+03:30 德黑兰', enLabel: 'UTC+03:30 Tehran' },
    { offsetMinutes: 240, utcLabel: 'UTC+04:00', zhLabel: 'UTC+04:00 迪拜 / 巴库', enLabel: 'UTC+04:00 Dubai / Baku' },
    { offsetMinutes: 270, utcLabel: 'UTC+04:30', zhLabel: 'UTC+04:30 喀布尔', enLabel: 'UTC+04:30 Kabul' },
    { offsetMinutes: 300, utcLabel: 'UTC+05:00', zhLabel: 'UTC+05:00 卡拉奇 / 塔什干', enLabel: 'UTC+05:00 Karachi / Tashkent' },
    { offsetMinutes: 330, utcLabel: 'UTC+05:30', zhLabel: 'UTC+05:30 新德里 / 孟买 / 科伦坡', enLabel: 'UTC+05:30 New Delhi / Mumbai / Colombo' },
    { offsetMinutes: 345, utcLabel: 'UTC+05:45', zhLabel: 'UTC+05:45 加德满都', enLabel: 'UTC+05:45 Kathmandu' },
    { offsetMinutes: 360, utcLabel: 'UTC+06:00', zhLabel: 'UTC+06:00 达卡 / 阿拉木图', enLabel: 'UTC+06:00 Dhaka / Almaty' },
    { offsetMinutes: 390, utcLabel: 'UTC+06:30', zhLabel: 'UTC+06:30 仰光', enLabel: 'UTC+06:30 Yangon' },
    { offsetMinutes: 420, utcLabel: 'UTC+07:00', zhLabel: 'UTC+07:00 曼谷 / 雅加达 / 胡志明市', enLabel: 'UTC+07:00 Bangkok / Jakarta / Ho Chi Minh' },
    { offsetMinutes: 480, utcLabel: 'UTC+08:00', zhLabel: 'UTC+08:00 北京 / 上海 / 台北 / 新加坡', enLabel: 'UTC+08:00 Beijing / Shanghai / Taipei / Singapore' },
    { offsetMinutes: 540, utcLabel: 'UTC+09:00', zhLabel: 'UTC+09:00 东京 / 首尔', enLabel: 'UTC+09:00 Tokyo / Seoul' },
    { offsetMinutes: 570, utcLabel: 'UTC+09:30', zhLabel: 'UTC+09:30 阿德莱德 / 达尔文', enLabel: 'UTC+09:30 Adelaide / Darwin' },
    { offsetMinutes: 600, utcLabel: 'UTC+10:00', zhLabel: 'UTC+10:00 悉尼 / 墨尔本 / 布里斯班', enLabel: 'UTC+10:00 Sydney / Melbourne / Brisbane' },
    { offsetMinutes: 660, utcLabel: 'UTC+11:00', zhLabel: 'UTC+11:00 努美阿 / 所罗门群岛', enLabel: 'UTC+11:00 Noumea / Solomon Islands' },
    { offsetMinutes: 720, utcLabel: 'UTC+12:00', zhLabel: 'UTC+12:00 奥克兰 / 斐济', enLabel: 'UTC+12:00 Auckland / Fiji' },
    { offsetMinutes: 780, utcLabel: 'UTC+13:00', zhLabel: 'UTC+13:00 萨摩亚 / 汤加', enLabel: 'UTC+13:00 Samoa / Tonga' },
    { offsetMinutes: 840, utcLabel: 'UTC+14:00', zhLabel: 'UTC+14:00 基里巴斯', enLabel: 'UTC+14:00 Kiritimati' }
]

export function getDefaultTimezoneOffset() {
    const browserOffset = -new Date().getTimezoneOffset()
    return TIMEZONE_OPTIONS.some(opt => opt.offsetMinutes === browserOffset) ? browserOffset : 480
}

export function getBranchElementKey(branch) {
    return BRANCH_TO_ELEMENT_KEY[branch] || null
}

export function getStemElementKey(stem) {
    return STEM_TO_ELEMENT_KEY[stem] || null
}

export function calculateFiveElements(form, t = defaultT) {
    if (!form.date) throw new Error(t('five.errors.enterBirthDate'))

    const [year, month, day] = form.date.split('-').map(Number)
    const birthDate = new Date(year, month - 1, day)
    if (
        birthDate.getFullYear() !== year ||
        birthDate.getMonth() !== month - 1 ||
        birthDate.getDate() !== day
    ) {
        throw new Error(t('five.errors.invalidBirthDate'))
    }

    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    if (birthDate > today) {
        throw new Error(t('five.errors.futureBirthDate'))
    }

    let parsedTime = { hour: 12, minute: 0, second: 0 }
    let selectedShichen = null
    if (!form.timeUnknown) {
        if (form.shichen) {
            selectedShichen = SHICHEN_OPTIONS.find(opt => opt.key === form.shichen)
            if (!selectedShichen) throw new Error(t('five.errors.invalidBirthTime'))
            parsedTime = { hour: selectedShichen.hour, minute: selectedShichen.minute, second: 0 }
        } else {
            const timeValue = String(form.time ?? '').trim()
            const parts = timeValue.split(':')
            const validShape = (parts.length === 2 || parts.length === 3) && parts.every(p => /^\d{1,2}$/.test(p))
            if (!validShape) throw new Error(t('five.errors.invalidBirthTime'))

            const [hour, minute, second = 0] = parts.map(Number)
            if (
                !Number.isInteger(hour) || !Number.isInteger(minute) || !Number.isInteger(second) ||
                hour < 0 || hour > 23 || minute < 0 || minute > 59 || second < 0 || second > 59
            ) {
                throw new Error(t('five.errors.invalidBirthTime'))
            }
            parsedTime = { hour, minute, second }
        }
    }

    const rawOffset = Number(form.timezoneOffset)
    const timezoneOffset = Number.isFinite(rawOffset) ? rawOffset : 480

    if (!Solar || typeof Solar.fromYmdHms !== 'function') {
        throw new Error(t('five.errors.lunarNotLoaded'))
    }

    const solarLocal = Solar.fromYmdHms(year, month, day, parsedTime.hour, parsedTime.minute, parsedTime.second)
    const lunarLocal = solarLocal.getLunar()
    if (!lunarLocal || typeof lunarLocal.getEightChar !== 'function') {
        throw new Error(t('five.errors.solarToLunarFailed'))
    }
    const eightLocal = lunarLocal.getEightChar()

    // Convert the local birth instant to UTC+8 (Beijing time) so 24 solar term boundaries for Year & Month pillars are astronomically aligned
    const localAsUtcMs = Date.UTC(year, month - 1, day, parsedTime.hour, parsedTime.minute, parsedTime.second)
    const beijingMs = localAsUtcMs + (480 - timezoneOffset) * 60000
    const beijingDate = new Date(beijingMs)
    const solarBeijing = Solar.fromYmdHms(
        beijingDate.getUTCFullYear(),
        beijingDate.getUTCMonth() + 1,
        beijingDate.getUTCDate(),
        beijingDate.getUTCHours(),
        beijingDate.getUTCMinutes(),
        beijingDate.getUTCSeconds()
    )
    const lunarBeijing = solarBeijing.getLunar()
    const eightBeijing = lunarBeijing?.getEightChar?.() || eightLocal

    if (
        !eightLocal ||
        typeof eightBeijing.getYear !== 'function' ||
        typeof eightBeijing.getMonth !== 'function' ||
        typeof eightLocal.getDay !== 'function'
    ) {
        throw new Error(t('five.errors.eightCharInvalid'))
    }

    const pillars = [
        { pillarKey: 'year', value: String(eightBeijing.getYear()) },
        { pillarKey: 'month', value: String(eightBeijing.getMonth()) },
        { pillarKey: 'day', value: String(eightLocal.getDay()) },
        ...(!form.timeUnknown ? [{ pillarKey: 'hour', value: String(eightLocal.getTime()) }] : [])
    ]

    if (pillars.some(p => p.value.length < 2)) {
        throw new Error(t('five.errors.pillarsIncomplete'))
    }

    const scores = { WOOD: 0, FIRE: 0, EARTH: 0, GOLD: 0, WATER: 0 }
    const detail = []

    pillars.forEach(pillar => {
        const chars = [...pillar.value]
        const stem = chars[0]
        const branch = chars[1]
        const stemElement = getStemElementKey(stem)
        if (stemElement) scores[stemElement] += 1

        const hiddenList = HIDDEN_STEM_WEIGHTS_BY_BRANCH[branch] || []
        hiddenList.forEach(([hidden, weight]) => {
            const hiddenEl = getStemElementKey(hidden)
            if (hiddenEl) scores[hiddenEl] += weight
        })

        detail.push({
            ...pillar,
            stemElement,
            branch,
            hidden: hiddenList.map(x => x[0]).join('、')
        })
    })

    const total = Object.values(scores).reduce((a, b) => a + b, 0)
    const missingElements = ELEMENTS.filter(el => scores[el.key] === 0)
    const missing = missingElements.map(el => el.name)
    const missingKeys = missingElements.map(el => el.key)

    return {
        pillars: detail,
        scores,
        total,
        missing,
        missingKeys,
        dayMaster: String(eightLocal.getDay()).charAt(0),
        solarDateText: form.date,
        solarText: solarLocal.toYmdHms(),
        shichenKey: selectedShichen ? selectedShichen.key : null,
        timezoneOffset,
        timeUnknown: form.timeUnknown,
        pillarCount: pillars.length
    }
}

export function getTargetElements(result) {
    if (!result) return []
    const ranked = [...ELEMENTS].sort((a, b) => (result.scores[a.key] || 0) - (result.scores[b.key] || 0))
    const missing = ranked.filter(el => (result.scores[el.key] || 0) === 0)
    const chosen = missing.slice(0, 3)
    for (const el of ranked) {
        if (chosen.length >= 2) break
        if (!chosen.some(item => item.key === el.key)) chosen.push(el)
    }
    return chosen.slice(0, 3)
}

export function buildRecommendationPayload(result, products) {
    if (!result) return null
    const missing = result.missing
    const targets = getTargetElements(result)
    return {
        missingNames: [...missing],
        targetKeys: targets.map(el => el.key),
        targetNames: targets.map(el => el.name),
        groups: targets.map(el => ({
            key: el.key,
            name: el.name,
            color: el.color,
            missing: missing.includes(el.name),
            products: products.filter(p => p.elementType === el.key).slice(0, 4)
        }))
    }
}