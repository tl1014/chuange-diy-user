import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useI18n } from '../i18n/I18nContext'
import '../styles/four-worlds.css'

const REALM_ORDER = ['eastern', 'color', 'arcana', 'earth']

const REALM_CONFIG = {
    eastern: {
        index: '01',
        realmClass: 'realm-eastern',
        node: { x: 0.25, y: 0.24, c: '#dfc396' },
        topImage: '/images/eastern-mountain-top.jpg',
        bottomImage: '/images/eastern-jewelry-bottom.jpg',
        en: {
            caption: 'EASTERN WISDOM',
            label: 'EASTERN ACADEMY',
            titleTop: 'Eastern',
            titleEm: 'Wisdom',
            emFirst: false,
            tags: 'PHILOSOPHY · ELEMENTS · TRADITION',
            cta: 'EXPLORE THE ACADEMY'
        },
        'zh-CN': {
            caption: '东方智慧',
            label: '东方学院',
            titleTop: '东方',
            titleEm: '智慧',
            emFirst: false,
            tags: '五行哲学 · 自然气韵 · 传统美学',
            cta: '进入学院'
        }
    },
    color: {
        index: '02',
        realmClass: 'realm-color',
        node: { x: 0.75, y: 0.24, c: '#90d8d8' },
        topImage: '/images/color-gemstone-top.jpg',
        bottomImage: '/images/color-necklace-bottom.jpg',
        en: {
            caption: 'ENERGY & COLOR',
            label: 'COLOR ACADEMY',
            titleTop: 'Energy',
            titleEm: '&',
            titleBottom: 'Color',
            tags: 'COLOR · ENERGY · EXPRESSION',
            cta: 'EXPLORE THE ACADEMY'
        },
        'zh-CN': {
            caption: '能量与色彩',
            label: '色彩学院',
            titleTop: '能量与',
            titleEm: '色彩',
            emFirst: false,
            tags: '色彩语言 · 情绪象征 · 自我探索',
            cta: '进入学院'
        }
    },
    arcana: {
        index: '03',
        realmClass: 'realm-arcana',
        node: { x: 0.25, y: 0.76, c: '#c2b0f0' },
        topImage: '/images/arcana-cosmos-top.jpg',
        bottomImage: '/images/arcana-symbols-bottom.jpg',
        en: {
            caption: 'ARCANA & COSMOS',
            label: 'ARCANA ACADEMY',
            titleTop: 'Arcana',
            titleEm: '&',
            titleBottom: 'Cosmos',
            tags: 'SYMBOLS · MYSTERY · CELESTIAL',
            cta: 'EXPLORE THE ACADEMY'
        },
        'zh-CN': {
            caption: '秘境与星象',
            label: '星象学院',
            titleTop: '秘境与',
            titleEm: '星象',
            emFirst: false,
            tags: '古老符号 · 星座神话 · 夜空灵感',
            cta: '进入学院'
        }
    },
    earth: {
        index: '04',
        realmClass: 'realm-earth',
        node: { x: 0.75, y: 0.76, c: '#b0cf9c' },
        topImage: '/images/earth-forest-top.jpg',
        bottomImage: '/images/earth-mineral-crystal.jpg',
        en: {
            caption: 'EARTH & ORIGIN',
            label: 'ORIGIN ACADEMY',
            titleTop: 'Earth',
            titleEm: '&',
            titleBottom: 'Origin',
            tags: 'MINERALS · GEOLOGY · NATURE',
            cta: 'EXPLORE THE ACADEMY'
        },
        'zh-CN': {
            caption: '大地与本源',
            label: '本源学院',
            titleTop: '大地与',
            titleEm: '本源',
            emFirst: false,
            tags: '天然矿物 · 地质形成 · 自然本真',
            cta: '进入学院'
        }
    }
}

