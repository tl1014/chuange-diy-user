import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import request, { clearToken, getErrorMessage, getToken } from './utils/request'
import { API_ENDPOINTS } from './config/api'
import {
  computeBoardMetrics,
  computeOrganizedPositions,
  diyType,
  exportBoardDesignImage,
  findInsertionAngle,
  normalizeAngle,
  positionFromAngle,
  productLengthMm
} from './utils/braceletGeometry'
import { isAccessoryImage, makeAccessoryBackgroundTransparent } from './utils/imageTransparent'
import { useI18n } from './i18n/I18nContext'
import { ACADEMIES_DATA, ACADEMY_KEYS } from './data/academies'
import BraceletBoard from './components/BraceletBoard'
import ProductCatalog from './components/ProductCatalog'
import SaveDesignModal from './components/SaveDesignModal'
import CheckoutModal from './components/CheckoutModal'
import FiveElements from './components/FiveElements'
import AuthPage from './components/AuthPage'
import AccountCenter from './components/AccountCenter'
import DesignSharePage from './components/DesignSharePage'
import HomePage from './components/HomePage'
import CommunityPage from './components/CommunityPage'
import AcademyPage from './components/AcademyPage'
import ProductDetailPage from './components/ProductDetailPage'
import EmbeddedCheckoutPage from './components/EmbeddedCheckoutPage'
import PaymentResultPage from './components/PaymentResultPage'
import PolicyPage from './components/PolicyPage'
import AppModal from './components/AppModal'
import './styles/motif.css'
import './styles/shop.css'

const CATALOG_PAGE_SIZE = 12
const TOAST_DURATION_MS = 1500
const TOAST_FADE_MS = 300
const MIN_WRIST_CM = 8
const MAX_WRIST_CM = 25

