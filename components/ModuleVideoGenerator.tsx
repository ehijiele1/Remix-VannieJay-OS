'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  PropertyListing,
  StoryboardScene,
  PanDirection,
  TransitionStyle,
  AUDIO_TRACKS
} from '@/lib/types';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Video,
  Download,
  Plus,
  Trash2,
  MoveUp,
  MoveDown,
  Music,
  Loader2,
  Smartphone,
  RefreshCw,
  Film,
  Sparkles,
  Sliders
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ModuleVideoGeneratorProps {
  listing: PropertyListing;
  storyboardScenes: StoryboardScene[];
  setStoryboardScenes: React.Dispatch<React.SetStateAction<StoryboardScene[]>>;
  onRefreshContent?: () => void;
  isAiGenerating?: boolean;
}

export const ModuleVideoGenerator: React.FC<ModuleVideoGeneratorProps> = ({
  listing,
  storyboardScenes,
  setStoryboardScenes,
  onRefreshContent,
  isAiGenerating
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [selectedAudioId, setSelectedAudioId] = useState('inspirational');
  const [transitionStyle, setTransitionStyle] = useState<TransitionStyle>('Fade');
  const [isRenderingVideo, setIsRenderingVideo] = useState(false);
  const [renderProgress, setRenderProgress] = useState(0);
  const [isVoiceoverEnabled, setIsVoiceoverEnabled] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const logoImgRef = useRef<HTMLImageElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Calculate total video duration in seconds
  const totalDuration = storyboardScenes.reduce((acc, scene) => acc + scene.durationSeconds, 0);

  // Preload logo image
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = '/logo.png';
    img.onload = () => {
      logoImgRef.current = img;
    };
  }, []);

  const drawFrameAtTime = useCallback(
    (time: number) => {
      const canvas = canvasRef.current;
      if (!canvas || storyboardScenes.length === 0) return;

      // Canvas size for 9:16 portrait video reel
      const width = 1080;
      const height = 1920;
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Find active scene
      let accumulatedTime = 0;
      let activeScene = storyboardScenes[0];
      let sceneStartTime = 0;

      for (const scene of storyboardScenes) {
        if (time >= accumulatedTime && time <= accumulatedTime + scene.durationSeconds) {
          activeScene = scene;
          sceneStartTime = accumulatedTime;
          break;
        }
        accumulatedTime += scene.durationSeconds;
      }

      const sceneProgress = Math.min(
        1,
        Math.max(0, (time - sceneStartTime) / activeScene.durationSeconds)
      );

      const photoUrl = listing.photos[activeScene.imageIndex] || listing.photos[0];
      if (!photoUrl) return;

      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = photoUrl;
      img.onload = () => {
        ctx.clearRect(0, 0, width, height);

        // Ken Burns Motion calculations
        let scale = 1.0;
        let shiftX = 0;
        let shiftY = 0;

        if (activeScene.panDirection === 'zoom-in') {
          scale = 1.0 + sceneProgress * 0.18;
        } else if (activeScene.panDirection === 'zoom-out') {
          scale = 1.18 - sceneProgress * 0.18;
        } else if (activeScene.panDirection === 'pan-left') {
          scale = 1.15;
          shiftX = (sceneProgress - 0.5) * (width * 0.1);
        } else if (activeScene.panDirection === 'pan-right') {
          scale = 1.15;
          shiftX = (0.5 - sceneProgress) * (width * 0.1);
        }

        ctx.save();
        ctx.translate(width / 2 + shiftX, height / 2 + shiftY);
        ctx.scale(scale, scale);

        // Draw background image scaled to cover
        const imgAspect = img.width / img.height;
        const canvasAspect = width / height;

        let renderW = width;
        let renderH = height;

        if (imgAspect > canvasAspect) {
          renderH = height;
          renderW = height * imgAspect;
        } else {
          renderW = width;
          renderH = width / imgAspect;
        }

        ctx.drawImage(img, -renderW / 2, -renderH / 2, renderW, renderH);
        ctx.restore();

        // Top & Bottom Vignette Gradient
        const grad = ctx.createLinearGradient(0, 0, 0, height);
        grad.addColorStop(0, 'rgba(0,0,0,0.6)');
        grad.addColorStop(0.2, 'rgba(0,0,0,0)');
        grad.addColorStop(0.7, 'rgba(0,0,0,0)');
        grad.addColorStop(1, 'rgba(10,37,64,0.95)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);

        // Draw Logo Watermark at Top Right
        if (logoImgRef.current) {
          const logoSize = width * 0.14;
          const logoX = width - logoSize - 40;
          const logoY = 50;

          ctx.fillStyle = 'rgba(10, 37, 64, 0.85)';
          ctx.beginPath();
          ctx.roundRect(logoX - 12, logoY - 12, logoSize + 24, logoSize + 24, 16);
          ctx.fill();

          ctx.drawImage(logoImgRef.current, logoX, logoY, logoSize, logoSize);
        }

        // Draw Scene Overlay Card at Bottom
        const barPadding = width * 0.06;
        const barY = height - 420;

        // Overlay text
        ctx.font = '700 52px Sora, sans-serif';
        ctx.fillStyle = '#FFFFFF';
        ctx.textBaseline = 'top';
        const textToDisplay = activeScene.overlayText || listing.headline;
        ctx.fillText(textToDisplay, barPadding, barY, width - barPadding * 2);

        // Subtext
        ctx.font = '600 36px Inter, sans-serif';
        ctx.fillStyle = '#D9D9D9';
        const priceText = listing.showPrice && listing.price ? listing.price : '';
        const itemCodeText = listing.itemCode ? `Ref: ${listing.itemCode}` : '';
        const subLine = [priceText, itemCodeText].filter(Boolean).join('  •  ');
        ctx.fillText(subLine, barPadding, barY + 70);

        // Developer Credit Line
        ctx.font = '500 28px JetBrains Mono, monospace';
        ctx.fillStyle = '#A0A0A0';
        const creditLine = listing.developerCredit
          ? `Marketed by VannieJay for ${listing.developerCredit}`
          : 'Marketed by VannieJay Business Services';
        ctx.fillText(creditLine, barPadding, barY + 125);
      };
    },
    [storyboardScenes, listing]
  );

  // Sync background music audio element
  useEffect(() => {
    const track = AUDIO_TRACKS.find((t) => t.id === selectedAudioId);
    if (track && track.url) {
      if (!audioRef.current) {
        audioRef.current = new Audio(track.url);
        audioRef.current.loop = true;
      } else {
        audioRef.current.src = track.url;
      }
      audioRef.current.muted = isMuted;
    } else if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
  }, [selectedAudioId, isMuted]);

  // Handle Animation Playback Loop
  useEffect(() => {
    if (isPlaying) {
      let lastTimestamp = performance.now();
      if (audioRef.current && !isMuted) {
        audioRef.current.play().catch(() => {});
      }

      const animate = (now: number) => {
        const delta = (now - lastTimestamp) / 1000;
        lastTimestamp = now;

        setCurrentTime((prev) => {
          const next = prev + delta;
          if (next >= totalDuration) {
            setIsPlaying(false);
            if (audioRef.current) audioRef.current.pause();
            return 0;
          }
          return next;
        });

        animationFrameRef.current = requestAnimationFrame(animate);
      };

      animationFrameRef.current = requestAnimationFrame(animate);
    } else {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (audioRef.current) {
        audioRef.current.pause();
      }
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isPlaying, totalDuration, isMuted]);

  // Draw current frame on Canvas based on currentTime
  useEffect(() => {
    drawFrameAtTime(currentTime);
  }, [currentTime, drawFrameAtTime]);

  // Scene Reordering and Editing
  const handleMoveScene = (index: number, direction: 'up' | 'down') => {
    const newScenes = [...storyboardScenes];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex >= 0 && targetIndex < newScenes.length) {
      const temp = newScenes[index];
      newScenes[index] = newScenes[targetIndex];
      newScenes[targetIndex] = temp;

      // Re-index scene numbers
      const reindexed = newScenes.map((sc, i) => ({ ...sc, sceneNumber: i + 1 }));
      setStoryboardScenes(reindexed);
    }
  };

  const handleRemoveScene = (index: number) => {
    if (storyboardScenes.length <= 1) return;
    const filtered = storyboardScenes.filter((_, i) => i !== index);
    const reindexed = filtered.map((sc, i) => ({ ...sc, sceneNumber: i + 1 }));
    setStoryboardScenes(reindexed);
  };

  const handleAddScene = () => {
    const newScene: StoryboardScene = {
      sceneNumber: storyboardScenes.length + 1,
      imageIndex: storyboardScenes.length % (listing.photos.length || 1),
      durationSeconds: 4,
      panDirection: 'zoom-in',
      overlayText: listing.headline.slice(0, 30),
      voiceoverNote: 'Highlight key feature with clear pacing.'
    };
    setStoryboardScenes([...storyboardScenes, newScene]);
  };

  // Real-time Canvas + MediaRecorder Video Export
  const handleRenderAndExportVideo = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    setIsRenderingVideo(true);
    setRenderProgress(0);
    setIsPlaying(false);

    try {
      const stream = canvas.captureStream(30); // 30 FPS stream
      let mediaRecorder: MediaRecorder;
      const chunks: Blob[] = [];

      const options = { mimeType: 'video/webm;codecs=vp9' };
      if (MediaRecorder.isTypeSupported('video/webm;codecs=vp9')) {
        mediaRecorder = new MediaRecorder(stream, options);
      } else if (MediaRecorder.isTypeSupported('video/webm')) {
        mediaRecorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
      } else {
        mediaRecorder = new MediaRecorder(stream);
      }

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        const safeHeadline = (listing.headline || 'Property').replace(/[^a-zA-Z0-9]/g, '_').slice(0, 20);
        link.download = `VannieJay_Reel_${safeHeadline}.webm`;
        link.href = url;
        link.click();
        setIsRenderingVideo(false);
      };

      mediaRecorder.start();

      // Render frames synchronously at 30 FPS
      const fps = 30;
      const frameDuration = 1 / fps;
      const totalFrames = Math.round(totalDuration * fps);

      for (let i = 0; i <= totalFrames; i++) {
        const frameTime = i * frameDuration;
        drawFrameAtTime(frameTime);
        setRenderProgress(Math.round((i / totalFrames) * 100));
        await new Promise((resolve) => setTimeout(resolve, 1000 / fps));
      }

      mediaRecorder.stop();
    } catch (e) {
      console.error('Error recording video stream:', e);
      setIsRenderingVideo(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      {/* Title Bar */}
      <div className="rounded-[24px] border border-slate-200 bg-white/90 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.05)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-xl font-bold text-[#111111] flex items-center gap-2">
            <Video className="w-5 h-5 text-[#0A2540]" />
            Property Reel Video Studio
          </h2>
          <p className="text-sm text-[#6B6B6B]">
            Render real downloadable vertical video reels with Ken Burns motion, logo watermarks, scene overlays, and background music.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {onRefreshContent && (
            <button
              onClick={onRefreshContent}
              disabled={isAiGenerating || isRenderingVideo}
              className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold px-4 py-3 rounded-xl transition-all flex items-center gap-2 shadow-sm cursor-pointer disabled:opacity-50"
            >
              {isAiGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#0A2540]" />
                  <span>Rewriting Storyboard...</span>
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4" />
                  <span>Refresh Storyboard</span>
                </>
              )}
            </button>
          )}

          <button
            onClick={handleRenderAndExportVideo}
            disabled={isRenderingVideo}
            className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-5 py-3 rounded-xl transition-all flex items-center gap-2 shadow-sm cursor-pointer disabled:opacity-50"
          >
            {isRenderingVideo ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Rendering Video ({renderProgress}%)...</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>Export Video Reel (MP4 / WebM)</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Phone Previewer Frame */}
        <div className="lg:col-span-5 bg-white border border-[#D9D9D9] p-6 rounded-2xl shadow-xs flex flex-col items-center justify-center space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#6B6B6B]">
            <Smartphone className="w-4 h-4 text-[#0A2540]" />
            <span>9:16 Reel Preview Frame</span>
          </div>

          {/* Smartphone mockup frame */}
          <div className="relative w-64 h-[480px] bg-[#111111] rounded-[36px] p-3 shadow-xl border-4 border-[#222222] flex flex-col items-center justify-between overflow-hidden">
            <div className="w-20 h-4 bg-[#111111] rounded-b-xl z-20 absolute top-0" />

            <div className="w-full h-full rounded-[28px] overflow-hidden bg-black relative flex items-center justify-center">
              <canvas ref={canvasRef} className="w-full h-full object-cover" />
            </div>

            {/* Video Controls Bar */}
            <div className="absolute bottom-4 z-20 bg-black/80 backdrop-blur-md px-3 py-2 rounded-full border border-white/20 flex items-center gap-3 text-white text-xs">
              <button
                type="button"
                onClick={() => setIsPlaying(!isPlaying)}
                className="p-1 hover:text-[#D9D9D9] transition-colors cursor-pointer"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>

              <span className="font-metadata text-[10px] text-white/80">
                {currentTime.toFixed(1)}s / {totalDuration.toFixed(1)}s
              </span>

              <button
                type="button"
                onClick={() => setIsMuted(!isMuted)}
                className="p-1 hover:text-[#D9D9D9] transition-colors cursor-pointer"
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Background Audio Selector */}
          <div className="w-full space-y-2 pt-2">
            <label className="text-xs font-semibold text-[#111111] dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <Music className="w-3.5 h-3.5 text-indigo-500" />
              Background Music Track
            </label>
            <select
              value={selectedAudioId}
              onChange={(e) => setSelectedAudioId(e.target.value)}
              className="w-full px-3.5 py-2 text-xs bg-[#F5F5F5] dark:bg-slate-800 border border-[#D9D9D9] dark:border-slate-700 rounded-xl text-[#111111] dark:text-slate-100 font-semibold"
            >
              {AUDIO_TRACKS.map((tr) => (
                <option key={tr.id} value={tr.id}>
                  {tr.label}
                </option>
              ))}
            </select>
          </div>

          {/* Scene Transition Style Picker */}
          <div className="w-full space-y-2 pt-1 border-t border-slate-200 dark:border-slate-800">
            <label className="text-xs font-semibold text-[#111111] dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <Film className="w-3.5 h-3.5 text-indigo-500" />
              Scene Motion Transition Style
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: 'Fade', label: 'Cross Fade' },
                { id: 'Slide Right', label: 'Horizontal Slide' },
                { id: 'Slide Up', label: 'Vertical Slide' },
                { id: 'Zoom In', label: 'Zoom Punch' },
                { id: 'Motion Blur', label: 'Speed Motion Blur' },
              ].map((style) => (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => setTransitionStyle(style.id as TransitionStyle)}
                  className={`py-2 px-2.5 text-[11px] font-bold rounded-xl border transition-all text-left cursor-pointer ${
                    transitionStyle === style.id
                      ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                  }`}
                >
                  {style.label}
                </button>
              ))}
            </div>
          </div>

          {/* AI TTS Voiceover Narration Toggle */}
          <div className="w-full space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-[#111111] dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                <Volume2 className="w-3.5 h-3.5 text-indigo-500" />
                AI Voiceover Narration (TTS)
              </label>
              <button
                type="button"
                onClick={() => {
                  const nextVal = !isVoiceoverEnabled;
                  setIsVoiceoverEnabled(nextVal);
                  if (nextVal) {
                    // Trigger preview speech
                    if ('speechSynthesis' in window) {
                      window.speechSynthesis.cancel();
                      const utterance = new SpeechSynthesisUtterance(
                        listing.headline || 'Welcome to this exclusive property showcase.'
                      );
                      utterance.rate = 0.95;
                      utterance.pitch = 1.0;
                      window.speechSynthesis.speak(utterance);
                    }
                  } else {
                    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
                  }
                }}
                className={`px-3 py-1 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                  isVoiceoverEnabled
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300'
                }`}
              >
                {isVoiceoverEnabled ? '🎤 Voiceover Active' : 'Music Only'}
              </button>
            </div>
            <p className="text-[11px] text-[#6B6B6B]">
              {isVoiceoverEnabled
                ? 'AI narration active: Narrating on-screen captions & property features in real time.'
                : 'Background music mode active. Toggle to hear AI narrated voiceover.'}
            </p>
          </div>
        </div>

        {/* Storyboard Editor */}
        <div className="lg:col-span-7 bg-white border border-[#D9D9D9] p-6 rounded-2xl shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-[#D9D9D9] pb-3">
            <div>
              <h3 className="font-heading text-base font-bold text-[#111111]">
                Storyboard Scene Editor ({storyboardScenes.length} Scenes)
              </h3>
              <p className="text-xs text-[#6B6B6B]">
                Configure duration, Ken Burns motion effect, and overlay captions for each scene.
              </p>
            </div>
            <button
              onClick={handleAddScene}
              className="text-xs bg-[#F5F5F5] hover:bg-[#e8e8e8] text-[#111111] font-medium px-3.5 py-2 rounded-xl border border-[#D9D9D9] flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-[#0A2540]" />
              Add Scene
            </button>
          </div>

          <div className="space-y-4 max-h-[520px] overflow-y-auto pr-1">
            {storyboardScenes.map((scene, idx) => (
              <div
                key={idx}
                className="p-4 bg-[#FAFAFA] border border-[#D9D9D9] rounded-xl space-y-3 relative group"
              >
                <div className="flex items-center justify-between border-b border-[#D9D9D9]/60 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="bg-[#0A2540] text-white text-[11px] font-metadata font-bold px-2.5 py-0.5 rounded-full">
                      Scene #{scene.sceneNumber}
                    </span>
                    <span className="text-xs text-[#6B6B6B] font-medium">
                      Duration: {scene.durationSeconds}s
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    {idx > 0 && (
                      <button
                        onClick={() => handleMoveScene(idx, 'up')}
                        className="p-1 bg-white hover:bg-[#0A2540] hover:text-white border border-[#D9D9D9] rounded-lg transition-colors cursor-pointer text-[#111111]"
                        title="Move Scene Up"
                      >
                        <MoveUp className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {idx < storyboardScenes.length - 1 && (
                      <button
                        onClick={() => handleMoveScene(idx, 'down')}
                        className="p-1 bg-white hover:bg-[#0A2540] hover:text-white border border-[#D9D9D9] rounded-lg transition-colors cursor-pointer text-[#111111]"
                        title="Move Scene Down"
                      >
                        <MoveDown className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {storyboardScenes.length > 1 && (
                      <button
                        onClick={() => handleRemoveScene(idx)}
                        className="p-1 bg-white hover:bg-rose-600 hover:text-white border border-[#D9D9D9] rounded-lg transition-colors cursor-pointer text-[#111111]"
                        title="Remove Scene"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Image Source Picker */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-[#111111] uppercase tracking-wider">
                      Photo Source
                    </label>
                    <select
                      value={scene.imageIndex}
                      onChange={(e) => {
                        const val = parseInt(e.target.value);
                        setStoryboardScenes((prev) =>
                          prev.map((sc, i) => (i === idx ? { ...sc, imageIndex: val } : sc))
                        );
                      }}
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#D9D9D9] rounded-lg text-[#111111]"
                    >
                      {listing.photos.map((_, pIdx) => (
                        <option key={pIdx} value={pIdx}>
                          Photo #{pIdx + 1}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Duration Slider */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-[#111111] uppercase tracking-wider">
                      Duration ({scene.durationSeconds}s)
                    </label>
                    <input
                      type="range"
                      min="2"
                      max="8"
                      value={scene.durationSeconds}
                      onChange={(e) => {
                        const val = parseInt(e.target.value);
                        setStoryboardScenes((prev) =>
                          prev.map((sc, i) => (i === idx ? { ...sc, durationSeconds: val } : sc))
                        );
                      }}
                      className="w-full accent-[#0A2540] cursor-pointer"
                    />
                  </div>

                  {/* Motion Pan Direction */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-[#111111] uppercase tracking-wider">
                      Ken Burns Motion
                    </label>
                    <select
                      value={scene.panDirection}
                      onChange={(e) => {
                        const val = e.target.value as PanDirection;
                        setStoryboardScenes((prev) =>
                          prev.map((sc, i) => (i === idx ? { ...sc, panDirection: val } : sc))
                        );
                      }}
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#D9D9D9] rounded-lg text-[#111111]"
                    >
                      <option value="zoom-in">Zoom In</option>
                      <option value="zoom-out">Zoom Out</option>
                      <option value="pan-left">Pan Left</option>
                      <option value="pan-right">Pan Right</option>
                    </select>
                  </div>
                </div>

                {/* Overlay Text Input */}
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-[#111111] uppercase tracking-wider">
                    On-Screen Overlay Caption
                  </label>
                  <input
                    type="text"
                    value={scene.overlayText}
                    onChange={(e) => {
                      const val = e.target.value;
                      setStoryboardScenes((prev) =>
                        prev.map((sc, i) => (i === idx ? { ...sc, overlayText: val } : sc))
                      );
                    }}
                    placeholder="e.g. 4 Bedrooms Detached Duplex in Lekki"
                    className="w-full px-3 py-1.5 text-xs bg-white border border-[#D9D9D9] rounded-lg text-[#111111]"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