function AcademyRevealCard({ id, isActive, lang }) {
    const visualRef = useRef(null)
    const arcSvgRef = useRef(null)
    const arcGlowRef = useRef(null)
    const arcLineRef = useRef(null)
    const topClipPathRef = useRef(null)
    const bottomClipPathRef = useRef(null)
    const topColorRef = useRef(null)
    const bottomColorRef = useRef(null)

    const config = REALM_CONFIG[id]
    const copy = config[lang] || config.en

    useEffect(() => {
        if (!isActive) return
        const visual = visualRef.current
        const arcSvg = arcSvgRef.current
        const arcGlow = arcGlowRef.current
        const arcLine = arcLineRef.current
        const topClip = topClipPathRef.current
        const bottomClip = bottomClipPathRef.current
        const topColor = topColorRef.current
        const bottomColor = bottomColorRef.current
        if (!visual || !arcSvg || !arcGlow || !arcLine || !topClip || !bottomClip) return

        const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
        let width = 1
        let height = 1
        let targetY = 0.5
        let currentY = 0.5
        let lockedEdge = null
        let rafId = 0

        const renderPaths = pos => {
            const y = pos * height
            const depth = Math.min(42, height * 0.055)
            const c1 = width * 0.28
            const c2 = width * 0.72
            const cy = y - depth
            const curve = `M 0 ${y} C ${c1} ${cy}, ${c2} ${cy}, ${width} ${y}`
            arcLine.setAttribute('d', curve)
            arcGlow.setAttribute('d', curve)
            topClip.setAttribute('d', `M 0 0 H ${width} V ${y} C ${c2} ${cy}, ${c1} ${cy}, 0 ${y} Z`)
            bottomClip.setAttribute('d', `M 0 ${y} C ${c1} ${cy}, ${c2} ${cy}, ${width} ${y} V ${height} H 0 Z`)
        }

        const updateColor = pos => {
            if (!topColor || !bottomColor) return
            if (pos >= 0.5) {
                topColor.style.opacity = '1'
                bottomColor.style.opacity = '0'
            } else {
                topColor.style.opacity = '0'
                bottomColor.style.opacity = '1'
            }
        }

        const resize = () => {
            const r = visual.getBoundingClientRect()
            if (!r.width || !r.height) return
            width = r.width
            height = r.height
            arcSvg.setAttribute('viewBox', `0 0 ${width} ${height}`)
            renderPaths(currentY)
        }

        const handlePointerY = e => {
            const r = visual.getBoundingClientRect()
            if (!r.height) return
            const raw = (e.clientY - r.top) / r.height
            const EDGE = 0.95
            if (lockedEdge === 'top') {
                if (raw <= 0.05) return
                lockedEdge = null
            } else if (lockedEdge === 'bottom') {
                if (raw >= EDGE) return
                lockedEdge = null
            }
            if (raw <= 0.05) {
                targetY = 0.05
                lockedEdge = 'top'
            } else if (raw >= EDGE) {
                targetY = EDGE
                lockedEdge = 'bottom'
            } else {
                targetY = clamp(raw, 0.05, EDGE)
            }
        }

        const onPointerDown = e => {
            if (e.target.closest('a')) return
            handlePointerY(e)
            if (visual.setPointerCapture && e.pointerId !== undefined) {
                try {
                    visual.setPointerCapture(e.pointerId)
                } catch {
                    // ignore synthetic pointer capture errors
                }
            }
        }

        const onPointerUp = e => {
            if (visual.hasPointerCapture && visual.hasPointerCapture(e.pointerId)) {
                try {
                    visual.releasePointerCapture(e.pointerId)
                } catch {
                    // ignore
                }
            }
        }

        const ro = new ResizeObserver(resize)
        ro.observe(visual)
        resize()
        updateColor(currentY)

        visual.addEventListener('pointermove', handlePointerY)
        visual.addEventListener('pointerdown', onPointerDown)
        visual.addEventListener('pointerup', onPointerUp)

        const animate = () => {
            currentY += (targetY - currentY) * 0.14
            if (Math.abs(targetY - currentY) < 0.0001) currentY = targetY
            renderPaths(currentY)
            updateColor(currentY)
            rafId = requestAnimationFrame(animate)
        }
        rafId = requestAnimationFrame(animate)

        return () => {
            cancelAnimationFrame(rafId)
            ro.disconnect()
            visual.removeEventListener('pointermove', handlePointerY)
            visual.removeEventListener('pointerdown', onPointerDown)
            visual.removeEventListener('pointerup', onPointerUp)
        }
    }, [isActive])

    return (
        <article
            className={`fw-card${isActive ? ' is-active' : ''}`}
            data-academy={id}
            aria-hidden={!isActive}
            aria-label={copy.caption}
        >
            <div className="fw-visual" ref={visualRef}>
                <div
                    className="fw-world fw-world-top"
                    style={{ clipPath: `url(#fw-top-${id})` }}
                >
                    <img className="fw-img-gray" src={config.topImage} alt={copy.caption} loading="lazy" />
                    <img ref={topColorRef} className="fw-img-color" src={config.topImage} alt="" loading="lazy" />
                </div>
                <div
                    className="fw-world fw-world-bottom"
                    style={{ clipPath: `url(#fw-bottom-${id})` }}
                >
                    <img className="fw-img-gray" src={config.bottomImage} alt="" loading="lazy" />
                    <img ref={bottomColorRef} className="fw-img-color" src={config.bottomImage} alt="" loading="lazy" />
                </div>

                <svg className="fw-svg-defs" aria-hidden="true">
                    <defs>
                        <clipPath id={`fw-top-${id}`} clipPathUnits="userSpaceOnUse">
                            <path ref={topClipPathRef} />
                        </clipPath>
                        <clipPath id={`fw-bottom-${id}`} clipPathUnits="userSpaceOnUse">
                            <path ref={bottomClipPathRef} />
                        </clipPath>
                    </defs>
                </svg>

                <svg className="fw-arc" ref={arcSvgRef} aria-hidden="true">
                    <path ref={arcGlowRef} className="fw-arc-glow" />
                    <path ref={arcLineRef} className="fw-arc-line" />
                </svg>

                <div className="fw-label">{copy.label}</div>
                <div className="fw-number">{config.index} / 04</div>
                <div className="fw-title">
                    <h3>
                        {copy.titleBottom ? (
                            <>
                                {copy.titleTop} <em>{copy.titleEm}</em>
                                <br />
                                {copy.titleBottom}
                            </>
                        ) : (
                            <>
                                {copy.titleTop}
                                <br />
                                <em>{copy.titleEm}</em>
                            </>
                        )}
                    </h3>
                    <p>{copy.tags}</p>
                </div>

                <Link
                    className="fw-enter"
                    to={`/academy/${id}`}
                    onPointerDown={e => e.stopPropagation()}
                >
                    {copy.cta} <span>↗</span>
                </Link>
                <div className="fw-index">{config.index}</div>
            </div>
        </article>
    )
}

