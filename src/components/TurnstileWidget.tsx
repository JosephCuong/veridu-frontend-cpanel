'use client';

import React, { useEffect, useRef, useState } from 'react';
import Script from 'next/script';
import { TURNSTILE_SITE_KEY, type TurnstileAction } from '@/lib/turnstile';
import { ShieldCheck, RefreshCw, AlertCircle } from 'lucide-react';

type TurnstileWidgetId = string;

interface TurnstileApi {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      action: string;
      theme?: 'light' | 'dark' | 'auto';
      language?: string;
      callback?: (token: string) => void;
      'expired-callback'?: () => void;
      'error-callback'?: (errorCode?: string | number) => void;
      'timeout-callback'?: () => void;
      'unsupported-callback'?: () => void;
    }
  ) => TurnstileWidgetId;
  reset: (widgetId: TurnstileWidgetId) => void;
  remove: (widgetId: TurnstileWidgetId) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

interface TurnstileWidgetProps {
  action: TurnstileAction;
  onToken: (token: string) => void;
  resetSignal?: number;
  className?: string;
}

function getActiveTheme(): 'light' | 'dark' {
  if (typeof document === 'undefined') return 'light';
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

export default function TurnstileWidget({
  action,
  onToken,
  resetSignal = 0,
  className = '',
}: TurnstileWidgetProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<TurnstileWidgetId | null>(null);
  const watchdogRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onTokenRef = useRef(onToken);
  onTokenRef.current = onToken;

  const [status, setStatus] = useState<'loading' | 'ready' | 'verified' | 'slow' | 'error'>('loading');
  const [errorCode, setErrorCode] = useState<string>('');

  const clearWatchdog = () => {
    if (watchdogRef.current) {
      clearTimeout(watchdogRef.current);
      watchdogRef.current = null;
    }
  };

  const startWatchdog = () => {
    clearWatchdog();
    watchdogRef.current = setTimeout(() => {
      setStatus((prev) => (prev === 'verified' || prev === 'error' ? prev : 'slow'));
    }, 10000);
  };

  const removeCurrentWidget = () => {
    if (widgetIdRef.current !== null && typeof window !== 'undefined' && window.turnstile) {
      try {
        window.turnstile.remove(widgetIdRef.current);
      } catch {}
      widgetIdRef.current = null;
    }
  };

  const mountWidget = () => {
    if (!containerRef.current || !window.turnstile) return;
    if (widgetIdRef.current !== null) return;

    try {
      setErrorCode('');
      setStatus('ready');
      startWatchdog();
      widgetIdRef.current = window.turnstile.render(containerRef.current, {
        sitekey: TURNSTILE_SITE_KEY,
        action,
        theme: getActiveTheme(),
        language: 'vi',
        callback: (token: string) => {
          clearWatchdog();
          setErrorCode('');
          setStatus('verified');
          onTokenRef.current(token);
        },
        'expired-callback': () => {
          setStatus('ready');
          startWatchdog();
          onTokenRef.current('');
        },
        'timeout-callback': () => {
          clearWatchdog();
          setErrorCode('timeout');
          setStatus('slow');
          onTokenRef.current('');
        },
        'unsupported-callback': () => {
          clearWatchdog();
          setErrorCode('unsupported-browser');
          setStatus('error');
          onTokenRef.current('');
        },
        'error-callback': (code?: string | number) => {
          clearWatchdog();
          setErrorCode(code ? String(code) : '');
          setStatus('error');
          onTokenRef.current('');
        },
      });
    } catch {
      clearWatchdog();
      setStatus('error');
    }
  };

  // Mount immediately if Turnstile script is already loaded from another page
  useEffect(() => {
    onTokenRef.current('');
    startWatchdog();
    if (typeof window !== 'undefined' && window.turnstile) {
      mountWidget();
    }
    return () => {
      clearWatchdog();
      removeCurrentWidget();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [action]);

  // Reset single-use token whenever parent increments resetSignal
  useEffect(() => {
    if (resetSignal === 0) return;
    if (widgetIdRef.current !== null && typeof window !== 'undefined' && window.turnstile) {
      try {
        window.turnstile.reset(widgetIdRef.current);
        setErrorCode('');
        setStatus('ready');
        startWatchdog();
        onTokenRef.current('');
      } catch {}
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetSignal]);

  const handleManualReset = () => {
    setErrorCode('');
    onTokenRef.current('');
    if (widgetIdRef.current !== null && typeof window !== 'undefined' && window.turnstile) {
      try {
        window.turnstile.reset(widgetIdRef.current);
        setStatus('ready');
        startWatchdog();
        return;
      } catch {
        removeCurrentWidget();
      }
    }
    mountWidget();
  };

  return (
    <div className={`space-y-1.5 ${className}`}>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onReady={mountWidget}
        onLoad={mountWidget}
        onError={() => {
          clearWatchdog();
          setErrorCode('script-blocked');
          setStatus('error');
        }}
      />
      <div className="flex flex-col items-center justify-center gap-2 rounded-2xl bg-[var(--bg-main)]/60 border border-[var(--border-card)] p-2.5 min-h-[76px]">
        <div ref={containerRef} className="flex justify-center" />
        {status === 'loading' && (
          <span className="text-[11px] font-serif text-[var(--text-muted)] flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
            Đang tải lớp bảo vệ chống bot Cloudflare...
          </span>
        )}
        {status === 'slow' && (
          <div className="text-center space-y-1">
            <p className="text-[11px] font-serif text-amber-700 dark:text-amber-300 flex items-center justify-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>Xác thực Cloudflare đang phản hồi chậm (do mạng hoặc trình chặn quảng cáo).</span>
            </p>
            <button
              type="button"
              onClick={handleManualReset}
              className="text-[11px] font-serif font-bold text-amber-700 dark:text-amber-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              Tải lại hộp xác thực ngay
            </button>
          </div>
        )}
        {status === 'error' && (
          <div className="text-center space-y-1">
            <p className="text-[11px] font-serif text-red-600 dark:text-red-400">
              Không thể hoàn tất xác thực Cloudflare{errorCode ? ` (mã: ${errorCode})` : ''}. Vui lòng tắt VPN/chặn quảng cáo hoặc thử lại.
            </p>
            <button
              type="button"
              onClick={handleManualReset}
              className="text-[11px] font-serif font-bold text-amber-700 dark:text-amber-400 hover:underline inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Tải lại hộp xác thực bảo mật
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
