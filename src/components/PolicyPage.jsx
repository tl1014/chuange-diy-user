import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useI18n } from '../i18n/I18nContext'

const POLICY_COPY = {
    privacy: {
        en: {
            eyebrow: 'LEGAL / PRIVACY',
            title: 'Privacy Policy',
            updated: 'Effective Date: December 2026',
            sections: [
                ['1. Information We Collect', 'When you create an account, save DIY designs, or place an order on motifcrystal.com, we collect your username, email address, display name, optional phone number, shipping and billing addresses, and order records.'],
                ['2. Payment Security', 'Card and payment credentials are entered directly into our payment partner’s isolated PCI-DSS compliant iFrame. MOTIF never stores, processes, or accesses your full card number or CVV on our servers.'],
                ['3. How We Use Information', 'We use your details solely to fulfill bespoke and ready-to-wear jewelry orders, provide order status updates, sync your saved DIY designs, and support community interactions you opt into.'],
                ['4. Contact Us', 'For privacy requests or data deletion inquiries, contact us at support@motifcrystal.com.']
            ]
        },
        'zh-CN': {
            eyebrow: '法律与合规 / 隐私政策',
            title: '隐私政策',
            updated: '生效日期：2026 年 12 月',
            sections: [
                ['1. 我们收集的信息', '当你在 motifcrystal.com 注册账号、保存 DIY 设计或提交订单时，我们会收集你的用户名、电子邮箱、昵称、选填联系电话、收货/账单地址及订单记录。'],
                ['2. 支付信息安全', '银行卡及支付敏感信息均在合作支付机构符合 PCI-DSS 标准的独立安全 iFrame 组件中加密提交，MOTIF 服务器不接触也不存储你的完整卡号或安全码（CVV）。'],
                ['3. 信息用途', '我们仅将上述信息用于手工制作与履约发货、同步订单与物流状态、保存你的 DIY 设计方案以及提供你主动参与的社区互动功能。'],
                ['4. 联系我们', '如需查询、更正或删除个人账号数据，请发送邮件至 support@motifcrystal.com。']
            ]
        }
    },
    terms: {
        en: {
            eyebrow: 'LEGAL / TERMS',
            title: 'Terms of Service',
            updated: 'Effective Date: December 2026',
            sections: [
                ['1. Natural Material Variations', 'MOTIF crafts jewelry with natural gemstones and mineral beads. Subtle variations in color, clarity, inclusions, and surface texture are inherent qualities of natural stones rather than defects.'],
                ['2. Orders & Pricing', 'All orders are subject to stock availability and payment confirmation. Custom DIY bracelets are handcrafted according to your submitted bead arrangement and wrist measurement.'],
                ['3. Community Content', 'By publishing a bracelet design or comment in MOTIF Community, you confirm the content is respectful and does not infringe third-party rights. MOTIF reserves the right to remove inappropriate content.'],
                ['4. Contact', 'Questions regarding these Terms may be directed to support@motifcrystal.com.']
            ]
        },
        'zh-CN': {
            eyebrow: '法律与合规 / 服务条款',
            title: '服务条款',
            updated: '生效日期：2026 年 12 月',
            sections: [
                ['1. 天然材质说明', 'MOTIF 甄选天然晶石与矿物珠饰。每颗天然矿石在色泽深浅、冰裂、棉絮与纹理上的细微差异属于自然属性，并非质量瑕疵。'],
                ['2. 订单与定制说明', '所有订单以实际库存与支付确认为准。DIY 定制手串将严格按照你确认的配饰顺序与手围尺寸进行手工穿制。'],
                ['3. 社区规范', '在 MOTIF 灵感社区发布作品或留言时，请遵守友善交流原则并确保内容合法合规，平台有权清理违规信息。'],
                ['4. 联系方式', '如对本服务条款有任何疑问，请联系 support@motifcrystal.com。']
            ]
        }
    },
    shipping: {
        en: {
            eyebrow: 'CLIENT CARE / SHIPPING & RETURNS',
            title: 'Shipping & Returns',
            updated: 'Effective Date: December 2026',
            sections: [
                ['1. Processing Time', 'Ready-to-wear MOTIF Editions typically ship within 2–3 business days after payment confirmation. Custom DIY bracelets are handcrafted to order and ship within 3–5 business days.'],
                ['2. Delivery & Tracking', 'We ship internationally with tracked couriers. Once dispatched, you can review your order status anytime in Account Center → My Orders.'],
                ['3. Returns & Exchanges', 'Unused ready-to-wear pieces in original packaging may be returned within 14 days of delivery. Because DIY bracelets are custom-strung to your exact wrist size and arrangement, they are final sale unless damaged in transit or defective.'],
                ['4. Support', 'If your parcel arrives damaged or you need sizing assistance, please email support@motifcrystal.com with your order number.']
            ]
        },
        'zh-CN': {
            eyebrow: '客户服务 / 配送与退换',
            title: '配送与退换政策',
            updated: '生效日期：2026 年 12 月',
            sections: [
                ['1. 制作与发货时效', 'MOTIF 精选现货成品通常在支付确认后 2–3 个工作日内发出；在线 DIY 定制手串需手工穿制，通常在 3–5 个工作日内发出。'],
                ['2. 物流配送', '支持国际及本地追踪快递配送。发货后可随时前往「个人中心 → 我的订单」查看订单状态。'],
                ['3. 退换货规则', '未佩戴且包装完好的现货成品支持签收后 14 天内申请退换。DIY 定制手串系按你个人手围与排列专属制作，除运输破损或工艺质量问题外暂不支持无理由退换。'],
                ['4. 售后支持', '如包裹在运输中受损或需要售后协助，请附订单号发送邮件至 support@motifcrystal.com。']
            ]
        }
    }
}

export default function PolicyPage({ type = 'privacy' }) {
    const { lang, t } = useI18n()
    const entry = POLICY_COPY[type] || POLICY_COPY.privacy
    const copy = entry[lang] || entry.en

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'auto' })
    }, [type])

    return (
        <div className="motif-page section-shell policy-page">
            <span className="motif-eyebrow">{copy.eyebrow}</span>
            <h1>{copy.title}</h1>
            <p className="policy-updated">{copy.updated}</p>
            <div className="policy-body">
                {copy.sections.map(([heading, body]) => (
                    <section key={heading} className="policy-section">
                        <h2>{heading}</h2>
                        <p>{body}</p>
                    </section>
                ))}
            </div>
            <div className="policy-foot">
                <Link className="under-link" to="/">
                    {t('motif.backToHome')} <span>↗</span>
                </Link>
            </div>
        </div>
    )
}