export default function FourWorldsExplorer() {
    const { lang } = useI18n()
    const [selected, setSelected] = useState(null)
    const selectedRef = useRef(null)
    const mapArtRef = useRef(null)
    const canvasRef = useRef(null)
    const explorerRightRef = useRef(null)

    useEffect(() => {
        selectedRef.current = selected
    }, [selected])

    useEffect(() => {
        const art = mapArtRef.current
        const canvas = canvasRef.current
        if (!art || !canvas) return

        const ctx = canvas.getContext('2d')
        if (!ctx) return

        const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
        let w = 1
        let h = 1
        let dpr = 1
        let frame = 0
        let rafId = 0
        const pointer = { x: 0.5, y: 0.5 }
        const smooth = { x: 0.5, y: 0.5 }

        const stars = Array.from({ length: 90 }, () => ({
            x: Math.random(),
            y: Math.random(),
            r: 0.35 + Math.random() * 1.2,
            p: Math.random() * Math.PI * 2,
            s: 0.008 + Math.random() * 0.016
        }))

        const resize = () => {
            const r = art.getBoundingClientRect()
            w = Math.max(1, r.width)
            h = Math.max(1, r.height)
            dpr = Math.min(window.devicePixelRatio || 1, 2)
            canvas.width = Math.round(w * dpr)
            canvas.height = Math.round(h * dpr)
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        }

        const ro = new ResizeObserver(resize)
        ro.observe(art)
        resize()

        const onMove = e => {
            const r = art.getBoundingClientRect()
            if (!r.width || !r.height) return
            pointer.x = (e.clientX - r.left) / r.width
            pointer.y = (e.clientY - r.top) / r.height
            art.style.setProperty('--mx', String(pointer.x))
            art.style.setProperty('--my', String(pointer.y))
        }

        const onLeave = () => {
            pointer.x = 0.5
            pointer.y = 0.5
            art.style.setProperty('--mx', '0.5')
            art.style.setProperty('--my', '0.5')
        }

        art.addEventListener('pointermove', onMove)
        art.addEventListener('pointerleave', onLeave)

        const drawRoute = (a, b, t, color, active) => {
            const dx = b.x - a.x
            const dy = b.y - a.y
            const c1 = { x: a.x + dx * 0.25, y: a.y + dy * 0.08 }
            const c2 = { x: a.x + dx * 0.75, y: b.y - dy * 0.08 }

            ctx.beginPath()
            ctx.moveTo(a.x * w, a.y * h)
            ctx.bezierCurveTo(c1.x * w, c1.y * h, c2.x * w, c2.y * h, b.x * w, b.y * h)
            ctx.strokeStyle = color
            ctx.globalAlpha = active ? 0.52 : 0.16
            ctx.lineWidth = active ? 1.5 : 0.8
            ctx.stroke()

            const pulse = (t * 0.0055) % 1
            const mt = 1 - pulse
            const x =
                mt ** 3 * a.x +
                3 * mt ** 2 * pulse * c1.x +
                3 * mt * pulse ** 2 * c2.x +
                pulse ** 3 * b.x
            const y =
                mt ** 3 * a.y +
                3 * mt ** 2 * pulse * c1.y +
                3 * mt * pulse ** 2 * c2.y +
                pulse ** 3 * b.y

            ctx.beginPath()
            ctx.arc(x * w, y * h, active ? 2.5 : 1.4, 0, Math.PI * 2)
            ctx.fillStyle = color
            ctx.globalAlpha = active ? 0.95 : 0.5
            ctx.shadowBlur = active ? 13 : 6
            ctx.shadowColor = color
            ctx.fill()
            ctx.shadowBlur = 0
            ctx.globalAlpha = 1
        }

        const renderFrame = () => {
            frame += 1
            smooth.x += (pointer.x - smooth.x) * 0.045
            smooth.y += (pointer.y - smooth.y) * 0.045
            ctx.clearRect(0, 0, w, h)

            stars.forEach(s => {
                const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(frame * s.s + s.p))
                ctx.beginPath()
                ctx.arc(s.x * w, s.y * h, s.r * tw, 0, Math.PI * 2)
                ctx.fillStyle = '#fff4df'
                ctx.globalAlpha = 0.18 + tw * 0.45
                ctx.fill()
            })
            ctx.globalAlpha = 1

            const cur = selectedRef.current
            const core = { x: 0.5, y: 0.5 }
            REALM_ORDER.forEach(id => {
                const n = REALM_CONFIG[id].node
                drawRoute(core, n, frame, n.c, id === cur)
            })

            REALM_ORDER.forEach(id => {
                const n = REALM_CONFIG[id].node
                const active = id === cur
                const x = n.x * w + (smooth.x - 0.5) * (active ? 12 : 5)
                const y = n.y * h + (smooth.y - 0.5) * (active ? 12 : 5)
                ctx.beginPath()
                ctx.arc(
                    x,
                    y,
                    active ? 14 + Math.sin(frame * 0.07) * 2 : 5 + Math.sin(frame * 0.04) * 1.2,
                    0,
                    Math.PI * 2
                )
                ctx.strokeStyle = n.c
                ctx.globalAlpha = active ? 0.42 : 0.14
                ctx.lineWidth = 1
                ctx.stroke()
                ctx.globalAlpha = 1
            })

            if (!reducedMotion) {
                rafId = requestAnimationFrame(renderFrame)
            }
        }

        renderFrame()

        return () => {
            cancelAnimationFrame(rafId)
            ro.disconnect()
            art.removeEventListener('pointermove', onMove)
            art.removeEventListener('pointerleave', onLeave)
        }
    }, [])

    const handleSelectRealm = id => {
        setSelected(id)
        if (window.innerWidth <= 820 && explorerRightRef.current) {
            explorerRightRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
        }
    }

    const activeLabel = selected
        ? (REALM_CONFIG[selected][lang] || REALM_CONFIG[selected].en).caption
        : null

    const isZh = lang === 'zh-CN'

    return (
        <div className="fw-shell">
            {/* LEFT: Interactive Fictional Universe Map */}
            <aside className="fw-universe-panel" aria-label={isZh ? 'MOTIF 幻想宇宙星图' : 'MOTIF fictional universe map'}>
                <div className="fw-map-topline">
                    <span>{isZh ? 'MOTIF · 内在宇宙' : 'MOTIF · THE INNER UNIVERSE'}</span>
                    <span>ATLAS 01 — 04</span>
                </div>
                <div className="fw-map-heading">
                    <h3>
                        {isZh ? (
                            <>四大<em>学院</em></>
                        ) : (
                            <>Four <em>Academies</em></>
                        )}
                    </h3>
                    <p>{isZh ? '四大学院的灵感星域图谱' : 'A COSMOLOGY OF FOUR CREATIVE ACADEMIES'}</p>
                </div>
                <div className="fw-map-compass" aria-hidden="true">✳</div>

                <div className="fw-map-stage">
                    <div
                        className={`fw-map-art${selected ? ' has-selection' : ''}`}
                        ref={mapArtRef}
                        role="group"
                        aria-label={isZh ? '四大学院星域' : 'Four fictional academy realms'}
                    >
                        <canvas className="fw-map-motion" ref={canvasRef} aria-hidden="true" />
                        <div className="fw-map-energy-veil" aria-hidden="true" />
                        <img
                            className="fw-map-artwork"
                            src="/academies/world-map.jpg"
                            alt={isZh ? 'MOTIF 四大学院浮空宇宙地图' : 'A fictional universe of four distinct floating realms'}
                            loading="lazy"
                        />

                        {REALM_ORDER.map(id => {
                            const cfg = REALM_CONFIG[id]
                            const copy = cfg[lang] || cfg.en
                            const active = selected === id
                            return (
                                <button
                                    key={id}
                                    type="button"
                                    className={`fw-map-realm ${cfg.realmClass}${active ? ' is-active' : ''}`}
                                    aria-pressed={active}
                                    aria-label={copy.caption}
                                    onClick={() => handleSelectRealm(id)}
                                >
                                    <span className="fw-realm-pulse" />
                                    <span className="fw-realm-caption">
                                        <b>{cfg.index}</b> {copy.caption}
                                    </span>
                                </button>
                            )
                        })}

                        <div className="fw-map-core" aria-hidden="true">
                            <span>✦</span>
                        </div>
                    </div>
                </div>

                <div className="fw-map-hint">
                    <span>{isZh ? '点击星图探索对应学院' : 'SELECT AN ACADEMY TO EXPLORE'}</span>
                    <b>✦ &nbsp; {isZh ? '四大学院 / 一方宇宙' : 'FOUR ACADEMIES / ONE UNIVERSE'}</b>
                </div>
            </aside>

            {/* RIGHT: Two-Image Curved Reveal Explorer */}
            <div className="fw-image-explorer" ref={explorerRightRef}>
                <div className="fw-explorer-head">
                    <span>
                        {isZh ? '四大学院' : 'THE FOUR ACADEMIES'}
                        {activeLabel ? ` · ${activeLabel}` : ''}
                    </span>
                    <span>{isZh ? '上下滑动光弧，揭示学院视界' : 'MOVE THE CURVE TO REVEAL EACH ACADEMY'}</span>
                </div>

                <div className="fw-layout">
                    {!selected && (
                        <div className="fw-empty" aria-live="polite">
                            <div className="fw-empty-orbit">
                                <img
                                    className="fw-empty-mark"
                                    src="/brand/motif-mark.svg"
                                    alt=""
                                    aria-hidden="true"
                                />
                            </div>
                            <div className="fw-empty-kicker">
                                {isZh ? '灵感之旅由此开启' : 'YOUR JOURNEY BEGINS HERE'}
                            </div>
                            <h3>
                                {isZh ? (
                                    <>选择你的<br /><em>学院。</em></>
                                ) : (
                                    <>Choose an<br /><em>academy.</em></>
                                )}
                            </h3>
                            <p>
                                {isZh
                                    ? '在左侧星图点选四大学院之一，揭示它的材质故事、双重视界与专属灵感。'
                                    : 'Select one of the four academies on the map to reveal its stories, materials and inspirations.'}
                            </p>
                            <div className="fw-empty-index">
                                {isZh ? '尚未选择学院 · 00 / 04' : 'NO ACADEMY SELECTED · 00 / 04'}
                            </div>
                        </div>
                    )}

                    {REALM_ORDER.map(id => (
                        <AcademyRevealCard
                            key={id}
                            id={id}
                            isActive={selected === id}
                            lang={lang}
                        />
                    ))}
                </div>

                <div className="fw-footer">
                    <span>{isZh ? '四种凝视自然与材质的方式' : 'FOUR WAYS TO LOOK CLOSER'}</span>
                    <span>{isZh ? '星图点选与右侧学院实时联动' : 'MAP SELECTION SYNCHRONIZES WITH EACH ACADEMY'}</span>
                </div>
            </div>
        </div>
    )
}
