'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Gift,
  RefreshCw,
  Trophy,
  Users,
} from 'lucide-react';
import { CHRISTMAS_FACEBOOK_POSTS } from '@/config/christmasQuizData';
import { MARIAN_CAMPAIGN_SLUG, MARIAN_FACEBOOK_POSTS } from '@/config/marianQuizData';

interface EntryRow {
  id: string;
  entry_code: string;
  christian_name: string;
  full_name: string;
  facebook_name: string;
  parish_diocese: string;
  score: number;
  total_questions: number;
  eligible_for_draw: boolean;
  facebook_verified?: boolean;
  created_at: string;
}

export default function ChristmasCampaignPanel() {
  const [campaignSlug, setCampaignSlug] = useState<string>(MARIAN_CAMPAIGN_SLUG);
  const [entries, setEntries] = useState<EntryRow[]>([]);
  const [stats, setStats] = useState({ total: 0, eligible: 0, verified: 0, perfectScore: 0 });
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const scripts =
    campaignSlug === 'noel-2026' ? CHRISTMAS_FACEBOOK_POSTS : MARIAN_FACEBOOK_POSTS;
  const [activeScriptId, setActiveScriptId] = useState<string>(MARIAN_FACEBOOK_POSTS[0].id);

  useEffect(() => {
    setActiveScriptId(scripts[0].id);
  }, [campaignSlug, scripts]);

  const loadEntries = useCallback(async (slug: string) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch(`/api/giveaway/entries?campaign=${encodeURIComponent(slug)}`, {
        credentials: 'include',
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        setErrorMsg(data?.error || 'Không thể tải danh sách dự thưởng (yêu cầu quyền Admin).');
      } else {
        setEntries(data.entries || []);
        if (data.stats) setStats(data.stats);
      }
    } catch {
      setErrorMsg('Lỗi kết nối khi tải danh sách dự thưởng.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEntries(campaignSlug);
  }, [campaignSlug, loadEntries]);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {}
  };

  const handleExportCsv = () => {
    if (entries.length === 0) return;
    const headers = [
      'Mã Dự Thưởng',
      'Tên Thánh',
      'Họ và Tên',
      'Tên Facebook',
      'Giáo Xứ / Giáo Phận',
      'Điểm',
      'Hợp Lệ Quay Số',
      'Đã Duyệt FB',
      'Thời Gian Nộp',
    ];
    const escapeCsv = (val: unknown) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const rows = entries.map((e) =>
      [
        escapeCsv(e.entry_code),
        escapeCsv(e.christian_name),
        escapeCsv(e.full_name),
        escapeCsv(e.facebook_name),
        escapeCsv(e.parish_diocese),
        escapeCsv(`${e.score}/${e.total_questions}`),
        escapeCsv(e.eligible_for_draw ? 'Có' : 'Không'),
        escapeCsv(e.facebook_verified ? 'Đã duyệt' : 'Chưa duyệt'),
        escapeCsv(new Date(e.created_at).toLocaleString('vi-VN')),
      ].join(',')
    );
    const csv = '\uFEFF' + [headers.map(escapeCsv).join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `danh-sach-du-thuong-${campaignSlug}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const activeScript = scripts.find((s) => s.id === activeScriptId) || scripts[0];
  const publicHref = campaignSlug === 'noel-2026' ? '/giang-sinh' : '/me-thien-chua';

  return (
    <section className="rounded-3xl bg-[var(--bg-card)] border border-amber-500/40 p-6 sm:p-8 shadow-2xl space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[var(--border-card)] pb-5">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/35 text-amber-600 dark:text-amber-300 text-[11px] font-mono font-bold uppercase tracking-wider">
            <Gift className="w-3.5 h-3.5" />
            <span>
              {campaignSlug === 'noel-2026'
                ? 'Chiến Dịch Noel 2026 · Hạn chót 27/12'
                : 'Chiến Dịch 01/01/2027 · Hạn chót 23:59 01/01'}
            </span>
          </div>
          <h2 className="font-serif font-black text-xl sm:text-2xl text-[var(--text-main)]">
            {campaignSlug === 'noel-2026'
              ? 'Đố Vui Giáng Sinh 2026 (Facebook ↔ Website)'
              : 'Đố Vui Lễ Đức Maria, Mẹ Thiên Chúa (01/01/2027)'}
          </h2>
          <p className="text-xs text-[var(--text-muted)] font-serif">
            01 Giải Nhất · 01 Giải Nhì · 01 Giải Ba · 03 Giải Khuyến Khích (Quà lưu niệm Công giáo).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <select
            value={campaignSlug}
            onChange={(e) => setCampaignSlug(e.target.value)}
            className="px-3 py-2.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-card)] text-xs font-serif font-bold text-[var(--text-main)]"
          >
            <option value={MARIAN_CAMPAIGN_SLUG}>Lễ Mẹ Thiên Chúa 01/01</option>
            <option value="noel-2026">Giáng Sinh 2026</option>
          </select>
          <Link
            href="/admin/quay-so"
            className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-serif font-black inline-flex items-center gap-1.5 shadow-md"
          >
            <Trophy className="w-3.5 h-3.5" />
            <span>Mở Quay Số Online</span>
          </Link>
          <Link
            href={publicHref}
            target="_blank"
            className="px-3.5 py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-600 dark:text-amber-300 text-xs font-serif font-bold inline-flex items-center gap-1.5"
          >
            <span>Trang {publicHref}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            onClick={() => loadEntries(campaignSlug)}
            disabled={loading}
            className="px-3 py-2.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-card)] text-xs font-serif font-bold text-[var(--text-main)] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={entries.length === 0}
            className="px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-serif font-bold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-card)]">
          <div className="text-[11px] font-serif text-[var(--text-muted)]">Tổng Mã Đã Cấp</div>
          <div className="text-2xl font-mono font-black text-[var(--text-main)] mt-1">{stats.total}</div>
        </div>
        <div className="p-4 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-card)]">
          <div className="text-[11px] font-serif text-[var(--text-muted)]">Hợp Lệ Quay Số</div>
          <div className="text-2xl font-mono font-black text-emerald-600 dark:text-emerald-400 mt-1">{stats.eligible}</div>
        </div>
        <div className="p-4 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-card)]">
          <div className="text-[11px] font-serif text-[var(--text-muted)]">Đã Xác Minh FB</div>
          <div className="text-2xl font-mono font-black text-sky-600 dark:text-sky-400 mt-1">{stats.verified}</div>
        </div>
        <div className="p-4 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-card)]">
          <div className="text-[11px] font-serif text-[var(--text-muted)]">Điểm Tuyệt Đối (5/5)</div>
          <div className="text-2xl font-mono font-black text-amber-600 dark:text-amber-400 mt-1">{stats.perfectScore}</div>
        </div>
      </div>

      {/* Ready-to-copy Facebook Scripts */}
      <div className="space-y-3">
        <h3 className="font-serif font-bold text-sm text-[var(--text-main)]">
          Kịch Bản Đăng Facebook Sẵn Sàng Copy-Paste
        </h3>
        <div className="flex flex-wrap gap-2">
          {scripts.map((script) => (
            <button
              key={script.id}
              type="button"
              onClick={() => setActiveScriptId(script.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-serif font-bold border transition cursor-pointer ${
                activeScriptId === script.id
                  ? 'bg-amber-500 text-slate-950 border-amber-400'
                  : 'bg-[var(--bg-main)] text-[var(--text-muted)] border-[var(--border-card)] hover:text-[var(--text-main)]'
              }`}
            >
              {script.title}
            </button>
          ))}
        </div>

        <div className="rounded-2xl bg-[var(--bg-main)] border border-[var(--border-card)] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[var(--text-muted)]">
            <span>Lịch đăng gợi ý: {activeScript.schedule}</span>
            <button
              type="button"
              onClick={() => handleCopy(activeScript.id, activeScript.content)}
              className="inline-flex items-center gap-1.5 text-amber-600 dark:text-amber-400 font-bold cursor-pointer hover:underline"
            >
              {copiedId === activeScript.id ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Đã sao chép!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Sao chép nội dung</span>
                </>
              )}
            </button>
          </div>
          <textarea
            readOnly
            rows={10}
            value={activeScript.content}
            className="w-full rounded-xl bg-[var(--bg-card)] border border-[var(--border-card)] p-3.5 text-xs font-serif leading-relaxed text-[var(--text-main)] resize-none outline-none"
          />
        </div>
      </div>

      {/* Live Entries Table */}
      <div className="space-y-3">
        <h3 className="font-serif font-bold text-sm text-[var(--text-main)] flex items-center gap-2">
          <Users className="w-4 h-4 text-amber-500" />
          <span>Danh Sách Mã Dự Thưởng Mới Nhất ({entries.length})</span>
        </h3>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs font-serif text-rose-500">
            {errorMsg}
          </div>
        )}

        {entries.length === 0 ? (
          <div className="p-6 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-card)] text-center text-xs font-serif text-[var(--text-muted)]">
            Chưa có người chơi nào hoàn thành &amp; nhận mã dự thưởng.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-[var(--border-card)]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--bg-main)] text-[var(--text-muted)] font-mono uppercase text-[10px]">
                <tr>
                  <th className="px-4 py-3">Mã Dự Thưởng</th>
                  <th className="px-4 py-3">Họ &amp; Tên</th>
                  <th className="px-4 py-3">Tên Facebook</th>
                  <th className="px-4 py-3">Điểm</th>
                  <th className="px-4 py-3">Hợp Lệ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-card)]">
                {entries.slice(0, 50).map((e) => (
                  <tr key={e.id} className="hover:bg-amber-500/5">
                    <td className="px-4 py-2.5 font-mono font-bold text-amber-600 dark:text-amber-400">
                      {e.entry_code}
                    </td>
                    <td className="px-4 py-2.5 font-serif">
                      {[e.christian_name, e.full_name].filter(Boolean).join(' ')}
                    </td>
                    <td className="px-4 py-2.5 font-serif">{e.facebook_name}</td>
                    <td className="px-4 py-2.5 font-mono font-bold">
                      {e.score}/{e.total_questions}
                    </td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          e.eligible_for_draw
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                            : 'bg-stone-500/15 text-stone-500'
                        }`}
                      >
                        {e.eligible_for_draw ? 'Hợp lệ' : 'Quá hạn'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