export default function App() {
  const { lang, toggleLang, t } = useI18n()
  const navigate = useNavigate()
  const location = useLocation()
  const [currentUser, setCurrentUser] = useState(null)
  const [authReady, setAuthReady] = useState(() => !getToken())
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [page, setPage] = useState(0)
  const [totalElements, setTotalElements] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [categoryId, setCategoryId] = useState(null)
  const [activeMainCategory, setActiveMainCategory] = useState(null)
  const [keyword, setKeyword] = useState('')
  const [selected, setSelected] = useState([])
  const [positions, setPositions] = useState([])
  const [wristCm, setWristCm] = useState(16)
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState(null)
  const [modalConfig, setModalConfig] = useState(null)
  const [modalBusy, setModalBusy] = useState(false)
  const [saveOpen, setSaveOpen] = useState(false)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [directOrderDraft, setDirectOrderDraft] = useState(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [imageSizes, setImageSizes] = useState({})
  const [transparentImages, setTransparentImages] = useState({})
  const [fiveRecommendation, setFiveRecommendation] = useState(null)

  const setMessage = useCallback(text => {
    if (!text) {
      setToast(null)
      return
    }
    setToast({ id: Date.now() + Math.random(), text, closing: false })
  }, [])

  const toastId = toast?.id
  const toastClosing = toast?.closing

  useEffect(() => {
    if (!toastId) return
    const fadeTimer = setTimeout(() => {
      setToast(prev => (prev && prev.id === toastId ? { ...prev, closing: true } : prev))
    }, TOAST_DURATION_MS)
    return () => clearTimeout(fadeTimer)
  }, [toastId])

  useEffect(() => {
    if (!toastId || !toastClosing) return
    const removeTimer = setTimeout(() => {
      setToast(prev => (prev && prev.id === toastId ? null : prev))
    }, TOAST_FADE_MS)
    return () => clearTimeout(removeTimer)
  }, [toastId, toastClosing])

  const boardRef = useRef(null)
  const searchTimerRef = useRef(null)
  const requestIdRef = useRef(0)
  const processingTransparentRef = useRef(new Set())

  const stateRef = useRef({
    categoryId,
    keyword,
    page,
    fiveRecommendation,
    selected,
    positions,
    wristCm,
    imageSizes,
    transparentImages,
    t
  })

  useEffect(() => {
    stateRef.current = {
      categoryId,
      keyword,
      page,
      fiveRecommendation,
      selected,
      positions,
      wristCm,
      imageSizes,
      transparentImages,
      t
    }
  }, [categoryId, keyword, page, fiveRecommendation, selected, positions, wristCm, imageSizes, transparentImages, t])

  const loadProducts = useCallback(async ({ nextCategoryId, nextKeyword, nextPage, nextElementTypes } = {}) => {
    const resolvedCategoryId =
        nextCategoryId === undefined ? stateRef.current.categoryId : nextCategoryId
    const resolvedKeyword =
        nextKeyword === undefined ? stateRef.current.keyword : nextKeyword
    const resolvedPage =
        nextPage === undefined ? stateRef.current.page : nextPage
    const resolvedElementTypes =
        nextElementTypes === undefined
            ? (stateRef.current.fiveRecommendation?.targetKeys || [])
            : nextElementTypes

    const currentRequest = ++requestIdRef.current
    setLoading(true)

    const params = {
      productType: 'DIY_MATERIAL',
      grouped: true,
      page: resolvedPage,
      size: CATALOG_PAGE_SIZE
    }
    if (resolvedCategoryId) params.categoryId = resolvedCategoryId
    const trimmedKeyword = String(resolvedKeyword ?? '').trim()
    if (trimmedKeyword) params.keyword = trimmedKeyword
    if (Array.isArray(resolvedElementTypes) && resolvedElementTypes.length > 0) {
      params.elementTypes = resolvedElementTypes.join(',')
    }

    try {
      const response = await request.get(API_ENDPOINTS.PRODUCTS, { params })
      if (currentRequest !== requestIdRef.current) return
      const data = response.data || {}
      setProducts(Array.isArray(data.content) ? data.content : [])
      setPage(Number.isInteger(data.page) ? data.page : resolvedPage)
      setTotalElements(Number(data.totalElements ?? 0))
      setTotalPages(Number(data.totalPages ?? 0))
    } catch (error) {
      if (currentRequest !== requestIdRef.current) return
      const curT = stateRef.current.t
      setMessage(
          curT('messages.loadProductsFailed', {
            err: getErrorMessage(error, curT('messages.requestFailed'), curT)
          })
      )
    } finally {
      if (currentRequest === requestIdRef.current) {
        setLoading(false)
      }
    }
  }, [setMessage])

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        const res = await request.get(API_ENDPOINTS.CATEGORIES)
        if (!active) return
        setCategories(Array.isArray(res.data) ? res.data : [])
        await loadProducts({ nextCategoryId: null, nextKeyword: '', nextPage: 0, nextElementTypes: [] })
      } catch (error) {
        if (!active) return
        const curT = stateRef.current.t
        setMessage(
            curT('messages.loadInitFailed', {
              err: getErrorMessage(error, curT('messages.backendHint'), curT)
            })
        )
      }
    })()

    return () => {
      active = false
      clearTimeout(searchTimerRef.current)
      requestIdRef.current += 1
    }
  }, [loadProducts, setMessage])

  useEffect(() => {
    let active = true
    if (getToken()) {
      request
          .get(API_ENDPOINTS.AUTH_ME)
          .then(res => {
            if (active && res.data) {
              setCurrentUser(res.data)
            }
          })
          .catch(() => {
            if (active) {
              clearToken()
              setCurrentUser(null)
            }
          })
          .finally(() => {
            if (active) setAuthReady(true)
          })
    }

    function handleUnauthorized() {
      setCurrentUser(null)
      setAuthReady(true)
      setMessage(stateRef.current.t('messages.sessionExpired'))
      navigate('/login')
    }

    window.addEventListener('auth:unauthorized', handleUnauthorized)
    return () => {
      active = false
      window.removeEventListener('auth:unauthorized', handleUnauthorized)
    }
  }, [navigate, setMessage])

  useEffect(() => {
    function handleResize() {
      const { selected: curSelected, positions: curPositions, wristCm: curWrist, imageSizes: curSizes } =
          stateRef.current
      if (!curSelected.length) return
      const rect = boardRef.current?.getBoundingClientRect()
      const metrics = computeBoardMetrics({
        size: rect ? { width: rect.width, height: rect.height } : null,
        wristCm: curWrist,
        selected: curSelected,
        imageSizes: curSizes
      })
      setPositions(curPositions.map(pos => positionFromAngle(pos?.angle ?? -Math.PI / 2, metrics)))
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  function handleKeywordChange(nextKeyword) {
    setKeyword(nextKeyword)
    setPage(0)
    clearTimeout(searchTimerRef.current)
    searchTimerRef.current = setTimeout(() => {
      loadProducts({ nextCategoryId: stateRef.current.categoryId, nextKeyword, nextPage: 0 })
    }, 300)
  }

  async function handleSelectMainCategory(category) {
    const id = category ? category.id : null
    clearTimeout(searchTimerRef.current)
    setActiveMainCategory(id)
    setCategoryId(id)
    setPage(0)
    await loadProducts({ nextCategoryId: id, nextKeyword: keyword, nextPage: 0 })
  }

  async function handleSelectSubCategory(category) {
    clearTimeout(searchTimerRef.current)
    setCategoryId(category.id)
    setPage(0)
    await loadProducts({ nextCategoryId: category.id, nextKeyword: keyword, nextPage: 0 })
  }

  async function handleSelectAllSubCategories() {
    clearTimeout(searchTimerRef.current)
    setCategoryId(activeMainCategory)
    setPage(0)
    await loadProducts({ nextCategoryId: activeMainCategory, nextKeyword: keyword, nextPage: 0 })
  }

  async function handlePageChange(nextPageOneBased) {
    const nextPage = Math.max(0, Number(nextPageOneBased) - 1)
    clearTimeout(searchTimerRef.current)
    setPage(nextPage)
    await loadProducts({ nextPage })
  }

  const handleProductImageLoad = useCallback(async (product, event) => {
    const img = event?.target
    if (!img?.naturalWidth || !img?.naturalHeight || !product?.id) return

    setImageSizes(prev => ({
      ...prev,
      [product.id]: { width: img.naturalWidth, height: img.naturalHeight }
    }))

    const { transparentImages: cachedMap } = stateRef.current
    if (
        !isAccessoryImage(product) ||
        cachedMap[product.id] ||
        processingTransparentRef.current.has(product.id)
    ) {
      return
    }

    processingTransparentRef.current.add(product.id)
    try {
      const transparentUrl = await makeAccessoryBackgroundTransparent(img)
      if (transparentUrl) {
        setTransparentImages(prev => ({ ...prev, [product.id]: transparentUrl }))
      }
    } finally {
      processingTransparentRef.current.delete(product.id)
    }
  }, [])

  function handleOrganize() {
    const rect = boardRef.current?.getBoundingClientRect()
    const metrics = computeBoardMetrics({
      size: rect ? { width: rect.width, height: rect.height } : null,
      wristCm,
      selected,
      imageSizes
    })
    const res = computeOrganizedPositions({
      selected,
      currentPositions: positions,
      wristCm,
      imageSizes,
      metrics,
      t
    })
    setMessage(res.message)
    if (res.ok) setPositions(res.positions)
    return res.ok
  }

  function handleAddProduct(product) {
    if (!product || !product.id) {
      setMessage(t('messages.productIncomplete'))
      return
    }
    if (Number(product.stock ?? 0) <= 0) {
      setMessage(lang === 'en' ? 'This size is currently out of stock.' : '该尺寸暂时缺货')
      return
    }
    const length = productLengthMm(product)
    if (!Number.isFinite(length) || length <= 0) {
      setMessage(t('messages.productNoSize'))
      return
    }

    const currentTotal = selected.reduce((sum, p) => sum + productLengthMm(p), 0)
    const maxDiyLengthMm = (Number(wristCm || 0) + 1) * 10
    const maxDiyCm = Number(wristCm || 0) + 1

    if (currentTotal + length > maxDiyLengthMm + 0.001) {
      setMessage(t('messages.reachMaxLength', { cm: maxDiyCm.toFixed(1) }))
      return
    }

    const rect = boardRef.current?.getBoundingClientRect()
    const metrics = computeBoardMetrics({
      size: rect ? { width: rect.width, height: rect.height } : null,
      wristCm,
      selected,
      imageSizes
    })

    const insertAngle = findInsertionAngle({
      selected,
      currentPositions: positions,
      wristCm,
      imageSizes
    })
    const newItem = {
      ...product,
      diyType: diyType(product),
      key: crypto.randomUUID()
    }
    const nextSelected = [...selected, newItem]
    const nextPositions = [...positions, positionFromAngle(insertAngle, metrics)]

    const organized = computeOrganizedPositions({
      selected: nextSelected,
      currentPositions: nextPositions,
      wristCm,
      imageSizes,
      metrics,
      t
    })

    if (!organized.ok) {
      setMessage(organized.message || t('messages.insufficientSpace'))
      return
    }

    const displayName = lang === 'en' && product.nameEn ? product.nameEn : product.name
    setSelected(nextSelected)
    setPositions(organized.positions)
    setMessage(t('messages.addedSuccess', { name: displayName }))
  }

  function handleSwapItemVariant(index, nextVariant) {
    const current = selected[index]
    if (!current || !nextVariant || current.id === nextVariant.id) return
    if (Number(nextVariant.stock ?? 0) <= 0) {
      setMessage(lang === 'en' ? 'This size is currently out of stock.' : '该尺寸暂时缺货')
      return
    }
    const replacement = {
      ...nextVariant,
      diyType: diyType(nextVariant),
      key: current.key,
      flipped: current.flipped,
      variants: current.variants
    }
    const nextSelected = selected.map((item, i) => (i === index ? replacement : item))
    const nextTotal = nextSelected.reduce((sum, p) => sum + productLengthMm(p), 0)
    const maxDiyLengthMm = (Number(wristCm || 0) + 1) * 10
    const maxDiyCm = Number(wristCm || 0) + 1
    if (nextTotal > maxDiyLengthMm + 0.001) {
      setMessage(t('messages.reachMaxLength', { cm: maxDiyCm.toFixed(1) }))
      return
    }
    const rect = boardRef.current?.getBoundingClientRect()
    const metrics = computeBoardMetrics({
      size: rect ? { width: rect.width, height: rect.height } : null,
      wristCm,
      selected: nextSelected,
      imageSizes
    })
    const organized = computeOrganizedPositions({
      selected: nextSelected,
      currentPositions: positions,
      wristCm,
      imageSizes,
      metrics,
      t
    })
    if (!organized.ok) {
      setMessage(organized.message || t('messages.insufficientSpace'))
      return
    }
    setSelected(nextSelected)
    setPositions(organized.positions)
    const sizeText = nextVariant.diameterMm ? `${Number(nextVariant.diameterMm)}mm` : ''
    setMessage(lang === 'en' ? `Switched to ${sizeText}` : `已切换为 ${sizeText}`)
  }

  function handleWristChange(nextWrist) {
    const prevWrist = wristCm
    const numWrist = Number(nextWrist)
    if (!Number.isFinite(numWrist) || numWrist < MIN_WRIST_CM || numWrist > MAX_WRIST_CM) {
      setMessage(t('errors.code_1403'))
      return
    }

    const currentTotal = selected.reduce((sum, p) => sum + productLengthMm(p), 0)
    if (currentTotal > (numWrist + 1) * 10 + 0.001) {
      setMessage(t('messages.wristTooSmall'))
      return
    }

    const rect = boardRef.current?.getBoundingClientRect()
    const metrics = computeBoardMetrics({
      size: rect ? { width: rect.width, height: rect.height } : null,
      wristCm: numWrist,
      selected,
      imageSizes
    })
    const organized = computeOrganizedPositions({
      selected,
      currentPositions: positions,
      wristCm: numWrist,
      imageSizes,
      metrics,
      t
    })

    if (!organized.ok) {
      setWristCm(prevWrist)
      setMessage(t('messages.wristNoFit'))
      return
    }

    setWristCm(numWrist)
    setPositions(organized.positions)
  }

  function handleFlipItem(index) {
    if (index == null || !selected[index]) return
    setSelected(prev =>
        prev.map((item, i) => (i === index ? { ...item, flipped: !item.flipped } : item))
    )
  }

  function handleRemoveItem(index) {
    const nextSelected = selected.filter((_, i) => i !== index)
    const nextPositions = positions.filter((_, i) => i !== index)

    if (!nextSelected.length) {
      setSelected([])
      setPositions([])
      return
    }

    const rect = boardRef.current?.getBoundingClientRect()
    const metrics = computeBoardMetrics({
      size: rect ? { width: rect.width, height: rect.height } : null,
      wristCm,
      selected: nextSelected,
      imageSizes
    })
    const organized = computeOrganizedPositions({
      selected: nextSelected,
      currentPositions: nextPositions,
      wristCm,
      imageSizes,
      metrics,
      t
    })

    setSelected(nextSelected)
    setPositions(organized.ok ? organized.positions : nextPositions)
  }

  function handleClear(confirmUser = true) {
    if (confirmUser && selected.length > 0) {
      setModalConfig({
        title: t('modal.confirmClearTitle'),
        message: t('messages.confirmClear'),
        confirmText: t('modal.btnConfirmClear'),
        cancelText: t('common.cancel'),
        tone: 'danger',
        showCancel: true,
        onConfirm: () => {
          setSelected([])
          setPositions([])
          setModalConfig(null)
        }
      })
      return
    }
    setSelected([])
    setPositions([])
  }

  function buildDesignItems() {
    return selected
        .map((product, index) => ({
          product,
          orderAngle: normalizeAngle((positions[index]?.angle ?? -Math.PI / 2) + Math.PI / 2)
        }))
        .sort((a, b) => a.orderAngle - b.orderAngle)
        .map(({ product }) => ({
          productId: product.id,
          flipped: !!product.flipped
        }))
  }

  function handleLoadDesignToBoard(design) {
    const rawItems = Array.isArray(design?.items) ? design.items : []
    const validItems = rawItems
        .filter(item => item && item.id)
        .map(item => ({
          ...item,
          diyType: diyType(item),
          flipped: !!item.flipped,
          key: crypto.randomUUID()
        }))

    if (!validItems.length) {
      setMessage(t('share.noLoadableItems'))
      return
    }

    const rawWrist = Number(design?.wristCm)
    const nextWrist = Number.isFinite(rawWrist)
        ? Math.min(MAX_WRIST_CM, Math.max(MIN_WRIST_CM, rawWrist))
        : 16

    const metrics = computeBoardMetrics({
      size: null,
      wristCm: nextWrist,
      selected: validItems,
      imageSizes
    })
    const initialPositions = validItems.map((_, index) =>
        positionFromAngle(-Math.PI / 2 + (index / validItems.length) * Math.PI * 2, metrics)
    )
    const organized = computeOrganizedPositions({
      selected: validItems,
      currentPositions: initialPositions,
      wristCm: nextWrist,
      imageSizes,
      metrics,
      t
    })

    setWristCm(nextWrist)
    setSelected(validItems)
    setPositions(organized.ok ? organized.positions : initialPositions)
    navigate('/diy')
    setMessage(t('share.loadedToDiy'))
  }

  function buildGroupedItems() {
    const map = new Map()
    selected.forEach(p => map.set(p.id, (map.get(p.id) || 0) + 1))
    return [...map.entries()].map(([productId, quantity]) => ({ productId, quantity }))
  }

  async function uploadCurrentDesignImage() {
    return exportBoardDesignImage({
      boardEl: boardRef.current,
      selected,
      positions,
      wristCm,
      imageSizes,
      transparentImages,
      onCacheTransparent: (id, url) =>
          setTransparentImages(prev => ({ ...prev, [id]: url })),
      onRecordImageSize: (id, size) =>
          setImageSizes(prev => ({ ...prev, [id]: size })),
      t
    })
  }

  async function handleConfirmSave({ title }) {
    if (submitting) return
    if (!currentUser) {
      setSaveOpen(false)
      setMessage(t('messages.loginRequiredToSave'))
      navigate('/login?redirect=/diy')
      return
    }
    setSubmitting(true)
    try {
      setMessage(t('messages.uploadingImage'))
      const imageUrl = await uploadCurrentDesignImage()
      const saved = await request
          .post(API_ENDPOINTS.DESIGNS, {
            title,
            wristCm,
            items: buildDesignItems(),
            imageUrl
          })
          .then(r => r.data)
      setSaveOpen(false)
      setMessage(t('messages.saveSuccessWithCode', { code: saved?.shareCode || '' }))
    } catch (e) {
      setMessage(t('messages.saveFailed', { err: getErrorMessage(e, t('messages.requestFailed'), t) }))
    } finally {
      setSubmitting(false)
    }
  }

  async function handleConfirmOrder(checkoutData) {
    if (submitting) return
    if (!currentUser) {
      setCheckoutOpen(false)
      setDirectOrderDraft(null)
      setMessage(t('messages.loginRequiredToOrder'))
      navigate('/login?redirect=/diy')
      return
    }
    setSubmitting(true)
    try {
      let orderPayload
      if (directOrderDraft?.product) {
        orderPayload = {
          ...checkoutData,
          items: [
            {
              productId: directOrderDraft.product.id,
              quantity: directOrderDraft.quantity || 1
            }
          ]
        }
      } else {
        const designImageUrl = await uploadCurrentDesignImage()
        orderPayload = {
          ...checkoutData,
          items: buildGroupedItems(),
          wristCm,
          designItems: buildDesignItems(),
          designImageUrl
        }
      }

      const order = await request
          .post(API_ENDPOINTS.ORDERS, orderPayload)
          .then(r => r.data)

      setCheckoutOpen(false)
      setDirectOrderDraft(null)
      navigate(`/checkout/${order.id}`)
    } catch (e) {
      setMessage(t('messages.orderFailed', { err: getErrorMessage(e, t('messages.requestFailed'), t) }))
    } finally {
      setSubmitting(false)
    }
  }

  const totalPrice = selected.reduce((sum, p) => sum + Number(p.price || 0), 0)

  const selectedSummary = (() => {
    const map = new Map()
    for (const product of selected) {
      const displayName = lang === 'en' && product.nameEn ? product.nameEn : product.name
      const current = map.get(product.id) || {
        productId: product.id,
        name: displayName,
        quantity: 0,
        unitPrice: Number(product.price || 0)
      }
      current.quantity += 1
      map.set(product.id, current)
    }
    return [...map.values()].map(item => ({
      ...item,
      subtotal: item.quantity * item.unitPrice
    }))
  })()

  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.slice(1)
      setTimeout(() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' })
      }, 60)
    } else {
      window.scrollTo(0, 0)
    }
  }, [location.pathname, location.hash])

  const currentPath = location.pathname
  const showHero = currentPath === '/diy'

  function handleNavTo(path) {
    setMenuOpen(false)
    navigate(path)
  }

  function handleBuyFinishedProduct(product, quantity = 1) {
    if (!currentUser) {
      setMessage(t('messages.loginRequiredToOrder'))
      navigate(`/login?redirect=${encodeURIComponent(location.pathname)}`)
      return
    }
    setDirectOrderDraft({ product, quantity })
    setCheckoutOpen(true)
  }

  function handleLogout() {
    clearToken()
    setCurrentUser(null)
    setMessage(t('messages.logoutSuccess'))
    if (currentPath.startsWith('/account')) {
      navigate('/')
    }
  }

  function handleAuthSuccess(profile, action) {
    setCurrentUser(profile)
    const params = new URLSearchParams(location.search)
    const redirect = params.get('redirect')
    const safeRedirect = redirect && redirect.startsWith('/') ? redirect : '/'
    navigate(safeRedirect, { replace: true })
    setMessage(
        action === 'register'
            ? t('messages.registerSuccess', { name: profile?.name || profile?.username || '' })
            : t('messages.loginSuccess', { name: profile?.name || profile?.username || '' })
    )
  }

  return (
      <div className="shop">
        <div className="announcement">
          <span>✳</span> {t('motif.announcement')} <span>✳</span>
        </div>

        <header className="site-header">
          <button
              type="button"
              className="wordmark"
              aria-label="MOTIF home"
              onClick={() => handleNavTo('/')}
          >
            <img
                className="wordmark-emblem"
                src="/brand/motif-mark.svg"
                alt=""
                aria-hidden="true"
            />
            MOTIF<span>®</span>
          </button>

          <button
              type="button"
              className="menu-toggle"
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(prev => !prev)}
          >
            <i />
            <i />
          </button>

          <nav className={`main-nav${menuOpen ? ' open' : ''}`} aria-label="Main navigation">
            <a
                href="/#editions"
                onClick={e => {
                  e.preventDefault()
                  setMenuOpen(false)
                  if (currentPath !== '/') {
                    navigate('/')
                    setTimeout(() => {
                      document.getElementById('editions')?.scrollIntoView({ behavior: 'smooth' })
                    }, 80)
                  } else {
                    document.getElementById('editions')?.scrollIntoView({ behavior: 'smooth' })
                  }
                }}
            >
              {t('motif.navEditions')}
            </a>

            <div className="nav-dropdown">
              <button
                  type="button"
                  className={currentPath.startsWith('/academy') ? 'active' : ''}
                  onClick={() => handleNavTo('/academy/eastern')}
              >
                {t('motif.navAcademies')} <span className="chevron">⌄</span>
              </button>
              <div className="dropdown-menu">
                {ACADEMY_KEYS.map(key => {
                  const copy = ACADEMIES_DATA[key][lang] || ACADEMIES_DATA[key].en
                  return (
                      <Link
                          key={key}
                          to={`/academy/${key}`}
                          onClick={() => setMenuOpen(false)}
                      >
                        {copy.plainTitle}
                      </Link>
                  )
                })}
              </div>
            </div>

            <button
                type="button"
                className={currentPath === '/diy' ? 'active' : ''}
                onClick={() => handleNavTo('/diy')}
            >
              {t('motif.navStudio')}
            </button>

            <button
                type="button"
                className={currentPath === '/five-elements' ? 'active' : ''}
                onClick={() => handleNavTo('/five-elements')}
            >
              {t('common.navFive')}
            </button>

            <button
                type="button"
                className={currentPath === '/community' ? 'active' : ''}
                onClick={() => handleNavTo('/community')}
            >
              {t('common.navCommunity')}
            </button>
          </nav>

          <div className="header-tools">
            <button
                type="button"
                className="text-tool"
                onClick={() => handleNavTo(currentUser ? '/account' : '/login')}
                aria-label={t('common.navAccountAria')}
            >
              ♙ <span>{currentUser ? (currentUser.name || currentUser.username) : t('motif.navAccount')}</span>
            </button>

            <button
                type="button"
                className="lang-pill-tool"
                onClick={toggleLang}
                aria-label={t('common.langSwitchAria')}
            >
              {t('common.langSwitchLabel')}
            </button>
          </div>
        </header>

        {showHero && (
            <section className="hero">
              <span>{t('hero.eyebrow')}</span>
              <h1>{t('hero.title')}</h1>
              <p>{t('hero.subtitle')}</p>
            </section>
        )}

        <Routes>
          <Route
              path="/"
              element={<HomePage onBuyFinishedProduct={handleBuyFinishedProduct} />}
          />

          <Route
              path="/academy/:slug"
              element={<AcademyPage onBuyFinishedProduct={handleBuyFinishedProduct} />}
          />

          <Route
              path="/product/:id"
              element={
                <ProductDetailPage
                    onBuyFinishedProduct={handleBuyFinishedProduct}
                    onNotify={setMessage}
                />
              }
          />

          <Route
              path="/diy"
              element={
                <main>
                  <ProductCatalog
                      categories={categories}
                      products={products}
                      loading={loading}
                      page={page + 1}
                      totalElements={totalElements}
                      totalPages={totalPages}
                      categoryId={categoryId}
                      activeMainCategory={activeMainCategory}
                      keyword={keyword}
                      fiveRecommendation={fiveRecommendation}
                      onSelectMainCategory={handleSelectMainCategory}
                      onSelectSubCategory={handleSelectSubCategory}
                      onSelectAllSubCategories={handleSelectAllSubCategories}
                      onKeywordChange={handleKeywordChange}
                      onPageChange={handlePageChange}
                      onClearFiveRecommendation={() => {
                        clearTimeout(searchTimerRef.current)
                        setFiveRecommendation(null)
                        setCategoryId(null)
                        setActiveMainCategory(null)
                        setKeyword('')
                        setPage(0)
                        loadProducts({
                          nextCategoryId: null,
                          nextKeyword: '',
                          nextPage: 0,
                          nextElementTypes: []
                        })
                      }}
                      onAddProduct={handleAddProduct}
                      onProductImageLoad={handleProductImageLoad}
                  />

                  <BraceletBoard
                      boardRef={boardRef}
                      selected={selected}
                      positions={positions}
                      wristCm={wristCm}
                      imageSizes={imageSizes}
                      transparentImages={transparentImages}
                      onWristChange={handleWristChange}
                      onOrganize={handleOrganize}
                      onClear={handleClear}
                      onFlipItem={handleFlipItem}
                      onSwapItemVariant={handleSwapItemVariant}
                      onRemoveItem={handleRemoveItem}
                      onUpdatePositions={setPositions}
                      onProductImageLoad={handleProductImageLoad}
                      onOpenSave={() => {
                        if (!currentUser) {
                          setMessage(t('messages.loginRequiredToSave'))
                          navigate('/login?redirect=/diy')
                          return
                        }
                        setSaveOpen(true)
                      }}
                      onOpenCheckout={() => {
                        if (!currentUser) {
                          setMessage(t('messages.loginRequiredToOrder'))
                          navigate('/login?redirect=/diy')
                          return
                        }
                        setDirectOrderDraft(null)
                        setCheckoutOpen(true)
                      }}
                      onNotify={setMessage}
                  />
                </main>
              }
          />

          <Route
              path="/community"
              element={
                <CommunityPage
                    user={currentUser}
                    onLoadDesign={handleLoadDesignToBoard}
                    onNotify={setMessage}
                    onRequestConfirm={cfg =>
                        setModalConfig({
                          ...cfg,
                          onConfirm: async () => {
                            setModalBusy(true)
                            try {
                              await cfg.onConfirm?.()
                            } finally {
                              setModalBusy(false)
                              setModalConfig(null)
                            }
                          }
                        })
                    }
                />
              }
          />

          <Route
              path="/five-elements"
              element={
                <FiveElements
                    onUseProduct={product => {
                      navigate('/diy')
                      handleAddProduct(product)
                    }}
                    onRecommendationReady={setFiveRecommendation}
                    onShowRecommendations={() => {
                      clearTimeout(searchTimerRef.current)
                      setCategoryId(null)
                      setActiveMainCategory(null)
                      setKeyword('')
                      setPage(0)
                      navigate('/diy')
                      loadProducts({
                        nextCategoryId: null,
                        nextKeyword: '',
                        nextPage: 0,
                        nextElementTypes: stateRef.current.fiveRecommendation?.targetKeys || []
                      })
                    }}
                />
              }
          />

          <Route
              path="/login"
              element={
                currentUser ? (
                    <Navigate to="/account" replace />
                ) : (
                    <AuthPage
                        key="login"
                        initialMode="login"
                        user={currentUser}
                        onAuthSuccess={handleAuthSuccess}
                        onLogout={handleLogout}
                        onBackToDiy={() => navigate('/diy')}
                    />
                )
              }
          />

          <Route
              path="/register"
              element={
                currentUser ? (
                    <Navigate to="/account" replace />
                ) : (
                    <AuthPage
                        key="register"
                        initialMode="register"
                        user={currentUser}
                        onAuthSuccess={handleAuthSuccess}
                        onLogout={handleLogout}
                        onBackToDiy={() => navigate('/diy')}
                    />
                )
              }
          />

          <Route
              path="/account"
              element={
                !authReady ? null : currentUser ? (
                    <AccountCenter
                        user={currentUser}
                        onUserChange={setCurrentUser}
                        onLogout={handleLogout}
                        onLoadDesign={handleLoadDesignToBoard}
                        onNotify={setMessage}
                        onRequestConfirm={cfg =>
                            setModalConfig({
                              ...cfg,
                              onConfirm: async () => {
                                setModalBusy(true)
                                try {
                                  await cfg.onConfirm?.()
                                } finally {
                                  setModalBusy(false)
                                  setModalConfig(null)
                                }
                              }
                            })
                        }
                    />
                ) : (
                    <Navigate to="/login?redirect=/account" replace />
                )
              }
          />

          <Route
              path="/design/:shareCode"
              element={
                <DesignSharePage
                    onLoadDesign={handleLoadDesignToBoard}
                    onNotify={setMessage}
                />
              }
          />

          <Route
              path="/checkout/:orderId"
              element={
                !authReady ? null : currentUser ? (
                    <EmbeddedCheckoutPage
                        onNotify={setMessage}
                        onOrderPaid={() => {
                          handleClear(false)
                          loadProducts()
                        }}
                    />
                ) : (
                    <Navigate to="/login" replace />
                )
              }
          />

          <Route
              path="/payment/result"
              element={
                !authReady ? null : currentUser ? (
                    <PaymentResultPage
                        onNotify={setMessage}
                        onOrderPaid={() => {
                          handleClear(false)
                          loadProducts()
                        }}
                    />
                ) : (
                    <Navigate to="/login" replace />
                )
              }
          />

          <Route path="/privacy" element={<PolicyPage type="privacy" />} />
          <Route path="/terms" element={<PolicyPage type="terms" />} />
          <Route path="/shipping" element={<PolicyPage type="shipping" />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        <SaveDesignModal
            open={saveOpen}
            selectedCount={selected.length}
            totalPrice={totalPrice}
            submitting={submitting}
            onClose={() => setSaveOpen(false)}
            onNotify={setMessage}
            onConfirm={handleConfirmSave}
        />

        <CheckoutModal
            open={checkoutOpen}
            user={currentUser}
            selectedCount={directOrderDraft ? directOrderDraft.quantity : selected.length}
            selectedSummary={
              directOrderDraft
                  ? [
                      {
                        productId: directOrderDraft.product.id,
                        name:
                            lang === 'en' && directOrderDraft.product.nameEn
                                ? directOrderDraft.product.nameEn
                                : directOrderDraft.product.name,
                        quantity: directOrderDraft.quantity,
                        unitPrice: Number(directOrderDraft.product.price || 0),
                        subtotal: Number(directOrderDraft.product.price || 0) * directOrderDraft.quantity
                      }
                    ]
                  : selectedSummary
            }
            totalPrice={
              directOrderDraft
                  ? Number(directOrderDraft.product.price || 0) * directOrderDraft.quantity
                  : totalPrice
            }
            submitting={submitting}
            onClose={() => {
              setCheckoutOpen(false)
              setDirectOrderDraft(null)
            }}
            onNotify={setMessage}
            onConfirm={handleConfirmOrder}
        />

        <AppModal
            open={Boolean(modalConfig)}
            title={modalConfig?.title}
            message={modalConfig?.message}
            confirmText={modalConfig?.confirmText}
            cancelText={modalConfig?.cancelText}
            showCancel={modalConfig?.showCancel ?? true}
            tone={modalConfig?.tone}
            busy={modalBusy}
            onConfirm={() => modalConfig?.onConfirm?.()}
            onCancel={() => {
              if (modalConfig?.onCancel) {
                modalConfig.onCancel()
              } else {
                setModalConfig(null)
              }
            }}
        />

        <footer className="site-footer">
          <div className="footer-main">
            <div className="footer-brand">
              <button
                  type="button"
                  className="footer-logo-btn"
                  aria-label="MOTIF home"
                  onClick={() => handleNavTo('/')}
              >
                <img
                    className="footer-svg-logo"
                    src="/brand/motif-logo.svg"
                    alt="MOTIF"
                />
              </button>
              <p>
                {t('motif.footerTagline1')}
                <br />
                {t('motif.footerTagline2')}
              </p>
              <span className="footer-small">{t('motif.introKicker')}</span>
            </div>

            <div className="footer-col">
              <span>{t('motif.footerExplore')}</span>
              <Link to="/#editions">{t('motif.navEditions')}</Link>
              <Link to="/#academies">{t('motif.navAcademies')}</Link>
              <Link to="/diy">{t('motif.navStudio')}</Link>
              <Link to="/community">{t('common.navCommunity')}</Link>
            </div>

            <div className="footer-col">
              <span>{t('motif.footerHelp')}</span>
              <a href="mailto:support@motifcrystal.com">support@motifcrystal.com</a>
              <Link to="/shipping">{t('motif.accordionShipping')}</Link>
              <Link to="/privacy">Privacy Policy</Link>
              <Link to="/terms">Terms of Service</Link>
            </div>

            <div className="footer-col">
              <span>{t('motif.footerFollow')}</span>
              <Link to="/five-elements">{t('common.navFive')}</Link>
              <Link to={currentUser ? '/account' : '/login'}>{t('motif.navAccount')}</Link>
              <p>{t('motif.footerFollowNote')}</p>
            </div>
          </div>

          <div className="footer-bottom">
            <span>© 2026 MOTIF · MOTIFCRYSTAL.COM</span>
            <span className="footer-policy-links">
              <Link to="/privacy">PRIVACY</Link> · <Link to="/terms">TERMS</Link> · <Link to="/shipping">SHIPPING</Link>
            </span>
            <span>{t('motif.footerBottomRight')}</span>
          </div>
        </footer>

        {toast?.text && (
            <div
                key={toast.id}
                className={`toast${toast.closing ? ' closing' : ''}`}
                role="status"
                aria-live="polite"
                onClick={() => setToast(prev => (prev ? { ...prev, closing: true } : null))}
            >
              {toast.text}
            </div>
        )}
      </div>
  )
}