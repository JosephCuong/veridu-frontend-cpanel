import { NextRequest, NextResponse } from 'next/server';
import {
  fetchLiturgicalDay,
  fetchLiturgicalMonth,
  fetchLiturgicalRange,
  fetchLiturgicalYear,
  getVietnamIsoDate,
} from '@/lib/liturgical';

export const revalidate = 600;

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const CACHE_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Cache-Control': 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400',
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CACHE_HEADERS });
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const dateParam = searchParams.get('date')?.trim() || '';
  const yearParam = searchParams.get('year')?.trim() || '';
  const monthParam = searchParams.get('month')?.trim() || '';
  const fromParam = searchParams.get('from')?.trim() || '';
  const toParam = searchParams.get('to')?.trim() || '';

  try {
    // Mode 1: Date range (?from=YYYY-MM-DD&to=YYYY-MM-DD)
    if (fromParam || toParam) {
      if (!ISO_DATE_RE.test(fromParam) || !ISO_DATE_RE.test(toParam) || fromParam > toParam) {
        return NextResponse.json(
          { ok: false, error: 'Tham số from/to phải có định dạng YYYY-MM-DD và from <= to.' },
          { status: 400, headers: CACHE_HEADERS }
        );
      }
      const data = await fetchLiturgicalRange(fromParam, toParam);
      return NextResponse.json(
        { ok: true, mode: 'range', from: fromParam, to: toParam, count: data.length, data },
        { status: 200, headers: CACHE_HEADERS }
      );
    }

    // Mode 2 & 3: Month or full Year (?year=2027[&month=5])
    if (yearParam) {
      const year = Number(yearParam);
      if (!Number.isInteger(year) || year < 2020 || year > 2100) {
        return NextResponse.json(
          { ok: false, error: 'Tham số year phải là số nguyên từ 2020 đến 2100.' },
          { status: 400, headers: CACHE_HEADERS }
        );
      }
      if (monthParam) {
        const month = Number(monthParam);
        if (!Number.isInteger(month) || month < 1 || month > 12) {
          return NextResponse.json(
            { ok: false, error: 'Tham số month phải là số nguyên từ 1 đến 12.' },
            { status: 400, headers: CACHE_HEADERS }
          );
        }
        const data = await fetchLiturgicalMonth(year, month);
        return NextResponse.json(
          { ok: true, mode: 'month', year, month, count: data.length, data },
          { status: 200, headers: CACHE_HEADERS }
        );
      }
      const data = await fetchLiturgicalYear(year);
      return NextResponse.json(
        { ok: true, mode: 'year', year, count: data.length, data },
        { status: 200, headers: CACHE_HEADERS }
      );
    }

    // Mode 4: Single day (?date=YYYY-MM-DD or default today in Vietnam timezone)
    const targetDate = dateParam || getVietnamIsoDate();
    if (!ISO_DATE_RE.test(targetDate)) {
      return NextResponse.json(
        { ok: false, error: 'Tham số date phải có định dạng YYYY-MM-DD.' },
        { status: 400, headers: CACHE_HEADERS }
      );
    }
    const data = await fetchLiturgicalDay(targetDate);
    return NextResponse.json(
      { ok: true, mode: 'day', date: targetDate, data },
      { status: 200, headers: CACHE_HEADERS }
    );
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, error: err?.message || 'Không thể tải dữ liệu lịch phụng vụ.' },
      { status: 500, headers: CACHE_HEADERS }
    );
  }
}
