import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import request, { getErrorMessage } from '../utils/request'
import { API_ENDPOINTS } from '../config/api'
import { useI18n } from '../i18n/I18nContext'
import '../styles/home.css'
import '../styles/community.css'

const PAGE_SIZE = 12

export default function CommunityPage({ user, onLoadDesign, onNotify, onRequestConfirm }) {
    const { t } = useI18n()
    const navigate = useNavigate()
    const [searchParams, setSearchParams] = useSearchParams()
    const postIdParam = searchParams.get('postId')

    const [posts, setPosts] = useState([])
    const [page, setPage] = useState(0)
    const [totalPages, setTotalPages] = useState(0)
    const [loading, setLoading] = useState(true)

    const [publishOpen, setPublishOpen] = useState(false)
    const [myDesigns, setMyDesigns] = useState([])
    const [myDesignsLoaded, setMyDesignsLoaded] = useState(false)
    const [publishForm, setPublishForm] = useState({ designId: '', title: '', caption: '' })
    const [publishing, setPublishing] = useState(false)

    const [detail, setDetail] = useState(null)
    const [detailLoading, setDetailLoading] = useState(false)
    const [commentText, setCommentText] = useState('')
    const [replyTarget, setReplyTarget] = useState(null)
    const [commentBusy, setCommentBusy] = useState(false)

    const fetchPosts = useCallback(async (targetPage = 0) => {
        setLoading(true)
        try {
            const res = await request.get(API_ENDPOINTS.COMMUNITY_POSTS, {
                params: { page: targetPage, size: PAGE_SIZE }
            })
            const data = res.data || {}
            setPosts(Array.isArray(data.content) ? data.content : [])
            setPage(Number(data.page ?? targetPage))
            setTotalPages(Number(data.totalPages ?? 0))
        } catch (err) {
            onNotify?.(getErrorMessage(err, t('messages.requestFailed'), t))
        } finally {
            setLoading(false)
        }
    }, [onNotify, t])

    const loadPostDetail = useCallback(async postId => {
        if (!postId) return
        setDetailLoading(true)
        try {
            const res = await request.get(API_ENDPOINTS.COMMUNITY_POST_BY_ID(postId))
            setDetail(res.data || null)
        } catch (err) {
            onNotify?.(getErrorMessage(err, t('messages.requestFailed'), t))
            setDetail(null)
        } finally {
            setDetailLoading(false)
        }
    }, [onNotify, t])

    useEffect(() => {
        let active = true
        request
            .get(API_ENDPOINTS.COMMUNITY_POSTS, { params: { page: 0, size: PAGE_SIZE } })
            .then(res => {
                if (!active) return
                const data = res.data || {}
                setPosts(Array.isArray(data.content) ? data.content : [])
                setPage(Number(data.page ?? 0))
                setTotalPages(Number(data.totalPages ?? 0))
                setLoading(false)
            })
            .catch(err => {
                if (!active) return
                onNotify?.(getErrorMessage(err, t('messages.requestFailed'), t))
                setLoading(false)
            })
        return () => {
            active = false
        }
    }, [onNotify, t])

    useEffect(() => {
        if (!postIdParam) return
        let active = true
        request
            .get(API_ENDPOINTS.COMMUNITY_POST_BY_ID(postIdParam))
            .then(res => {
                if (active) setDetail(res.data || null)
            })
            .catch(err => {
                if (active) onNotify?.(getErrorMessage(err, t('messages.requestFailed'), t))
            })
        return () => {
            active = false
        }
    }, [postIdParam, onNotify, t])

    function openPostDetail(postId) {
        setReplyTarget(null)
        setCommentText('')
        setSearchParams({ postId: String(postId) }, { replace: true })
        loadPostDetail(postId)
    }

    function closePostDetail() {
        setDetail(null)
        setReplyTarget(null)
        setCommentText('')
        if (postIdParam) {
            setSearchParams({}, { replace: true })
        }
    }

    async function handleOpenPublish() {
        if (!user) {
            onNotify?.(t('community.loginToPublish'))
            navigate('/login?redirect=/community')
            return
        }
        setPublishOpen(true)
        setMyDesignsLoaded(false)
        try {
            const res = await request.get(API_ENDPOINTS.DESIGNS_MINE)
            const list = Array.isArray(res.data?.items) ? res.data.items : []
            setMyDesigns(list)
            setPublishForm({
                designId: list[0] ? String(list[0].id) : '',
                title: list[0]?.title || '',
                caption: ''
            })
        } catch (err) {
            onNotify?.(getErrorMessage(err, t('messages.requestFailed'), t))
        } finally {
            setMyDesignsLoaded(true)
        }
    }

    async function handlePublishSubmit(e) {
        e.preventDefault()
        if (publishing || !publishForm.designId) return
        setPublishing(true)
        try {
            await request.post(API_ENDPOINTS.COMMUNITY_POSTS, {
                designId: Number(publishForm.designId),
                title: publishForm.title.trim(),
                caption: publishForm.caption.trim()
            })
            setPublishOpen(false)
            onNotify?.(t('community.publishedSuccess'))
            await fetchPosts(0)
        } catch (err) {
            onNotify?.(getErrorMessage(err, t('messages.requestFailed'), t))
        } finally {
            setPublishing(false)
        }
    }

    async function handleToggleLike(postId, e) {
        e?.stopPropagation()
        if (!user) {
            onNotify?.(t('community.loginToInteract'))
            navigate('/login?redirect=/community')
            return
        }
        try {
            const res = await request.post(API_ENDPOINTS.COMMUNITY_POST_LIKE(postId))
            const { liked, likeCount } = res.data || {}
            setPosts(prev =>
                prev.map(p => (p.id === postId ? { ...p, likedByMe: liked, likeCount } : p))
            )
            setDetail(prev => (prev && prev.id === postId ? { ...prev, likedByMe: liked, likeCount } : prev))
        } catch (err) {
            onNotify?.(getErrorMessage(err, t('messages.requestFailed'), t))
        }
    }

    function handleDeletePost(postId) {
        onRequestConfirm?.({
            title: t('community.deletePostTitle'),
            message: t('community.deletePostConfirm'),
            confirmText: t('account.btnDelete'),
            cancelText: t('common.cancel'),
            tone: 'danger',
            onConfirm: async () => {
                try {
                    await request.delete(API_ENDPOINTS.COMMUNITY_POST_BY_ID(postId))
                    onNotify?.(t('community.postDeleted'))
                    closePostDetail()
                    await fetchPosts(page)
                } catch (err) {
                    onNotify?.(getErrorMessage(err, t('messages.requestFailed'), t))
                }
            }
        })
    }

    async function handleSubmitComment(e) {
        e.preventDefault()
        if (!detail || commentBusy) return
        if (!user) {
            onNotify?.(t('community.loginToInteract'))
            navigate(`/login?redirect=/community?postId=${detail.id}`)
            return
        }
        const trimmed = commentText.trim()
        if (!trimmed) {
            onNotify?.(t('community.commentEmptyError'))
            return
        }
        setCommentBusy(true)
        try {
            const res = await request.post(API_ENDPOINTS.COMMUNITY_POST_COMMENTS(detail.id), {
                parentCommentId: replyTarget?.id || null,
                content: trimmed
            })
            const added = res.data
            setDetail(prev => {
                if (!prev) return prev
                const nextCount = Number(prev.commentCount || 0) + 1
                return {
                    ...prev,
                    commentCount: nextCount,
                    comments: [...(prev.comments || []), added]
                }
            })
            setPosts(prev =>
                prev.map(p => (p.id === detail.id ? { ...p, commentCount: Number(p.commentCount || 0) + 1 } : p))
            )
            setCommentText('')
            setReplyTarget(null)
            onNotify?.(t('community.commentAdded'))
        } catch (err) {
            onNotify?.(getErrorMessage(err, t('messages.requestFailed'), t))
        } finally {
            setCommentBusy(false)
        }
    }

    async function handleDeleteComment(commentId) {
        if (!detail) return
        try {
            await request.delete(API_ENDPOINTS.COMMUNITY_COMMENT_BY_ID(commentId))
            setDetail(prev => {
                if (!prev) return prev
                return {
                    ...prev,
                    commentCount: Math.max(0, Number(prev.commentCount || 0) - 1),
                    comments: (prev.comments || []).filter(c => c.id !== commentId)
                }
            })
            setPosts(prev =>
                prev.map(p =>
                    p.id === detail.id ? { ...p, commentCount: Math.max(0, Number(p.commentCount || 0) - 1) } : p
                )
            )
            onNotify?.(t('community.commentDeleted'))
        } catch (err) {
            onNotify?.(getErrorMessage(err, t('messages.requestFailed'), t))
        }
    }

    return (
        <div className="community-page">
            <section className="community-banner">
                <div className="community-banner-copy">
                    <span className="home-eyebrow">{t('community.eyebrow')}</span>
                    <h1>{t('community.title')}</h1>
                    <p>{t('community.desc')}</p>
                </div>
                <div className="community-banner-actions">
                    <button type="button" className="home-btn-primary" onClick={handleOpenPublish}>
                        + {t('community.btnPublish')}
                    </button>
                    <button type="button" className="home-btn-ghost" onClick={() => navigate('/diy')}>
                        {t('community.btnGoDiy')}
                    </button>
                </div>
            </section>

            {loading ? (
                <div className="home-products-empty">{t('catalog.loading')}</div>
            ) : !posts.length ? (
                <div className="home-products-empty">
                    <p>{t('community.emptyFeed')}</p>
                    <button type="button" className="account-primary-btn" onClick={handleOpenPublish}>
                        + {t('community.btnPublish')}
                    </button>
                </div>
            ) : (
                <>
                    <div className="community-grid">
                        {posts.map(post => (
                            <article key={post.id} className="community-card">
                                <div
                                    className="community-card-media"
                                    onClick={() => openPostDetail(post.id)}
                                    role="button"
                                    tabIndex={0}
                                    onKeyDown={e => {
                                        if (e.key === 'Enter' || e.key === ' ') {
                                            e.preventDefault()
                                            openPostDetail(post.id)
                                        }
                                    }}
                                >
                                    {post.imageUrl ? (
                                        <img src={post.imageUrl} alt={post.title} loading="lazy" />
                                    ) : (
                                        <span>{t('account.noPreview')}</span>
                                    )}
                                </div>

                                <div className="community-card-body">
                                    <h2 className="community-card-title" onClick={() => openPostDetail(post.id)}>
                                        {post.title}
                                    </h2>
                                    {post.caption && <p className="community-card-caption">{post.caption}</p>}
                                    <div className="community-card-meta">
                                        <span>{post.authorName}</span>
                                        <span>{Number(post.wristCm || 16).toFixed(1)} cm</span>
                                    </div>
                                    <div className="community-card-foot">
                                        <button
                                            type="button"
                                            className={`community-stat-btn${post.likedByMe ? ' liked' : ''}`}
                                            onClick={e => handleToggleLike(post.id, e)}
                                        >
                                            {post.likedByMe ? '♥' : '♡'} {post.likeCount || 0}
                                        </button>
                                        <button
                                            type="button"
                                            className="community-stat-btn"
                                            onClick={() => openPostDetail(post.id)}
                                        >
                                            💬 {post.commentCount || 0}
                                        </button>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>

                    {totalPages > 1 && (
                        <div className="community-pagination">
                            <button
                                type="button"
                                disabled={page <= 0}
                                onClick={() => fetchPosts(page - 1)}
                            >
                                {t('common.prevPage')}
                            </button>
                            <span>
                                {page + 1} / {totalPages}
                            </span>
                            <button
                                type="button"
                                disabled={page + 1 >= totalPages}
                                onClick={() => fetchPosts(page + 1)}
                            >
                                {t('common.nextPage')}
                            </button>
                        </div>
                    )}
                </>
            )}

            {publishOpen && (
                <div
                    className="checkout-mask"
                    onClick={e => {
                        if (e.target === e.currentTarget && !publishing) setPublishOpen(false)
                    }}
                >
                    <section className="checkout-panel" role="dialog" aria-modal="true">
                        <button
                            type="button"
                            className="checkout-close"
                            disabled={publishing}
                            aria-label={t('common.close')}
                            onClick={() => setPublishOpen(false)}
                        >
                            ×
                        </button>
                        <h2>{t('community.publishModalTitle')}</h2>

                        {!myDesignsLoaded ? (
                            <p>{t('catalog.loading')}</p>
                        ) : !myDesigns.length ? (
                            <div>
                                <p>{t('community.publishNoDesigns')}</p>
                                <button
                                    type="button"
                                    className="checkout-button"
                                    onClick={() => {
                                        setPublishOpen(false)
                                        navigate('/diy')
                                    }}
                                >
                                    {t('community.btnGoDiy')}
                                </button>
                            </div>
                        ) : (
                            <form onSubmit={handlePublishSubmit}>
                                <label>
                                    {t('community.publishSelectLabel')}
                                    <select
                                        value={publishForm.designId}
                                        onChange={e => {
                                            const picked = myDesigns.find(d => String(d.id) === e.target.value)
                                            setPublishForm(prev => ({
                                                ...prev,
                                                designId: e.target.value,
                                                title: picked?.title || prev.title
                                            }))
                                        }}
                                    >
                                        {myDesigns.map(d => (
                                            <option key={d.id} value={String(d.id)}>
                                                {d.title || t('messages.defaultDesignTitle')} ({Number(d.wristCm || 16).toFixed(1)}cm)
                                            </option>
                                        ))}
                                    </select>
                                </label>

                                <label>
                                    {t('community.publishTitleLabel')}
                                    <input
                                        value={publishForm.title}
                                        maxLength={100}
                                        placeholder={t('community.publishTitlePlaceholder')}
                                        onChange={e => setPublishForm(prev => ({ ...prev, title: e.target.value }))}
                                    />
                                </label>

                                <label>
                                    {t('community.publishCaptionLabel')}
                                    <textarea
                                        value={publishForm.caption}
                                        maxLength={500}
                                        placeholder={t('community.publishCaptionPlaceholder')}
                                        onChange={e => setPublishForm(prev => ({ ...prev, caption: e.target.value }))}
                                    />
                                </label>

                                <button type="submit" className="checkout-button" disabled={publishing}>
                                    {publishing ? t('community.btnPublishing') : t('community.btnConfirmPublish')}
                                </button>
                            </form>
                        )}
                    </section>
                </div>
            )}

            {(detail || detailLoading) && (
                <div
                    className="checkout-mask"
                    onClick={e => {
                        if (e.target === e.currentTarget) closePostDetail()
                    }}
                >
                    <section className="community-detail-modal" role="dialog" aria-modal="true">
                        <button
                            type="button"
                            className="checkout-close"
                            aria-label={t('common.close')}
                            onClick={closePostDetail}
                        >
                            ×
                        </button>

                        {detailLoading && !detail ? (
                            <div className="home-products-empty">{t('catalog.loading')}</div>
                        ) : detail ? (
                            <div className="community-detail-grid">
                                <div className="community-detail-left">
                                    <div className="community-detail-photo">
                                        {detail.imageUrl ? (
                                            <img src={detail.imageUrl} alt={detail.title} />
                                        ) : (
                                            <span>{t('account.noPreview')}</span>
                                        )}
                                    </div>
                                    <button
                                        type="button"
                                        className="checkout-button"
                                        onClick={() => {
                                            closePostDetail()
                                            onLoadDesign?.(detail.design)
                                        }}
                                    >
                                        {t('community.btnImportSame')} · ${Number(detail.design?.totalPrice || 0).toFixed(2)}
                                    </button>
                                </div>

                                <div className="community-detail-right">
                                    <h2>{detail.title}</h2>
                                    <div className="community-detail-author">
                                        {detail.authorName} · {Number(detail.wristCm || 16).toFixed(1)} cm
                                        {detail.createdAt ? ` · ${String(detail.createdAt).replace('T', ' ').slice(0, 16)}` : ''}
                                    </div>
                                    {detail.caption && <p className="community-detail-caption">{detail.caption}</p>}

                                    <div className="community-detail-actions">
                                        <button
                                            type="button"
                                            className={`community-stat-btn${detail.likedByMe ? ' liked' : ''}`}
                                            onClick={e => handleToggleLike(detail.id, e)}
                                        >
                                            {detail.likedByMe ? '♥' : '♡'} {detail.likeCount || 0}
                                        </button>
                                        {detail.isOwner && (
                                            <button
                                                type="button"
                                                className="community-stat-btn"
                                                onClick={() => handleDeletePost(detail.id)}
                                            >
                                                {t('account.btnDelete')}
                                            </button>
                                        )}
                                    </div>

                                    <div className="community-comments-box">
                                        <h3>{t('community.commentsTitle', { count: detail.commentCount || 0 })}</h3>

                                        {!detail.comments?.length ? (
                                            <div className="account-empty">{t('community.emptyComments')}</div>
                                        ) : (
                                            <div className="community-comment-list">
                                                {detail.comments.map(c => (
                                                    <div key={c.id} className="community-comment-item">
                                                        <div className="community-comment-head">
                                                            <b>{c.authorName}</b>
                                                            <small>
                                                                {c.createdAt ? String(c.createdAt).replace('T', ' ').slice(0, 16) : ''}
                                                            </small>
                                                        </div>
                                                        <p className="community-comment-text">
                                                            {c.replyToUserName && (
                                                                <em>{t('community.replyPrefix', { name: c.replyToUserName })}</em>
                                                            )}
                                                            {c.content}
                                                        </p>
                                                        <div className="community-comment-ops">
                                                            <button
                                                                type="button"
                                                                onClick={() => setReplyTarget(c)}
                                                            >
                                                                {t('community.btnReply')}
                                                            </button>
                                                            {c.canDelete && (
                                                                <button
                                                                    type="button"
                                                                    className="danger"
                                                                    onClick={() => handleDeleteComment(c.id)}
                                                                >
                                                                    {t('account.btnDelete')}
                                                                </button>
                                                            )}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        <form className="community-comment-form" onSubmit={handleSubmitComment}>
                                            {replyTarget && (
                                                <div className="community-reply-banner">
                                                    <span>{t('community.replyingTo', { name: replyTarget.authorName })}</span>
                                                    <button type="button" onClick={() => setReplyTarget(null)}>
                                                        {t('common.cancel')}
                                                    </button>
                                                </div>
                                            )}
                                            <textarea
                                                value={commentText}
                                                maxLength={500}
                                                placeholder={t('community.commentPlaceholder')}
                                                onChange={e => setCommentText(e.target.value)}
                                            />
                                            <button type="submit" className="account-primary-btn" disabled={commentBusy}>
                                                {commentBusy ? t('community.btnSending') : t('community.btnSendComment')}
                                            </button>
                                        </form>
                                    </div>
                                </div>
                            </div>
                        ) : null}
                    </section>
                </div>
            )}
        </div>
    )
}
