import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { ArrowLeft, ImageIcon, Shuffle, Upload } from 'lucide-react';
import { useContent } from '../../content/context';
import { deletePoseImages, getPoseImage, savePoseImages } from '../../content/mediaStore';
import type { ContentPackDraft, PosePack } from '../../content/types';
import type { PluginProps } from '../types';

export function PoseView({ players, onBack }: PluginProps) {
  const { packs, importPacks, removePack } = useContent();
  const posePacks = packs.filter((pack): pack is PosePack => pack.kind === 'pose');
  const [phase, setPhase] = useState<'setup' | 'playing'>('setup');
  const [selectedPackId, setSelectedPackId] = useState<string | null>(null);
  const [turn, setTurn] = useState(0);
  const [round, setRound] = useState(1);
  const [currentIndex, setCurrentIndex] = useState<number | null>(null);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [imagesLoading, setImagesLoading] = useState(false);
  const [notice, setNotice] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const lastIndexRef = useRef<number | null>(null);

  const selectedPack = posePacks.find(pack => pack.id === selectedPackId) ?? posePacks[0] ?? null;
  const currentPlayer = players[turn] ?? players[0];
  const imageSrc = currentIndex === null ? null : imageUrls[currentIndex] ?? null;

  useEffect(() => {
    let cancelled = false;
    const objectUrls: string[] = [];
    setImagesLoading(true);
    setImageUrls([]);
    setCurrentIndex(null);

    async function resolveImages() {
      const urls: string[] = [];
      if (selectedPack) {
        for (const image of selectedPack.images) {
          if (image.src) {
            urls.push(image.src);
          } else if (image.mediaId) {
            try {
              const blob = await getPoseImage(image.mediaId);
              if (blob) {
                const url = URL.createObjectURL(blob);
                objectUrls.push(url);
                urls.push(url);
              }
            } catch {
              // Skip media that can no longer be read; the rest of the pack still works.
            }
          }
        }
      }
      if (!cancelled) {
        setImageUrls(urls);
        setImagesLoading(false);
      }
    }

    resolveImages();
    return () => {
      cancelled = true;
      objectUrls.forEach(url => URL.revokeObjectURL(url));
    };
  }, [selectedPack]);

  function pickIndex(): number | null {
    if (imageUrls.length === 0) return null;
    let index = Math.floor(Math.random() * imageUrls.length);
    if (imageUrls.length > 1 && index === lastIndexRef.current) {
      index = (index + 1 + Math.floor(Math.random() * (imageUrls.length - 1))) % imageUrls.length;
    }
    lastIndexRef.current = index;
    return index;
  }

  function start() {
    if (imagesLoading || imageUrls.length === 0) return;
    setTurn(0);
    setRound(1);
    setCurrentIndex(null);
    lastIndexRef.current = null;
    setPhase('playing');
  }

  function draw() {
    const index = pickIndex();
    if (index !== null) setCurrentIndex(index);
  }

  function complete() {
    if (currentIndex === null) return;
    setCurrentIndex(null);
    if (turn >= players.length - 1) {
      setTurn(0);
      setRound(value => value + 1);
    } else {
      setTurn(value => value + 1);
    }
  }

  async function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (files.length === 0) return;
    setNotice(null);

    const name = window.prompt('给这个图片包起个名字', '我的姿势包')?.trim();
    if (!name) return;

    try {
      const saved = await savePoseImages(files);
      if (saved.length === 0) return;
      const draft: ContentPackDraft = {
        kind: 'pose',
        name,
        description: `自定义图片包 · ${saved.length} 张`,
        images: saved.map(item => ({ mediaId: item.mediaId, caption: item.name }))
      };
      const result = importPacks([draft]);
      const imported = result.items.find(item => item.kind === 'pose');
      if (imported) setSelectedPackId(imported.id);
      setNotice({ kind: 'ok', text: `已导入 ${saved.length} 张图片` });
    } catch (error) {
      setNotice({ kind: 'error', text: error instanceof Error ? error.message : '导入失败' });
    }
  }

  async function handleDelete(pack: PosePack) {
    if (!confirm('删除这个自定义图片包？')) return;
    const mediaIds = pack.images
      .map(image => image.mediaId)
      .filter((id): id is string => !!id);
    if (!removePack(pack.id)) return;
    if (selectedPackId === pack.id) setSelectedPackId(null);
    await deletePoseImages(mediaIds).catch(() => undefined);
    setNotice({ kind: 'ok', text: '已删除自定义图片包' });
  }

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-y-auto no-scrollbar pb-24">
      <button
        type="button"
        onClick={onBack}
        className="self-start mb-4 inline-flex items-center gap-1 text-sm text-gray-400 ios-btn"
      >
        <ArrowLeft size={16} />
        返回扩展
      </button>

      {phase === 'setup' && (
        <>
          <p className="text-sm text-gray-400 mb-3">
            选择一个图片包。双方轮流抽卡，抽到后按卡面完成。
          </p>
          <div className="flex items-center gap-2 mb-4">
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              className="h-9 px-4 rounded-full bg-white/10 text-gray-200 text-xs font-semibold ios-btn flex items-center gap-1.5"
            >
              <Upload size={14} />
              导入图片包
            </button>
            <span className="text-[11px] text-gray-600">图片只保存在当前浏览器本地</span>
            <input
              ref={fileInput}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              data-testid="pose-import"
              onChange={handleUpload}
            />
          </div>
          {notice && (
            <p className={`text-xs mb-3 ${notice.kind === 'error' ? 'text-red-400' : 'text-green-400'}`}>
              {notice.text}
            </p>
          )}
          {imagesLoading && <p className="text-xs text-gray-500 mb-2">图片加载中…</p>}

          <div className="space-y-3">
            {posePacks.map(item => {
              const selected = item.id === selectedPack?.id;
              return (
                <div key={item.id} className="flex items-start gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedPackId(item.id)}
                    className={`ios-card flex-1 p-4 border ios-btn text-left ${
                      selected ? 'border-white/30 bg-white/10' : 'border-white/5'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-white font-semibold">{item.name}</div>
                      <span className="text-[10px] text-gray-500">{item.images.length} 张</span>
                    </div>
                    <div className="text-xs text-gray-500 mt-1">{item.description}</div>
                  </button>
                  {!item.builtIn && (
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      className="shrink-0 h-8 px-3 rounded-full bg-white/10 text-[11px] text-gray-300 ios-btn"
                    >
                      删除
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex-1" />
          <button
            type="button"
            disabled={imagesLoading || imageUrls.length === 0}
            onClick={start}
            className="w-full h-14 bg-white rounded-full text-black font-semibold text-lg shadow-lg ios-btn mt-6 disabled:opacity-40"
          >
            开始抽姿势卡
          </button>
        </>
      )}

      {phase === 'playing' && currentPlayer && (
        <>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-gray-500">第 {round} 轮 · {selectedPack?.name ?? '姿势卡'}</span>
            <span className="text-xs text-gray-500">共 {imageUrls.length} 张</span>
          </div>

          <div className="flex items-center gap-3 mb-4">
            <div
              className="w-11 h-11 rounded-full grid place-items-center text-white font-bold shadow-lg"
              style={{ backgroundColor: currentPlayer.color }}
            >
              {currentPlayer.role === 'male' ? '男' : '女'}
            </div>
            <div>
              <div className="text-white font-semibold">{currentPlayer.name} 的回合</div>
              <div className="text-xs text-gray-500 mt-0.5">抽一张姿势卡</div>
            </div>
          </div>

          {imageSrc ? (
            <div className="ios-card p-3 border border-white/5">
              <img
                src={imageSrc}
                alt="姿势卡"
                className="w-full max-h-[52vh] object-contain rounded-2xl bg-black/30"
                decoding="async"
              />
            </div>
          ) : (
            <div className="ios-card p-5 border border-white/5 min-h-[260px] flex flex-col items-center justify-center text-center">
              <ImageIcon className="text-gray-500 mb-3" size={40} />
              <div className="text-white font-semibold">点击下方按钮抽一张姿势卡</div>
            </div>
          )}

          <div className="flex-1" />
          <div className="space-y-3 mt-6">
            {imageSrc ? (
              <>
                <button
                  type="button"
                  onClick={complete}
                  className="w-full h-14 bg-white rounded-full text-black font-semibold text-lg shadow-lg ios-btn"
                >
                  完成，轮到{players[(turn + 1) % players.length]?.name}
                </button>
                <button
                  type="button"
                  onClick={draw}
                  className="w-full h-11 rounded-full bg-white/10 text-gray-200 text-sm font-semibold ios-btn flex items-center justify-center gap-1.5"
                >
                  <Shuffle size={15} />
                  换一张
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={draw}
                className="w-full h-14 bg-white rounded-full text-black font-semibold text-lg shadow-lg ios-btn flex items-center justify-center gap-2"
              >
                <Shuffle size={19} />
                抽一张姿势卡
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
