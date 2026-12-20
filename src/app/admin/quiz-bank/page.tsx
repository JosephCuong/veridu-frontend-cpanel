'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import * as XLSX from 'xlsx';
import {
  Database,
  UploadCloud,
  Plus,
  Search,
  Trash2,
  Edit3,
  Check,
  AlertCircle,
  FileText,
  BookOpen,
  Settings,
  RefreshCw,
  Download,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  X,
  Radio,
  CheckSquare,
  Square,
} from 'lucide-react';
import { getStoredUser, UserProfile } from '@/lib/auth';
import { isAdminUser, isQuizManagerUser } from '@/lib/quiz';
import { VeriduScriptureIcon, VeriduKeysIcon } from '@/components/icons/VeriduIcons';

const SUBJECT_OPTIONS = [
  'Giáo Lý',
  'Cựu Ước',
  'Tân Ước',
  'Phụng Vụ',
  'Kinh Thánh',
  'Hành Các Thánh',
];

const GRADE_OPTIONS = [
  { value: 'song-dao', label: 'Sống Đạo (11-14 tuổi)' },
  { value: 'khai-tam', label: 'Khai Tâm' },
  { value: 'xung-toi', label: 'Rước Lễ / Xưng Tội' },
  { value: 'them-suc', label: 'Thêm Sức' },
  { value: 'vao-doi', label: 'Vào Đời' },
];

const DIFFICULTY_OPTIONS = ['Dễ', 'Trung Bình', 'Khó'];

const LETTER_TO_INDEX: Record<string, number> = {
  A: 0,
  B: 1,
  C: 2,
  D: 3,
  '1': 0,
  '2': 1,
  '3': 2,
  '4': 3,
};
const INDEX_TO_LETTER = ['A', 'B', 'C', 'D'];

interface BankStats {
  totalAll: number;
  bySubject: Record<string, number>;
  byDifficulty: Record<string, number>;
  byGrade: Record<string, number>;
}

function normalizeRowsFromSheet(rows: any[]) {
  const result: any[] = [];
  for (const row of rows) {
    const title = String(
      row.TieuDe ?? row.title ?? row.CauHoi ?? row['Câu hỏi'] ?? row['Nội dung câu hỏi'] ?? ''
    ).trim();

    const options = [
      row.DapAnA ?? row['Đáp án A'] ?? row.A ?? '',
      row.DapAnB ?? row['Đáp án B'] ?? row.B ?? '',
      row.DapAnC ?? row['Đáp án C'] ?? row.C ?? '',
      row.DapAnD ?? row['Đáp án D'] ?? row.D ?? '',
    ]
      .map((v) => String(v ?? '').trim())
      .filter(Boolean);

    if (!title || options.length < 2) continue;

    const rawAns = String(
      row.DapAnDung ?? row['Đáp án đúng'] ?? row.correct_answer ?? row.Correct ?? 'A'
    )
      .toUpperCase()
      .trim();
    const rawIdx = LETTER_TO_INDEX[rawAns] ?? 0;
    const answer_index = Math.min(rawIdx, options.length - 1);
    const correct_answer = INDEX_TO_LETTER[answer_index] || 'A';

    const rawDiff = String(row.DoKho ?? row['Độ khó'] ?? row.difficulty ?? 'Dễ').trim();
    const difficulty = rawDiff === 'Thường' ? 'Trung Bình' : rawDiff;

    result.push({
      title,
      subject: String(row.PhanMon ?? row['Phân môn'] ?? row.ChuDe ?? row['Chủ đề'] ?? row.subject ?? 'Giáo Lý').trim(),
      difficulty,
      grade_level: String(row.KhoiLop ?? row['Khối lớp'] ?? row.grade_level ?? 'song-dao').trim(),
      bible_book: String(row.SachKT ?? row['Trích dẫn'] ?? row.TrichDan ?? row.bible_book ?? '').trim(),
      bible_topic: String(row.ChuDeKT ?? row.bible_topic ?? '').trim(),
      options,
      correct_answer,
      answer_index,
      explanation: String(row.GiaiThich ?? row['Giải thích'] ?? row.explanation ?? '').trim(),
      hint: String(row.GoiY ?? row['Gợi ý'] ?? row.hint ?? '').trim(),
    });
  }
  return result;
}

