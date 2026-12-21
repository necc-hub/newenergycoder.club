/**
 * EventsPromo — /events 页面底部的「宣传资料」区块。
 *
 * 内容：赛场视频（可播/可下载）、宣传图片（看原图/下载）、
 * 按平台整理的可复制发布文案、参赛指南入口与官方账号入口。
 * 数据全部来自 src/data/promo.ts、videos.json、mediaCoverage.ts，
 * 不在此写死新链接；抖音/小红书账号链接补到 mediaCoverage.CHANNELS 后自动出现。
 */
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Images,
  Play,
  Video,
} from 'lucide-react'
import { useTranslation, useLanguage } from '@/contexts/LanguageContext'
import { Button } from '@/components/ui/button'
import { ImageProxy } from '@/components/ui/image-proxy'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import videosData from '@/data/videos.json'
import { CHANNELS, PLATFORM_LABELS } from '@/data/mediaCoverage'
import {
  PROMO_COPIES,
  PROMO_IMAGES,
  PROMO_PLATFORM_LABELS,
  type PromoImageItem,
} from '@/data/promo'

interface VideoItem {
  id: string
  title: string
  titleEn: string
  src: string
  poster: string
}

const venueVideos = videosData as VideoItem[]
const IMAGE_FALLBACK =
  'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&h=600&fit=crop&crop=center'

async function copyText(text: string): Promise<boolean> {
  try {
    if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable')
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

function downloadFile(url: string, filename: string) {
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.target = '_blank'
  link.rel = 'noopener noreferrer'
  document.body.appendChild(link)
  link.click()
  link.remove()
}

export function EventsPromo() {
  const t = useTranslation()
  const { language } = useLanguage()
  const promo = t.events.promo
  const isZh = language === 'zh'
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [activeImage, setActiveImage] = useState<PromoImageItem | null>(null)

  const officialChannels = CHANNELS.filter((channel) => channel.url)

  const handleCopy = async (id: string, body: string) => {
    if (await copyText(body)) {
      setCopiedId(id)
      toast.success(promo.copied)
      window.setTimeout(() => setCopiedId((current) => (current === id ? null : current)), 2000)
    } else {
      toast.error(promo.copyFailed)
    }
  }

  const handleDownloadImage = (image: PromoImageItem) => {
    const filename = image.src.split('/').pop()?.split('?')[0] || `${image.id}.jpg`
    downloadFile(image.src, decodeURIComponent(filename))
  }

  const handleDownloadVideo = (video: VideoItem) => {
    const filename = video.src.split('/').pop() || `${video.id}.mp4`
    downloadFile(video.src, filename)
  }

  return (
    <section className="border-t border-nec-line py-16" aria-labelledby="promo-title">
      <div className="container">
        <div className="mb-10 max-w-3xl">
          <p className="font-mono text-xs tracking-[0.18em] text-nec-cyan">
            {promo.eyebrow.toUpperCase()}
          </p>
          <h2
            id="promo-title"
            className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl"
          >
            {promo.title}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-nec-body">{promo.description}</p>

          {/* 官方账号：CHANNELS 中已有可核验链接才渲染（现为 Bilibili 官方主页） */}
          {officialChannels.length > 0 && (
            <div className="mt-5">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-nec-mute">
                {promo.officialTitle}
              </p>
              <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
                {officialChannels.map((channel) => (
                  <a
                    key={channel.label}
                    href={channel.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-mono text-xs tracking-[0.12em] text-nec-sub transition-colors hover:text-nec-cyan"
                  >
                    {PLATFORM_LABELS[channel.platform]} · {channel.label}
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                ))}
              </div>
              <p className="mt-2 max-w-2xl text-xs leading-relaxed text-nec-mute">
                {promo.officialDescription}
              </p>
            </div>
          )}
        </div>

        {/* 赛场视频 */}
        <h3 className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-nec-sub">
          <Video className="h-4 w-4 text-nec-cyan" />
          {promo.mediaTitle}
        </h3>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-nec-sub">
          {promo.mediaDescription}
        </p>

        <div className="mt-5 grid gap-6 md:grid-cols-3">
          {venueVideos.map((video) => (
            <article
              key={video.id}
              className="overflow-hidden rounded-[2px] border border-nec-line bg-nec-ink"
            >
              <div className="aspect-[3/4] bg-black sm:aspect-video">
                <video
                  className="h-full w-full object-cover"
                  src={video.src}
                  poster={video.poster}
                  controls
                  preload="none"
                  playsInline
                />
              </div>
              <div className="flex items-center justify-between gap-3 p-4">
                <h4 className="flex min-w-0 items-center gap-2 text-sm font-semibold text-nec-fg">
                  <Play className="h-3.5 w-3.5 shrink-0 text-nec-cyan" />
                  <span className="truncate">{isZh ? video.title : video.titleEn}</span>
                </h4>
                <Button
                  size="sm"
                  variant="outline"
                  className="shrink-0 rounded-[2px] border-nec-line bg-transparent text-xs text-nec-body hover:border-nec-cyan hover:text-nec-cyan-hover"
                  onClick={() => handleDownloadVideo(video)}
                >
                  <Download className="mr-1.5 h-3.5 w-3.5" />
                  {promo.downloadVideo}
                </Button>
              </div>
            </article>
          ))}
        </div>

        {/* 宣传图片 */}
        <h3 className="mt-14 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-nec-sub">
          <Images className="h-4 w-4 text-nec-cyan" />
          {promo.imagesTitle}
        </h3>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-nec-sub">
          {promo.imagesDescription}
        </p>

        <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {PROMO_IMAGES.map((image) => (
            <article
              key={image.id}
              className="group overflow-hidden rounded-[2px] border border-nec-line bg-nec-ink"
            >
              <button
                type="button"
                className="block aspect-[3/4] w-full overflow-hidden"
                onClick={() => setActiveImage(image)}
                aria-label={`${promo.openOriginal}：${image.title}`}
              >
                <ImageProxy
                  src={image.src}
                  alt={image.title}
                  fallbackSrc={IMAGE_FALLBACK}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </button>
              <div className="p-3">
                <h4 className="truncate text-sm font-semibold text-nec-fg">{image.title}</h4>
                <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.12em] text-nec-mute">
                  {promo.sourceLabel} · {image.sourceLabel}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="rounded-[2px] border-nec-line bg-transparent text-xs text-nec-body hover:border-nec-cyan hover:text-nec-cyan-hover"
                    onClick={() => setActiveImage(image)}
                  >
                    <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                    {promo.openOriginal}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="rounded-[2px] border-nec-line bg-transparent text-xs text-nec-body hover:border-nec-cyan hover:text-nec-cyan-hover"
                    onClick={() => handleDownloadImage(image)}
                  >
                    <Download className="mr-1.5 h-3.5 w-3.5" />
                    {promo.downloadImage}
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* 发布文案 */}
        <h3 className="mt-14 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-nec-sub">
          <FileText className="h-4 w-4 text-nec-cyan" />
          {promo.copiesTitle}
        </h3>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-nec-sub">
          {promo.copiesDescription}
        </p>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {PROMO_COPIES.map((item) => (
            <article
              key={item.id}
              className="flex flex-col rounded-[2px] border border-nec-line bg-nec-ink p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <h4 className="min-w-0 truncate text-sm font-semibold text-nec-fg">
                  {item.title}
                </h4>
                <span className="shrink-0 rounded-[2px] bg-nec-cyan px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-nec-ink">
                  {PROMO_PLATFORM_LABELS[item.platform]}
                </span>
              </div>
              <p className="mt-3 flex-1 whitespace-pre-wrap text-sm leading-relaxed text-nec-body">
                {item.body}
              </p>
              <div className="mt-4 border-t border-nec-line pt-3">
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-[2px] border-nec-line bg-transparent text-xs text-nec-body hover:border-nec-cyan hover:text-nec-cyan-hover"
                  onClick={() => void handleCopy(item.id, item.body)}
                  aria-live="polite"
                >
                  {copiedId === item.id ? (
                    <Check className="mr-1.5 h-3.5 w-3.5 text-nec-cyan" />
                  ) : (
                    <Copy className="mr-1.5 h-3.5 w-3.5" />
                  )}
                  {copiedId === item.id ? promo.copied : promo.copy}
                </Button>
              </div>
            </article>
          ))}
        </div>

        {/* 搭配资料与出处说明 */}
        <div className="mt-12 flex flex-wrap items-center gap-3 border-t border-nec-line pt-6">
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-nec-mute">
            {promo.guidesTitle}
          </span>
          <Button asChild size="sm" variant="outline" className="rounded-[2px] border-nec-line bg-transparent text-nec-body hover:border-nec-cyan hover:text-nec-cyan-hover">
            <Link to="/gallery">
              <Images className="mr-1.5 h-3.5 w-3.5" />
              {promo.viewGallery}
            </Link>
          </Button>
          <Button asChild size="sm" variant="outline" className="rounded-[2px] border-nec-line bg-transparent text-nec-body hover:border-nec-cyan hover:text-nec-cyan-hover">
            <Link to="/docs/events/robocon-2026">
              <FileText className="mr-1.5 h-3.5 w-3.5" />
              {promo.viewGuide}
            </Link>
          </Button>
        </div>
        <p className="mt-4 max-w-3xl text-xs leading-relaxed text-nec-mute">{promo.note}</p>
        <p className="mt-2 max-w-3xl text-xs leading-relaxed text-nec-mute">{promo.scanHint}</p>
      </div>

      {/* 原图查看 */}
      <Dialog open={activeImage !== null} onOpenChange={(open) => !open && setActiveImage(null)}>
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto rounded-[2px] border-nec-line bg-nec-ink p-4 text-nec-fg">
          {activeImage && (
            <>
              <DialogTitle className="text-base font-bold text-nec-fg">
                {activeImage.title}
              </DialogTitle>
              <DialogDescription className="text-sm text-nec-sub">
                {promo.sourceLabel} · {activeImage.sourceLabel}
              </DialogDescription>
              <ImageProxy
                src={activeImage.src}
                alt={activeImage.title}
                fallbackSrc={IMAGE_FALLBACK}
                className="max-h-[65vh] w-full rounded-[2px] object-contain"
              />
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  className="rounded-[2px] bg-nec-cyan font-bold text-nec-ink hover:bg-nec-cyan-hover"
                  onClick={() => handleDownloadImage(activeImage)}
                >
                  <Download className="mr-1.5 h-3.5 w-3.5" />
                  {promo.downloadImage}
                </Button>
                <Button asChild size="sm" variant="outline" className="rounded-[2px] border-nec-line bg-transparent text-nec-body hover:border-nec-cyan hover:text-nec-cyan-hover">
                  <Link to="/gallery">{promo.viewGallery}</Link>
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  )
}