export default function QuizBankStudioPage() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [activeTab, setActiveTab] = useState<'list' | 'import' | 'create' | 'settings'>('list');

  // Game Background Settings State (Admin only)
  const [gameSettings, setGameSettings] = useState({
    landing_bg_url: 'https://images.unsplash.com/photo-1548625361-9c8eb25c56df?q=80&w=1920&auto=format&fit=crop',
    millionaire_bg_url: 'https://images.unsplash.com/photo-1544717305-2782549b5136?q=80&w=1920&auto=format&fit=crop',
    overlay_opacity: 0.85,
  });
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [settingsMessage, setSettingsMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // List State
  const [questions, setQuestions] = useState<any[]>([]);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [stats, setStats] = useState<BankStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [gradeFilter, setGradeFilter] = useState('all');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [exporting, setExporting] = useState(false);
  const [deletingBatch, setDeletingBatch] = useState(false);
  const [listBanner, setListBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Import State
  const [importInputMode, setImportInputMode] = useState<'file' | 'url' | 'paste'>('file');
  const [sheetUrl, setSheetUrl] = useState('');
  const [pastedCsv, setPastedCsv] = useState('');
  const [parsedPreview, setParsedPreview] = useState<any[]>([]);
  const [isImporting, setIsImporting] = useState(false);
  const [importStatus, setImportStatus] = useState<{ type: 'info' | 'success' | 'error'; text: string } | null>(null);

  // Edit Modal State
  const [editingQuestion, setEditingQuestion] = useState<any | null>(null);
  const [saveLoading, setSaveLoading] = useState(false);
  const [editError, setEditError] = useState('');

  // Single Question Creation State
  const [newQuestion, setNewQuestion] = useState({
    title: '',
    subject: 'Giáo Lý',
    difficulty: 'Dễ',
    grade_level: 'song-dao',
    bible_book: '',
    bible_topic: '',
    options: ['', '', '', ''],
    correct_answer: 'A',
    explanation: '',
    hint: '',
  });
  const [createSaving, setCreateSaving] = useState(false);
  const [createMessage, setCreateMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const canManage = isQuizManagerUser(user);
  const isAdmin = isAdminUser(user);

  const loadQuestions = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '25',
        subject: subjectFilter,
        difficulty: difficultyFilter,
        grade_level: gradeFilter,
        search: appliedSearch,
        includeStats: '1',
      });
      const res = await fetch(`/api/quiz-bank/list?${params.toString()}`, { cache: 'no-store' });
      const data = await res.json();
      if (data.success) {
        setQuestions(data.questions || []);
        setTotalQuestions(data.total || 0);
        if (data.stats) setStats(data.stats);
        setSelectedIds([]);
      }
    } catch {
      // ignore transient errors
    } finally {
      setLoading(false);
    }
  }, [page, subjectFilter, difficultyFilter, gradeFilter, appliedSearch]);

  const loadGameCustomSettings = useCallback(async () => {
    try {
      const res = await fetch('/api/game/settings');
      const data = await res.json();
      if (data.success && data.settings) {
        setGameSettings(data.settings);
      }
    } catch {}
  }, []);

  useEffect(() => {
    const stored = getStoredUser();
    setUser(stored);
    setAuthChecked(true);
    loadGameCustomSettings();
  }, [loadGameCustomSettings]);

  useEffect(() => {
    if (authChecked && canManage) {
      loadQuestions();
    }
  }, [authChecked, canManage, loadQuestions]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setAppliedSearch(search.trim());
  };

  // ── Unified SheetJS Template Download ──
  const downloadSampleTemplate = () => {
    const sampleData = [
      {
        TieuDe: 'Thiên Chúa đã trao ban Mười Điều Răn cho ai và tại ngọn núi nào?',
        PhanMon: 'Cựu Ước',
        DoKho: 'Dễ',
        KhoiLop: 'song-dao',
        SachKT: 'Xh 20,1-17',
        DapAnA: 'Môsê tại Núi Sinai',
        DapAnB: 'Áp-ra-ham tại Núi Mô-ri-gia',
        DapAnC: 'Vua Đavít tại Núi Si-on',
        DapAnD: 'Tiên tri Ê-li-a tại Núi Cát-minh',
        DapAnDung: 'A',
        GiaiThich: 'Môsê đón nhận Thập Giới trong hành trình Xuất Hành (GLHTCG 2056).',
        GoiY: 'Sách Xuất Hành chương 20',
      },
      {
        TieuDe: 'Bí tích nào là nguồn mạch và tột đỉnh của toàn bộ đời sống Kitô giáo?',
        PhanMon: 'Giáo Lý',
        DoKho: 'Trung Bình',
        KhoiLop: 'them-suc',
        SachKT: 'LG 11',
        DapAnA: 'Bí tích Rửa Tội',
        DapAnB: 'Bí tích Thánh Thể',
        DapAnC: 'Bí tích Thêm Sức',
        DapAnD: 'Bí tích Hòa Giải',
        DapAnDung: 'B',
        GiaiThich: 'Hiến chế Lumen Gentium số 11 và GLHTCG 1324 khẳng định Thánh Thể là nguồn mạch và tột đỉnh.',
        GoiY: 'Bí tích Mình Máu Thánh Chúa',
      },
    ];

    const ws = XLSX.utils.json_to_sheet(sampleData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Ngan_Hang_Cau_Hoi');
    XLSX.writeFile(wb, 'Mau_Ngan_Hang_Cau_Hoi_VERIDU.xlsx');
  };

  // ── Export Filtered Bank to Excel ──
  const handleExportExcel = async () => {
    setExporting(true);
    setListBanner(null);
    try {
      const params = new URLSearchParams({
        page: '1',
        limit: '1000',
        subject: subjectFilter,
        difficulty: difficultyFilter,
        grade_level: gradeFilter,
        search: appliedSearch,
      });
      const res = await fetch(`/api/quiz-bank/list?${params.toString()}`, { cache: 'no-store' });
      const data = await res.json();
      if (!data.success || !Array.isArray(data.questions) || data.questions.length === 0) {
        setListBanner({ type: 'error', text: 'Không có câu hỏi nào để xuất Excel.' });
        return;
      }
      const rows = data.questions.map((q: any) => ({
        ID: q.id,
        TieuDe: q.title,
        PhanMon: q.subject || 'Giáo Lý',
        DoKho: q.difficulty || 'Trung Bình',
        KhoiLop: q.grade_level || 'song-dao',
        SachKT: q.bible_book || '',
        DapAnA: q.options?.[0] || '',
        DapAnB: q.options?.[1] || '',
        DapAnC: q.options?.[2] || '',
        DapAnD: q.options?.[3] || '',
        DapAnDung: q.correct_answer || INDEX_TO_LETTER[q.answer_index ?? 0] || 'A',
        GiaiThich: q.explanation || '',
        GoiY: q.hint || '',
      }));
      const ws = XLSX.utils.json_to_sheet(rows);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Kho_Cau_Hoi_VERIDU');
      XLSX.writeFile(wb, `Kho_Cau_Hoi_VERIDU_${rows.length}_cau.xlsx`);
      setListBanner({ type: 'success', text: `Đã xuất ${rows.length} câu hỏi ra tệp Excel (.xlsx).` });
    } catch (err: any) {
      setListBanner({ type: 'error', text: 'Lỗi xuất tệp: ' + err.message });
    } finally {
      setExporting(false);
    }
  };

  // ── Import Handlers using SheetJS (Zero quote bugs!) ──
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const buffer = event.target?.result;
        const wb = XLSX.read(buffer, { type: 'array' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rawRows = XLSX.utils.sheet_to_json(ws);
        const parsed = normalizeRowsFromSheet(rawRows);
        setParsedPreview(parsed);
        if (parsed.length > 0) {
          setImportStatus({
            type: 'success',
            text: `Đã phân tích thành công ${parsed.length} câu hỏi từ tệp ${file.name}.`,
          });
        } else {
          setImportStatus({
            type: 'error',
            text: 'Không tìm thấy dòng câu hỏi hợp lệ. Hãy kiểm tra tên cột theo File Mẫu.',
          });
        }
      } catch (err: any) {
        setImportStatus({ type: 'error', text: 'Lỗi đọc tệp Excel/CSV: ' + err.message });
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleFetchGoogleSheet = async () => {
    if (!sheetUrl.trim()) return;
    try {
      setImportStatus({ type: 'info', text: 'Đang tải dữ liệu từ Google Sheets qua máy chủ...' });
      const res = await fetch('/api/quiz-bank/fetch-sheet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ url: sheetUrl.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setImportStatus({
          type: 'error',
          text: data.error || 'Không thể tải Google Sheets. Hãy kiểm tra quyền chia sẻ công khai.',
        });
        return;
      }
      const wb = XLSX.read(data.csv, { type: 'string' });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rawRows = XLSX.utils.sheet_to_json(ws);
      const parsed = normalizeRowsFromSheet(rawRows);
      setParsedPreview(parsed);
      setImportStatus({
        type: parsed.length > 0 ? 'success' : 'error',
        text:
          parsed.length > 0
            ? `Đã trích xuất thành công ${parsed.length} câu hỏi từ Google Sheets.`
            : 'Tải được Sheet nhưng không khớp tên cột mẫu.',
      });
    } catch (e: any) {
      setImportStatus({ type: 'error', text: `Lỗi kết nối: ${e.message}` });
    }
  };

  const handlePasteCsvParse = () => {
    if (!pastedCsv.trim()) return;
    try {
      const wb = XLSX.read(pastedCsv.trim(), { type: 'string' });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rawRows = XLSX.utils.sheet_to_json(ws);
      const parsed = normalizeRowsFromSheet(rawRows);
      setParsedPreview(parsed);
      setImportStatus({
        type: parsed.length > 0 ? 'success' : 'error',
        text:
          parsed.length > 0
            ? `Đã phân tích ${parsed.length} câu hỏi từ dữ liệu dán.`
            : 'Không nhận diện được cột hợp lệ từ văn bản CSV.',
      });
    } catch (err: any) {
      setImportStatus({ type: 'error', text: 'Lỗi phân tích CSV: ' + err.message });
    }
  };

  const executeBatchImport = async () => {
    if (parsedPreview.length === 0) return;
    setIsImporting(true);
    setImportStatus({ type: 'info', text: 'Đang nạp vào Ngân hàng câu hỏi Supabase...' });

    try {
      const res = await fetch('/api/quiz-bank/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ questions: parsedPreview }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setImportStatus({ type: 'success', text: data.message });
        setParsedPreview([]);
        setPastedCsv('');
        setSheetUrl('');
        loadQuestions();
        setTimeout(() => setActiveTab('list'), 1200);
      } else {
        setImportStatus({ type: 'error', text: data.error || data.message || 'Nạp dữ liệu thất bại.' });
      }
    } catch (e: any) {
      setImportStatus({ type: 'error', text: `Lỗi kết nối: ${e.message}` });
    } finally {
      setIsImporting(false);
    }
  };

  // ── Single & Batch Delete (Admin Only) ──
  const handleDeleteQuestion = async (id: number) => {
    if (!isAdmin) return;
    if (!confirm('Bạn có chắc muốn xóa câu hỏi này khỏi Ngân hàng đề?')) return;
    setListBanner(null);
    try {
      const res = await fetch(`/api/quiz-bank/delete?id=${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setQuestions((prev) => prev.filter((q) => q.id !== id));
        setTotalQuestions((prev) => Math.max(0, prev - 1));
        setSelectedIds((prev) => prev.filter((sid) => sid !== id));
        setListBanner({ type: 'success', text: 'Đã xóa câu hỏi khỏi ngân hàng đề.' });
      } else {
        setListBanner({ type: 'error', text: data.error || 'Không thể xóa câu hỏi.' });
      }
    } catch (err: any) {
      setListBanner({ type: 'error', text: err.message });
    }
  };

  const handleBatchDelete = async () => {
    if (!isAdmin || selectedIds.length === 0) return;
    if (!confirm(`Bạn có chắc muốn xóa ${selectedIds.length} câu hỏi đã chọn khỏi Ngân hàng đề?`)) return;
    setDeletingBatch(true);
    setListBanner(null);
    try {
      const res = await fetch(`/api/quiz-bank/delete?ids=${selectedIds.join(',')}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setListBanner({ type: 'success', text: data.message || `Đã xóa ${selectedIds.length} câu hỏi.` });
        setSelectedIds([]);
        loadQuestions();
      } else {
        setListBanner({ type: 'error', text: data.error || 'Xóa hàng loạt thất bại.' });
      }
    } catch (err: any) {
      setListBanner({ type: 'error', text: err.message });
    } finally {
      setDeletingBatch(false);
    }
  };

  const toggleSelectRow = (id: number) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const toggleSelectAllOnPage = () => {
    if (selectedIds.length === questions.length && questions.length > 0) {
      setSelectedIds([]);
    } else {
      setSelectedIds(questions.map((q) => q.id));
    }
  };

  // ── Full Edit Modal Handlers ──
  const openEditModal = (q: any) => {
    const opts = Array.isArray(q.options) ? [...q.options] : ['', '', '', ''];
    while (opts.length < 4) opts.push('');
    const letter =
      q.correct_answer && q.correct_answer in LETTER_TO_INDEX
        ? q.correct_answer
        : INDEX_TO_LETTER[q.answer_index ?? 0] || 'A';

    setEditError('');
    setEditingQuestion({
      ...q,
      options: opts.slice(0, 4),
      correct_answer: letter,
      answer_index: LETTER_TO_INDEX[letter] ?? 0,
      bible_book: q.bible_book || '',
      hint: q.hint || '',
      explanation: q.explanation || '',
    });
  };

  const handleSaveEdit = async () => {
    if (!editingQuestion) return;
    setEditError('');
    const cleanedOpts = (editingQuestion.options || []).map((o: string) => o.trim());
    if (!editingQuestion.title?.trim() || cleanedOpts.filter(Boolean).length < 2) {
      setEditError('Vui lòng nhập tiêu đề câu hỏi và ít nhất 2 phương án trả lời.');
      return;
    }

    setSaveLoading(true);
    try {
      const payload = {
        id: editingQuestion.id,
        title: editingQuestion.title.trim(),
        subject: editingQuestion.subject,
        difficulty: editingQuestion.difficulty,
        grade_level: editingQuestion.grade_level,
        bible_book: editingQuestion.bible_book,
        hint: editingQuestion.hint,
        explanation: editingQuestion.explanation,
        options: cleanedOpts.filter(Boolean),
        correct_answer: editingQuestion.correct_answer,
        answer_index: LETTER_TO_INDEX[editingQuestion.correct_answer] ?? 0,
      };

      const res = await fetch('/api/quiz-bank/update', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setQuestions((prev) => prev.map((q) => (q.id === editingQuestion.id ? data.question : q)));
        setEditingQuestion(null);
        setListBanner({ type: 'success', text: `Đã cập nhật câu hỏi #${editingQuestion.id}.` });
      } else {
        setEditError(data.error || 'Không thể lưu thay đổi.');
      }
    } catch (err: any) {
      setEditError(err.message || 'Lỗi kết nối.');
    } finally {
      setSaveLoading(false);
    }
  };

  // ── Create Single Question ──
  const handleCreateSingleQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateMessage(null);
    if (!newQuestion.title.trim() || newQuestion.options.some((o) => !o.trim())) {
      setCreateMessage({ type: 'error', text: 'Vui lòng nhập đầy đủ tiêu đề và cả 4 đáp án A, B, C, D.' });
      return;
    }

    setCreateSaving(true);
    try {
      const res = await fetch('/api/quiz-bank/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          questions: [
            {
              ...newQuestion,
              answer_index: LETTER_TO_INDEX[newQuestion.correct_answer] ?? 0,
            },
          ],
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setCreateMessage({ type: 'success', text: 'Đã thêm câu hỏi mới vào Ngân hàng đề thành công.' });
        setNewQuestion({
          title: '',
          subject: 'Giáo Lý',
          difficulty: 'Dễ',
          grade_level: 'song-dao',
          bible_book: '',
          bible_topic: '',
          options: ['', '', '', ''],
          correct_answer: 'A',
          explanation: '',
          hint: '',
        });
        loadQuestions();
      } else {
        setCreateMessage({ type: 'error', text: data.error || 'Không thể tạo câu hỏi.' });
      }
    } catch (err: any) {
      setCreateMessage({ type: 'error', text: err.message || 'Lỗi kết nối.' });
    } finally {
      setCreateSaving(false);
    }
  };

  // ── Save Game Settings (Admin Only) ──
  const handleSaveGameSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsSaving(true);
    setSettingsMessage(null);
    try {
      const res = await fetch('/api/game/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(gameSettings),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSettingsMessage({ type: 'success', text: 'Đã lưu thành công cài đặt hình nền và lớp phủ mờ cho cổng game.' });
      } else {
        setSettingsMessage({ type: 'error', text: data.error || 'Không thể lưu cài đặt.' });
      }
    } catch (err: any) {
      setSettingsMessage({ type: 'error', text: 'Lỗi kết nối: ' + err.message });
    } finally {
      setSettingsSaving(false);
    }
  };

  if (authChecked && (!user || !canManage)) {
    return (
      <div className="min-h-screen bg-[var(--bg-main)] flex items-center justify-center p-4 pt-28 pb-20">
        <div className="max-w-md w-full p-8 rounded-3xl bg-[var(--bg-card)] border border-[var(--border-card)] shadow-2xl text-center space-y-5">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-500 flex items-center justify-center">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h2 className="font-serif font-black text-2xl text-[var(--text-main)]">Truy Cập Bị Giới Hạn</h2>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] font-serif leading-relaxed">
            Studio Ngân Hàng Câu Hỏi dành cho <strong>Quản Trị Viên</strong>, <strong>Giáo Lý Viên</strong> và{' '}
            <strong>Giảng Viên</strong> được phân quyền.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2 pt-2">
            <Link
              href="/dang-nhap?redirect=/admin/quiz-bank"
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-serif font-bold text-xs hover:bg-amber-400 transition"
            >
              Đăng Nhập Quản Trị / GLV
            </Link>
            <Link
              href="/quiz"
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-card)] text-xs font-serif font-bold text-[var(--text-muted)] hover:text-amber-500 transition"
            >
              Về Đấu Trường Quiz
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-main)] font-sans pb-24 pt-28 sm:pt-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* ── 1. HEADER ── */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[var(--border-card)] pb-5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-400 font-mono text-[10px] font-bold tracking-widest uppercase">
                <VeriduKeysIcon className="w-3 h-3" />
                NGÂN HÀNG DỮ LIỆU GIÁO LÝ &amp; KINH THÁNH
              </span>
              <Link
                href="/quiz/control"
                className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 text-[11px] font-bold hover:bg-emerald-500/25 transition"
              >
                <Radio className="w-3 h-3" /> Mở Phòng Thi Live (GLV)
              </Link>
            </div>
            <h1 className="font-serif font-black text-2xl sm:text-3xl text-[var(--text-main)] mt-1.5 flex items-center gap-2.5">
              <Database className="w-7 h-7 text-amber-500" />
              <span>Studio Ngân Hàng Câu Hỏi</span>
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] font-serif mt-1">
              Quản trị, hiệu đính, nhập/xuất Excel &amp; Google Sheets, cấp phát câu hỏi cho Đấu Trường Quiz, LMS và Cổng Game.
            </p>
          </div>

          {/* Tab Navigation */}
          <div className="flex flex-wrap items-center gap-1.5 bg-[var(--bg-card)] p-1.5 rounded-2xl border border-[var(--border-card)] shadow-sm">
            <button
              onClick={() => setActiveTab('list')}
              className={`px-3.5 py-2 rounded-xl text-xs font-serif font-bold transition flex items-center gap-2 cursor-pointer ${
                activeTab === 'list'
                  ? 'bg-amber-500 text-slate-950 shadow-md font-black'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Danh Sách ({totalQuestions})</span>
            </button>

            <button
              onClick={() => setActiveTab('import')}
              className={`px-3.5 py-2 rounded-xl text-xs font-serif font-bold transition flex items-center gap-2 cursor-pointer ${
                activeTab === 'import'
                  ? 'bg-amber-500 text-slate-950 shadow-md font-black'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
              }`}
            >
              <UploadCloud className="w-4 h-4" />
              <span>Nhập Excel / Sheet</span>
            </button>

            <button
              onClick={() => setActiveTab('create')}
              className={`px-3.5 py-2 rounded-xl text-xs font-serif font-bold transition flex items-center gap-2 cursor-pointer ${
                activeTab === 'create'
                  ? 'bg-amber-500 text-slate-950 shadow-md font-black'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
              }`}
            >
              <Plus className="w-4 h-4" />
              <span>Soạn Câu Hỏi</span>
            </button>

            {isAdmin && (
              <button
                onClick={() => setActiveTab('settings')}
                className={`px-3.5 py-2 rounded-xl text-xs font-serif font-bold transition flex items-center gap-2 cursor-pointer ${
                  activeTab === 'settings'
                    ? 'bg-amber-500 text-slate-950 shadow-md font-black'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
              >
                <Settings className="w-4 h-4" />
                <span>Nền Game</span>
              </button>
            )}
          </div>
        </div>

        {/* ── STATS RIBBON ── */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            <div className="p-3.5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-card)]">
              <div className="text-[10px] font-mono uppercase text-[var(--text-muted)]">Tổng Kho Đề</div>
              <div className="font-mono font-black text-xl text-amber-500">{stats.totalAll}</div>
            </div>
            <div className="p-3.5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-card)]">
              <div className="text-[10px] font-mono uppercase text-[var(--text-muted)]">Giáo Lý</div>
              <div className="font-mono font-black text-xl text-[var(--text-main)]">
                {stats.bySubject['Giáo Lý'] || 0}
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-card)]">
              <div className="text-[10px] font-mono uppercase text-[var(--text-muted)]">Cựu &amp; Tân Ước</div>
              <div className="font-mono font-black text-xl text-[var(--text-main)]">
                {(stats.bySubject['Cựu Ước'] || 0) + (stats.bySubject['Tân Ước'] || 0) + (stats.bySubject['Kinh Thánh'] || 0)}
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-card)]">
              <div className="text-[10px] font-mono uppercase text-[var(--text-muted)]">Phụng Vụ</div>
              <div className="font-mono font-black text-xl text-[var(--text-main)]">
                {stats.bySubject['Phụng Vụ'] || 0}
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-card)]">
              <div className="text-[10px] font-mono uppercase text-[var(--text-muted)]">Hành Các Thánh</div>
              <div className="font-mono font-black text-xl text-[var(--text-main)]">
                {stats.bySubject['Hành Các Thánh'] || 0}
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-card)]">
              <div className="text-[10px] font-mono uppercase text-[var(--text-muted)]">Dễ / Trung Bình</div>
              <div className="font-mono font-black text-xl text-emerald-500">
                {stats.byDifficulty['Dễ'] || 0} / {stats.byDifficulty['Trung Bình'] || 0}
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-card)]">
              <div className="text-[10px] font-mono uppercase text-[var(--text-muted)]">Độ Khó: Khó</div>
              <div className="font-mono font-black text-xl text-rose-500">{stats.byDifficulty['Khó'] || 0}</div>
            </div>
          </div>
        )}

        {/* ── 2. TAB 1: LIST & SEARCH ── */}
        {activeTab === 'list' && (
          <div className="space-y-4">
            {listBanner && (
              <div
                className={`p-3.5 rounded-2xl border text-xs font-serif font-bold flex items-center justify-between gap-2 ${
                  listBanner.type === 'success'
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                    : 'bg-rose-500/10 border-rose-500/30 text-rose-500'
                }`}
              >
                <span className="flex items-center gap-2">
                  {listBanner.type === 'success' ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                  {listBanner.text}
                </span>
                <button onClick={() => setListBanner(null)} className="p-1 opacity-70 hover:opacity-100 cursor-pointer">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Filter & Action Bar */}
            <div className="p-4 rounded-3xl bg-[var(--bg-card)] border border-[var(--border-card)] shadow-md space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 flex-1 min-w-[240px]">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Tìm kiếm câu hỏi, giải thích hoặc trích dẫn..."
                      className="w-full pl-9 pr-4 py-2 rounded-xl bg-[var(--bg-main)] border border-[var(--border-card)] text-xs text-[var(--text-main)] focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-serif font-bold cursor-pointer"
                  >
                    Tìm
                  </button>
                </form>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={gradeFilter}
                    onChange={(e) => {
                      setGradeFilter(e.target.value);
                      setPage(1);
                    }}
                    className="px-3 py-2 rounded-xl bg-[var(--bg-main)] border border-[var(--border-card)] text-xs text-[var(--text-main)] font-serif"
                  >
                    <option value="all">Tất cả Khối Lớp</option>
                    {GRADE_OPTIONS.map((g) => (
                      <option key={g.value} value={g.value}>
                        {g.label}
                      </option>
                    ))}
                  </select>

                  <select
                    value={difficultyFilter}
                    onChange={(e) => {
                      setDifficultyFilter(e.target.value);
                      setPage(1);
                    }}
                    className="px-3 py-2 rounded-xl bg-[var(--bg-main)] border border-[var(--border-card)] text-xs text-[var(--text-main)] font-serif"
                  >
                    <option value="all">Tất cả Độ Khó</option>
                    {DIFFICULTY_OPTIONS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>

                  <select
                    value={subjectFilter}
                    onChange={(e) => {
                      setSubjectFilter(e.target.value);
                      setPage(1);
                    }}
                    className="px-3 py-2 rounded-xl bg-[var(--bg-main)] border border-[var(--border-card)] text-xs text-[var(--text-main)] font-serif"
                  >
                    <option value="all">Tất cả Phân Môn</option>
                    {SUBJECT_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    disabled={exporting}
                    onClick={handleExportExcel}
                    className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-serif font-bold inline-flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{exporting ? 'Đang xuất...' : 'Xuất Excel'}</span>
                  </button>

                  {isAdmin && selectedIds.length > 0 && (
                    <button
                      type="button"
                      disabled={deletingBatch}
                      onClick={handleBatchDelete}
                      className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-serif font-bold inline-flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Xóa ({selectedIds.length})</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Questions Table */}
            <div className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-card)] shadow-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs font-serif">
                  <thead>
                    <tr className="border-b border-[var(--border-card)] bg-amber-500/5 text-[11px] font-mono text-[var(--text-muted)] uppercase tracking-wider">
                      {isAdmin && (
                        <th className="py-3.5 px-3 w-10 text-center">
                          <button
                            type="button"
                            onClick={toggleSelectAllOnPage}
                            className="p-1 text-amber-500 cursor-pointer"
                            title="Chọn tất cả trang này"
                          >
                            {selectedIds.length === questions.length && questions.length > 0 ? (
                              <CheckSquare className="w-4 h-4" />
                            ) : (
                              <Square className="w-4 h-4 text-[var(--text-muted)]" />
                            )}
                          </button>
                        </th>
                      )}
                      <th className="py-3.5 px-3 w-12 text-center">#</th>
                      <th className="py-3.5 px-4 min-w-[300px]">Nội Dung Câu Hỏi</th>
                      <th className="py-3.5 px-4 w-32">Phân Môn &amp; Lớp</th>
                      <th className="py-3.5 px-4 w-28">Độ Khó</th>
                      <th className="py-3.5 px-4 min-w-[220px]">Đáp Án Đúng</th>
                      <th className="py-3.5 px-4 w-24 text-right">Thao Tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-card)]">
                    {loading ? (
                      <tr>
                        <td colSpan={isAdmin ? 7 : 6} className="py-12 text-center text-[var(--text-muted)]">
                          <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-amber-500" />
                          <span>Đang tải ngân hàng câu hỏi...</span>
                        </td>
                      </tr>
                    ) : questions.length === 0 ? (
                      <tr>
                        <td colSpan={isAdmin ? 7 : 6} className="py-12 text-center text-[var(--text-muted)]">
                          Chưa có câu hỏi nào khớp với bộ lọc.
                        </td>
                      </tr>
                    ) : (
                      questions.map((q, idx) => {
                        const isChecked = selectedIds.includes(q.id);
                        return (
                          <tr key={q.id} className="hover:bg-amber-500/[0.02] transition-colors">
                            {isAdmin && (
                              <td className="py-3.5 px-3 text-center">
                                <button
                                  type="button"
                                  onClick={() => toggleSelectRow(q.id)}
                                  className="p-1 text-amber-500 cursor-pointer"
                                >
                                  {isChecked ? (
                                    <CheckSquare className="w-4 h-4" />
                                  ) : (
                                    <Square className="w-4 h-4 text-[var(--text-muted)]" />
                                  )}
                                </button>
                              </td>
                            )}
                            <td className="py-3.5 px-3 font-mono text-center text-[var(--text-muted)]">
                              {(page - 1) * 25 + idx + 1}
                            </td>

                            <td className="py-3.5 px-4 space-y-1">
                              <strong className="text-xs sm:text-sm text-[var(--text-main)] block font-serif">
                                {q.title}
                              </strong>
                              {q.bible_book && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-amber-600 dark:text-amber-400">
                                  <VeriduScriptureIcon className="w-3 h-3" /> {q.bible_book}
                                </span>
                              )}
                              {q.explanation && (
                                <p className="text-[11px] text-[var(--text-muted)] italic line-clamp-1">
                                  Giải thích: {q.explanation}
                                </p>
                              )}
                            </td>

                            <td className="py-3.5 px-4 space-y-1">
                              <span className="px-2 py-0.5 rounded-md bg-[var(--bg-main)] border border-[var(--border-card)] text-[10px] font-bold text-amber-600 dark:text-amber-400 block w-max">
                                {q.subject || 'Giáo Lý'}
                              </span>
                              <span className="text-[10px] text-[var(--text-muted)] block">{q.grade_level}</span>
                            </td>

                            <td className="py-3.5 px-4">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  q.difficulty === 'Dễ'
                                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                                    : q.difficulty === 'Trung Bình'
                                    ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30'
                                    : 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30'
                                }`}
                              >
                                {q.difficulty}
                              </span>
                            </td>

                            <td className="py-3.5 px-4 space-y-1">
                              <div className="flex items-center gap-1.5 font-bold text-emerald-600 dark:text-emerald-400">
                                <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-[10px] font-mono shrink-0">
                                  {q.correct_answer || INDEX_TO_LETTER[q.answer_index ?? 0]}
                                </span>
                                <span className="line-clamp-1">{q.options?.[q.answer_index] || q.options?.[0]}</span>
                              </div>
                            </td>

                            <td className="py-3.5 px-4 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => openEditModal(q)}
                                  className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-500/10 transition cursor-pointer"
                                  title="Hiệu đính câu hỏi & đáp án"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                {isAdmin && (
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteQuestion(q.id)}
                                    className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 transition cursor-pointer"
                                    title="Xóa câu hỏi"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="p-4 border-t border-[var(--border-card)] flex items-center justify-between text-xs font-serif">
                <span className="text-[var(--text-muted)]">
                  Hiển thị trang {page} / {Math.max(1, Math.ceil(totalQuestions / 25))} ({totalQuestions} câu hỏi)
                </span>

                <div className="flex items-center gap-2">
                  <button
                    disabled={page <= 1}
                    onClick={() => setPage((prev) => prev - 1)}
                    className="p-2 rounded-xl bg-[var(--bg-main)] border border-[var(--border-card)] disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    disabled={page * 25 >= totalQuestions}
                    onClick={() => setPage((prev) => prev + 1)}
                    className="p-2 rounded-xl bg-[var(--bg-main)] border border-[var(--border-card)] disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── 3. TAB 2: IMPORT EXCEL / CSV / GOOGLE SHEETS ── */}
        {activeTab === 'import' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30">
              <div className="text-xs font-serif text-[var(--text-main)]">
                <strong>Định dạng chuẩn VERIDU:</strong> Hỗ trợ trực tiếp tệp <code>.xlsx</code>, <code>.xls</code>,{' '}
                <code>.csv</code> và Google Sheets với các cột <code>TieuDe</code> (hoặc <code>Câu hỏi</code>),{' '}
                <code>PhanMon</code>, <code>DoKho</code>, <code>KhoiLop</code>, <code>DapAnA..D</code>,{' '}
                <code>DapAnDung</code>, <code>GiaiThich</code>, <code>SachKT</code>.
              </div>
              <button
                type="button"
                onClick={downloadSampleTemplate}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-serif font-bold inline-flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" /> Tải File Mẫu (.xlsx)
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <button
                type="button"
                onClick={() => setImportInputMode('file')}
                className={`p-5 rounded-3xl border-2 text-left transition flex flex-col justify-between cursor-pointer ${
                  importInputMode === 'file'
                    ? 'border-amber-500 bg-amber-500/10 shadow-lg'
                    : 'border-[var(--border-card)] bg-[var(--bg-card)]'
                }`}
              >
                <UploadCloud className="w-6 h-6 text-amber-500 mb-2" />
                <div>
                  <h4 className="font-serif font-bold text-sm text-[var(--text-main)]">1. Tải Lên Excel / CSV</h4>
                  <p className="text-xs text-[var(--text-muted)] font-serif mt-0.5">Kéo thả tệp .xlsx, .xls hoặc .csv</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setImportInputMode('url')}
                className={`p-5 rounded-3xl border-2 text-left transition flex flex-col justify-between cursor-pointer ${
                  importInputMode === 'url'
                    ? 'border-amber-500 bg-amber-500/10 shadow-lg'
                    : 'border-[var(--border-card)] bg-[var(--bg-card)]'
                }`}
              >
                <FileSpreadsheet className="w-6 h-6 text-emerald-500 mb-2" />
                <div>
                  <h4 className="font-serif font-bold text-sm text-[var(--text-main)]">2. Nhập Google Sheets</h4>
                  <p className="text-xs text-[var(--text-muted)] font-serif mt-0.5">Tải qua máy chủ (không bị chặn CORS)</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setImportInputMode('paste')}
                className={`p-5 rounded-3xl border-2 text-left transition flex flex-col justify-between cursor-pointer ${
                  importInputMode === 'paste'
                    ? 'border-amber-500 bg-amber-500/10 shadow-lg'
                    : 'border-[var(--border-card)] bg-[var(--bg-card)]'
                }`}
              >
                <FileText className="w-6 h-6 text-indigo-500 mb-2" />
                <div>
                  <h4 className="font-serif font-bold text-sm text-[var(--text-main)]">3. Dán Trực Tiếp CSV</h4>
                  <p className="text-xs text-[var(--text-muted)] font-serif mt-0.5">Copy &amp; Paste nội dung bảng</p>
                </div>
              </button>
            </div>

            <div className="p-6 sm:p-8 rounded-3xl bg-[var(--bg-card)] border border-[var(--border-card)] shadow-xl space-y-5">
              {importInputMode === 'file' && (
                <div className="border-2 border-dashed border-amber-500/40 hover:border-amber-500 rounded-3xl p-8 text-center space-y-3 bg-[var(--bg-main)] transition cursor-pointer relative">
                  <input
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    onChange={handleFileUpload}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  />
                  <UploadCloud className="w-10 h-10 text-amber-500 mx-auto" />
                  <div>
                    <strong className="text-sm font-serif font-bold text-[var(--text-main)] block">
                      Kéo thả tệp .XLSX / .CSV vào đây hoặc bấm để chọn tệp
                    </strong>
                    <span className="text-xs text-[var(--text-muted)] font-serif">
                      Tự động nhận diện chuẩn cột tiếng Việt có dấu và không dấu
                    </span>
                  </div>
                </div>
              )}

              {importInputMode === 'url' && (
                <div className="space-y-3">
                  <label className="text-xs font-serif font-bold text-[var(--text-main)] block">
                    Đường dẫn Google Sheets (Bật chia sẻ: &ldquo;Bất kỳ ai có liên kết đều có thể xem&rdquo;)
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="url"
                      value={sheetUrl}
                      onChange={(e) => setSheetUrl(e.target.value)}
                      placeholder="https://docs.google.com/spreadsheets/d/.../edit"
                      className="flex-1 px-4 py-2.5 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-card)] text-xs text-[var(--text-main)] focus:outline-none focus:border-amber-500"
                    />
                    <button
                      type="button"
                      onClick={handleFetchGoogleSheet}
                      className="px-5 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-serif font-bold shadow-md cursor-pointer"
                    >
                      Đọc Dữ Liệu
                    </button>
                  </div>
                </div>
              )}

              {importInputMode === 'paste' && (
                <div className="space-y-3">
                  <label className="text-xs font-serif font-bold text-[var(--text-main)] block">
                    Dán văn bản CSV (Có dòng tiêu đề đầu tiên)
                  </label>
                  <textarea
                    rows={6}
                    value={pastedCsv}
                    onChange={(e) => setPastedCsv(e.target.value)}
                    placeholder={
                      'TieuDe,PhanMon,DoKho,KhoiLop,DapAnA,DapAnB,DapAnC,DapAnD,DapAnDung,GiaiThich\nChúa Giê-su sinh ra ở đâu?,Tân Ước,Dễ,song-dao,Bê-lem,Na-da-rét,Giê-ru-sa-lem,Ai Cập,A,Theo Lc 2,4-7'
                    }
                    className="w-full p-4 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-card)] text-xs font-mono text-[var(--text-main)] focus:outline-none focus:border-amber-500"
                  />
                  <button
                    type="button"
                    onClick={handlePasteCsvParse}
                    className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-serif font-bold cursor-pointer"
                  >
                    Phân Tích Văn Bản
                  </button>
                </div>
              )}

              {importStatus && (
                <div
                  className={`p-3.5 rounded-2xl border text-xs font-serif font-bold flex items-center gap-2 ${
                    importStatus.type === 'success'
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                      : importStatus.type === 'error'
                      ? 'bg-rose-500/10 border-rose-500/30 text-rose-500'
                      : 'bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-300'
                  }`}
                >
                  {importStatus.type === 'success' ? (
                    <Check className="w-4 h-4 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0" />
                  )}
                  <span>{importStatus.text}</span>
                </div>
              )}
            </div>

            {parsedPreview.length > 0 && (
              <div className="p-6 sm:p-8 rounded-3xl bg-[var(--bg-card)] border border-[var(--border-card)] shadow-xl space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-card)] pb-4">
                  <div>
                    <h3 className="font-serif font-bold text-lg text-[var(--text-main)]">
                      Bảng Xem Trước Dữ Liệu ({parsedPreview.length} câu hỏi)
                    </h3>
                    <p className="text-xs text-[var(--text-muted)] font-serif">
                      Kiểm tra lại dữ liệu trước khi bấm nạp vào Ngân hàng đề
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={executeBatchImport}
                    disabled={isImporting}
                    className="px-6 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-serif font-black shadow-lg shadow-emerald-600/30 transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {isImporting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                    <span>{isImporting ? 'Đang Nạp...' : 'Nạp Vào Ngân Hàng Đề'}</span>
                  </button>
                </div>

                <div className="max-h-96 overflow-y-auto rounded-2xl border border-[var(--border-card)]">
                  <table className="w-full text-left text-xs font-serif divide-y divide-[var(--border-card)]">
                    <thead className="bg-amber-500/10 sticky top-0">
                      <tr>
                        <th className="p-3">#</th>
                        <th className="p-3">Câu Hỏi</th>
                        <th className="p-3">Phân Môn</th>
                        <th className="p-3">Độ Khó</th>
                        <th className="p-3">Đáp Án Đúng</th>
                        <th className="p-3">Giải Thích</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-card)] bg-[var(--bg-main)]">
                      {parsedPreview.map((item, idx) => (
                        <tr key={idx}>
                          <td className="p-3 font-mono text-[var(--text-muted)]">{idx + 1}</td>
                          <td className="p-3 font-bold max-w-xs truncate">{item.title}</td>
                          <td className="p-3">{item.subject}</td>
                          <td className="p-3">
                            <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 text-[10px] font-bold">
                              {item.difficulty}
                            </span>
                          </td>
                          <td className="p-3 font-bold text-emerald-500">
                            {item.correct_answer}: {item.options?.[item.answer_index]}
                          </td>
                          <td className="p-3 text-[var(--text-muted)] max-w-xs truncate">{item.explanation}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── 4. TAB 3: CREATE SINGLE QUESTION ── */}
        {activeTab === 'create' && (
          <div className="max-w-3xl mx-auto p-6 sm:p-8 rounded-3xl bg-[var(--bg-card)] border border-[var(--border-card)] shadow-xl space-y-5">
            <h3 className="font-serif font-bold text-lg text-[var(--text-main)] border-b border-[var(--border-card)] pb-3">
              Soạn Câu Hỏi Giáo Lý &amp; Kinh Thánh Mới
            </h3>

            <form onSubmit={handleCreateSingleQuestion} className="space-y-4">
              <div>
                <label className="text-xs font-serif font-bold text-[var(--text-main)] block mb-1">
                  Nội Dung Câu Hỏi *
                </label>
                <textarea
                  rows={3}
                  required
                  value={newQuestion.title}
                  onChange={(e) => setNewQuestion({ ...newQuestion, title: e.target.value })}
                  placeholder="Nhập câu hỏi..."
                  className="w-full p-3.5 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-card)] text-xs text-[var(--text-main)] focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] font-serif font-bold text-[var(--text-muted)] block mb-1">Phân Môn</label>
                  <select
                    value={newQuestion.subject}
                    onChange={(e) => setNewQuestion({ ...newQuestion, subject: e.target.value })}
                    className="w-full p-2.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-card)] text-xs"
                  >
                    {SUBJECT_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-serif font-bold text-[var(--text-muted)] block mb-1">Độ Khó</label>
                  <select
                    value={newQuestion.difficulty}
                    onChange={(e) => setNewQuestion({ ...newQuestion, difficulty: e.target.value })}
                    className="w-full p-2.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-card)] text-xs"
                  >
                    {DIFFICULTY_OPTIONS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-serif font-bold text-[var(--text-muted)] block mb-1">Khối Lớp</label>
                  <select
                    value={newQuestion.grade_level}
                    onChange={(e) => setNewQuestion({ ...newQuestion, grade_level: e.target.value })}
                    className="w-full p-2.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-card)] text-xs"
                  >
                    {GRADE_OPTIONS.map((g) => (
                      <option key={g.value} value={g.value}>
                        {g.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2.5 pt-2">
                <label className="text-xs font-serif font-bold text-[var(--text-main)] block">
                  Bốn Phương Án Trả Lời &amp; Đánh Dấu Đáp Án Đúng:
                </label>
                {['A', 'B', 'C', 'D'].map((letter, idx) => (
                  <div key={letter} className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setNewQuestion({ ...newQuestion, correct_answer: letter })}
                      className={`w-8 h-8 rounded-xl font-mono font-bold text-xs flex items-center justify-center transition cursor-pointer ${
                        newQuestion.correct_answer === letter
                          ? 'bg-emerald-600 text-white shadow-md'
                          : 'bg-[var(--bg-main)] border border-[var(--border-card)] text-[var(--text-muted)]'
                      }`}
                      title={`Chọn ${letter} là đáp án đúng`}
                    >
                      {letter}
                    </button>
                    <input
                      type="text"
                      required
                      value={newQuestion.options[idx]}
                      onChange={(e) => {
                        const newOpts = [...newQuestion.options];
                        newOpts[idx] = e.target.value;
                        setNewQuestion({ ...newQuestion, options: newOpts });
                      }}
                      placeholder={`Đáp án ${letter}...`}
                      className="flex-1 p-2.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-card)] text-xs text-[var(--text-main)]"
                    />
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-serif font-bold text-[var(--text-main)] block mb-1">
                    Trích Dẫn Kinh Thánh / Văn Kiện
                  </label>
                  <input
                    type="text"
                    value={newQuestion.bible_book}
                    onChange={(e) => setNewQuestion({ ...newQuestion, bible_book: e.target.value })}
                    placeholder="Ví dụ: Mt 5,3-12 hoặc GLHTCG 1716"
                    className="w-full p-2.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-card)] text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-serif font-bold text-[var(--text-main)] block mb-1">
                    Gợi Ý (Tùy Chọn)
                  </label>
                  <input
                    type="text"
                    value={newQuestion.hint}
                    onChange={(e) => setNewQuestion({ ...newQuestion, hint: e.target.value })}
                    placeholder="Gợi ý ngắn cho người chơi..."
                    className="w-full p-2.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-card)] text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-serif font-bold text-[var(--text-main)] block mb-1">
                  Lời Giải Thích / Trích Dẫn Giáo Lý (GLHTCG)
                </label>
                <textarea
                  rows={2}
                  value={newQuestion.explanation}
                  onChange={(e) => setNewQuestion({ ...newQuestion, explanation: e.target.value })}
                  placeholder="Theo GLHTCG số 1716..."
                  className="w-full p-2.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-card)] text-xs"
                />
              </div>

              {createMessage && (
                <div
                  className={`p-3 rounded-xl text-xs font-bold border ${
                    createMessage.type === 'success'
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500'
                      : 'bg-rose-500/10 border-rose-500/30 text-rose-500'
                  }`}
                >
                  {createMessage.text}
                </div>
              )}

              <div className="flex justify-end pt-3">
                <button
                  type="submit"
                  disabled={createSaving}
                  className="px-6 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-serif font-black shadow-lg shadow-amber-500/20 cursor-pointer disabled:opacity-50"
                >
                  {createSaving ? 'Đang Lưu...' : 'Lưu Câu Hỏi Vào Ngân Hàng'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ── 5. TAB 4: GAME & BACKGROUND SETTINGS (ADMIN ONLY) ── */}
        {activeTab === 'settings' && isAdmin && (
          <div className="max-w-3xl mx-auto p-6 sm:p-8 rounded-3xl bg-[var(--bg-card)] border border-[var(--border-card)] shadow-xl space-y-6">
            <div>
              <h3 className="font-serif font-bold text-lg text-[var(--text-main)] flex items-center gap-2">
                <Settings className="w-5 h-5 text-amber-500" />
                <span>Tùy Chỉnh Hình Nền &amp; Lớp Phủ Mờ Game</span>
              </h3>
              <p className="text-xs text-[var(--text-muted)] font-serif mt-1">
                Quản Trị Viên có thể thiết lập ảnh nền và độ tối lớp phủ cho Cổng Game (/game) và Chinh Phục Chân Lý.
              </p>
            </div>

            <form onSubmit={handleSaveGameSettings} className="space-y-5">
              <div className="space-y-2">
                <label className="text-xs font-serif font-bold text-[var(--text-main)] block">
                  1. Hình Nền Cổng Game (/game)
                </label>
                <input
                  type="url"
                  required
                  value={gameSettings.landing_bg_url}
                  onChange={(e) => setGameSettings({ ...gameSettings, landing_bg_url: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-card)] text-xs text-[var(--text-main)] font-mono"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-serif font-bold text-[var(--text-main)] block">
                  2. Hình Nền Chinh Phục Chân Lý (/game/trieu-phu-duc-tin)
                </label>
                <input
                  type="url"
                  required
                  value={gameSettings.millionaire_bg_url}
                  onChange={(e) => setGameSettings({ ...gameSettings, millionaire_bg_url: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-card)] text-xs text-[var(--text-main)] font-mono"
                />
              </div>

              <div className="space-y-2 p-4 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-card)]">
                <div className="flex items-center justify-between text-xs font-serif font-bold">
                  <span>3. Độ Tối Lớp Phủ Mờ (Dark Overlay Opacity):</span>
                  <span className="font-mono text-amber-500">{Math.round(gameSettings.overlay_opacity * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.10"
                  max="0.95"
                  step="0.05"
                  value={gameSettings.overlay_opacity}
                  onChange={(e) => setGameSettings({ ...gameSettings, overlay_opacity: parseFloat(e.target.value) })}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>

              {settingsMessage && (
                <div
                  className={`p-3.5 rounded-2xl border text-xs font-serif font-bold flex items-center gap-2 ${
                    settingsMessage.type === 'success'
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                      : 'bg-rose-500/10 border-rose-500/30 text-rose-500'
                  }`}
                >
                  <Check className="w-4 h-4 shrink-0" />
                  <span>{settingsMessage.text}</span>
                </div>
              )}

              <div className="flex justify-end pt-3">
                <button
                  type="submit"
                  disabled={settingsSaving}
                  className="px-6 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-serif font-black shadow-lg shadow-amber-500/20 cursor-pointer disabled:opacity-50 flex items-center gap-2"
                >
                  {settingsSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                  <span>{settingsSaving ? 'Đang Lưu...' : 'Lưu Cài Đặt Nền Game'}</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ── 6. FULL EDIT MODAL (INCLUDING 4 OPTIONS, CORRECT ANSWER, BIBLE REF & HINT) ── */}
        {editingQuestion && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
            <div className="max-w-2xl w-full p-6 sm:p-8 rounded-3xl bg-[var(--bg-card)] border-2 border-amber-500 shadow-2xl text-[var(--text-main)] space-y-4 relative my-auto max-h-[92vh] overflow-y-auto">
              <button
                type="button"
                onClick={() => setEditingQuestion(null)}
                className="absolute top-5 right-5 p-1.5 rounded-full bg-[var(--bg-main)] text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <h3 className="font-serif font-bold text-lg text-amber-500">
                Hiệu Đính Câu Hỏi #{editingQuestion.id}
              </h3>

              <div className="space-y-3.5">
                <div>
                  <label className="text-xs font-bold block mb-1">Tiêu Đề Câu Hỏi *</label>
                  <textarea
                    rows={2}
                    value={editingQuestion.title}
                    onChange={(e) => setEditingQuestion({ ...editingQuestion, title: e.target.value })}
                    className="w-full p-3 rounded-xl bg-[var(--bg-main)] border border-[var(--border-card)] text-xs"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="text-[11px] font-bold block text-[var(--text-muted)] mb-1">Phân Môn</label>
                    <select
                      value={editingQuestion.subject}
                      onChange={(e) => setEditingQuestion({ ...editingQuestion, subject: e.target.value })}
                      className="w-full p-2 rounded-lg bg-[var(--bg-main)] border border-[var(--border-card)] text-xs"
                    >
                      {SUBJECT_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-bold block text-[var(--text-muted)] mb-1">Độ Khó</label>
                    <select
                      value={editingQuestion.difficulty}
                      onChange={(e) => setEditingQuestion({ ...editingQuestion, difficulty: e.target.value })}
                      className="w-full p-2 rounded-lg bg-[var(--bg-main)] border border-[var(--border-card)] text-xs"
                    >
                      {DIFFICULTY_OPTIONS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-bold block text-[var(--text-muted)] mb-1">Khối Lớp</label>
                    <select
                      value={editingQuestion.grade_level}
                      onChange={(e) => setEditingQuestion({ ...editingQuestion, grade_level: e.target.value })}
                      className="w-full p-2 rounded-lg bg-[var(--bg-main)] border border-[var(--border-card)] text-xs"
                    >
                      {GRADE_OPTIONS.map((g) => (
                        <option key={g.value} value={g.value}>
                          {g.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold block">4 Phương Án Trả Lời &amp; Đáp Án Đúng:</label>
                  {['A', 'B', 'C', 'D'].map((letter, idx) => (
                    <div key={letter} className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setEditingQuestion({
                            ...editingQuestion,
                            correct_answer: letter,
                            answer_index: idx,
                          })
                        }
                        className={`w-8 h-8 rounded-xl font-mono font-bold text-xs flex items-center justify-center transition cursor-pointer shrink-0 ${
                          editingQuestion.correct_answer === letter
                            ? 'bg-emerald-600 text-white shadow-md'
                            : 'bg-[var(--bg-main)] border border-[var(--border-card)] text-[var(--text-muted)]'
                        }`}
                        title={`Đặt ${letter} làm đáp án đúng`}
                      >
                        {letter}
                      </button>
                      <input
                        type="text"
                        value={editingQuestion.options?.[idx] || ''}
                        onChange={(e) => {
                          const updatedOpts = [...(editingQuestion.options || ['', '', '', ''])];
                          updatedOpts[idx] = e.target.value;
                          setEditingQuestion({ ...editingQuestion, options: updatedOpts });
                        }}
                        placeholder={`Đáp án ${letter}...`}
                        className="flex-1 p-2 rounded-xl bg-[var(--bg-main)] border border-[var(--border-card)] text-xs"
                      />
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-xs font-bold block mb-1">Trích Dẫn Kinh Thánh / Văn Kiện</label>
                    <input
                      type="text"
                      value={editingQuestion.bible_book || ''}
                      onChange={(e) => setEditingQuestion({ ...editingQuestion, bible_book: e.target.value })}
                      placeholder="Ví dụ: Mt 5,5 hoặc GLHTCG 1716"
                      className="w-full p-2 rounded-xl bg-[var(--bg-main)] border border-[var(--border-card)] text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold block mb-1">Gợi Ý</label>
                    <input
                      type="text"
                      value={editingQuestion.hint || ''}
                      onChange={(e) => setEditingQuestion({ ...editingQuestion, hint: e.target.value })}
                      placeholder="Gợi ý ngắn..."
                      className="w-full p-2 rounded-xl bg-[var(--bg-main)] border border-[var(--border-card)] text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold block mb-1">Lời Giải Thích</label>
                  <textarea
                    rows={2}
                    value={editingQuestion.explanation || ''}
                    onChange={(e) => setEditingQuestion({ ...editingQuestion, explanation: e.target.value })}
                    className="w-full p-2.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-card)] text-xs"
                  />
                </div>

                {editError && (
                  <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs font-bold">
                    {editError}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setEditingQuestion(null)}
                  className="px-4 py-2 rounded-xl bg-[var(--bg-main)] text-xs font-bold cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  onClick={handleSaveEdit}
                  disabled={saveLoading}
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black shadow-md cursor-pointer disabled:opacity-50"
                >
                  {saveLoading ? 'Đang Lưu...' : 'Lưu Hiệu Đính'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
