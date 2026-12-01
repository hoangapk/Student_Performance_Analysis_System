import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import AnalysisCard from './AnalysisCard.jsx';
import LetterDonut from './charts/LetterDonut.jsx';
import CourseScoreChart from './charts/CourseScoreChart.jsx';
import GpaTrendChart from './charts/GpaTrendChart.jsx';

const LETTERS = ['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D', 'F'];

const LETTER_COLOR = {
  'A+': '#1F7A4D',
  A: '#238B58',
  'A-': '#2E9E66',
  'B+': '#1D6FA5',
  B: '#2589BD',
  'B-': '#43A0D0',
  'C+': '#B7791F',
  C: '#D69E2E',
  'C-': '#ECC94B',
  D: '#C05621',
  F: '#D7263D',
};

const DASHBOARD_CACHE_KEY = 'so_diem_dashboard_semesters';
const STORAGE_KEY = 'so_diem_courses';

function toLetter(score) {
  if (score >= 9.5) return 'A+';
  if (score >= 8.5) return 'A';
  if (score >= 8.0) return 'A-';
  if (score >= 7.5) return 'B+';
  if (score >= 7.0) return 'B';
  if (score >= 6.5) return 'B-';
  if (score >= 6.0) return 'C+';
  if (score >= 5.5) return 'C';
  if (score >= 4.5) return 'C-';
  if (score >= 4.0) return 'D';
  return 'F';
}

function toPoint4(score) {
  if (score >= 8.5) return 4.0;
  if (score >= 8.0) return 3.65;
  if (score >= 7.5) return 3.33;
  if (score >= 7.0) return 3.0;
  if (score >= 6.5) return 2.65;
  if (score >= 6.0) return 2.33;
  if (score >= 5.5) return 2.0;
  if (score >= 4.5) return 1.65;
  if (score >= 4.0) return 1.0;
  return 0;
}

function parseNum(val) {
  const n = parseFloat(String(val ?? '').replace(',', '.').trim());
  return Number.isNaN(n) ? null : n;
}

function normalizeChartSummary(rawList) {
  const items = Array.isArray(rawList) ? rawList : [];

  const courses = items
    .map((item, idx) => {
      const score = parseNum(item?.score ?? item?.score10);
      const credits = parseNum(item?.credits);
      if (score === null || score < 0 || score > 10) return null;

      const safeCredits = credits !== null && credits > 0 ? credits : 1;
      const letter = item?.letter || toLetter(score);

      return {
        name: (item?.name || item?.course_name || '').trim() || `Môn ${idx + 1}`,
        score,
        letter,
        point4: toPoint4(score),
        credits: safeCredits,
        semester: item?.semester || item?.term || 'Học kỳ hiện tại',
      };
    })
    .filter(Boolean);

  const letterMap = new Map();
  for (const c of courses) {
    letterMap.set(c.letter, (letterMap.get(c.letter) || 0) + 1);
  }
  const letters = Array.from(letterMap.entries()).map(([letter, count]) => ({
    letter,
    count,
  }));

  const semMap = new Map();
  for (const c of courses) {
    const entry = semMap.get(c.semester) || {
      name: c.semester,
      credits: 0,
      w4: 0,
      w10: 0,
    };
    entry.credits += c.credits;
    entry.w4 += c.point4 * c.credits;
    entry.w10 += c.score * c.credits;
    semMap.set(c.semester, entry);
  }

  let cumCredits = 0;
  let cumW4 = 0;
  const trend = Array.from(semMap.values()).map((s) => {
    const gpa4 = s.credits > 0 ? s.w4 / s.credits : 0;
    const gpa10 = s.credits > 0 ? s.w10 / s.credits : 0;
    cumCredits += s.credits;
    cumW4 += s.w4;
    const cumGpa4 = cumCredits > 0 ? cumW4 / cumCredits : 0;

    return {
      name: s.name,
      gpa4,
      cumGpa4,
      credits: s.credits,
      gpa10,
    };
  });

  return {
    totalCourses: courses.length,
    letters,
    courses,
    trend,
  };
}

function getLocalCourses() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    const hasScore = parsed.some((c) => String(c?.score ?? '').trim() !== '');
    return hasScore ? parsed : null;
  } catch {
    return null;
  }
}

function extractCoursesFromSemesters(res) {
  const semesters = Array.isArray(res) ? res : res?.semesters || res?.data || [];
  if (!Array.isArray(semesters)) return [];

  const list = [];
  for (const sem of semesters) {
    const semName = sem?.name || sem?.semester_name || sem?.title || 'Học kỳ';
    const semCourses = Array.isArray(sem?.courses)
      ? sem.courses
      : Array.isArray(sem?.items)
        ? sem.items
        : [];

    for (const c of semCourses) {
      list.push({
        ...c,
        semester: c?.semester || c?.term || semName,
      });
    }
  }
  return list;
}

function StudyChartsSection({ semesters }) {
  const [chartSummary, setChartSummary] = useState({
    totalCourses: 0,
    letters: [],
    courses: [],
    trend: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setError('');

    if (Array.isArray(semesters) && semesters.length > 0) {
      const extracted = extractCoursesFromSemesters(semesters);
      setChartSummary(normalizeChartSummary(extracted));
      setLoading(false);
      return () => {
        active = false;
      };
    }

    const localCourses = getLocalCourses();
    if (localCourses) {
      setChartSummary(normalizeChartSummary(localCourses));
      setLoading(false);
      return () => {
        active = false;
      };
    }

    api('/semesters')
      .then((res) => {
        if (!active) return;
        const rawList = extractCoursesFromSemesters(res);
        setChartSummary(normalizeChartSummary(rawList));
      })
      .catch(() => {
        if (!active) return;
        setChartSummary(normalizeChartSummary([]));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [semesters]);

  if (loading) {
    return <div className="card text-sm text-ink/70">Đang tải biểu đồ học tập...</div>;
  }

  if (error) {
    return <div className="card border-rose-200 bg-rose-50 text-sm text-rose-700">{error}</div>;
  }

  if (chartSummary.totalCourses === 0) {
    return (
      <div className="card space-y-3 text-sm text-ink/70">
        <p>Chưa có dữ liệu điểm hợp lệ để vẽ biểu đồ.</p>
        <Link to="/" className="btn-primary w-fit">
          Quay lại nhập điểm GPA
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="card">
        <h3 className="text-xl font-extrabold">Biểu đồ học tập</h3>
        <p className="mt-1 text-sm text-ink/70">
          Phân bố điểm chữ, điểm từng học phần và xu hướng GPA qua các học kỳ.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[20rem_minmax(0,1fr)]">
        <section className="card">
          <h4 className="mb-4 text-base font-bold">Phân bố điểm chữ</h4>
          <LetterDonut letters={chartSummary.letters} total={chartSummary.totalCourses} />
        </section>

        <section className="card">
          <h4 className="mb-4 text-base font-bold">Điểm từng môn học</h4>
          <CourseScoreChart courses={chartSummary.courses} />
        </section>
      </div>

      <section className="card">
        <h4 className="mb-4 text-base font-bold">Xu hướng GPA theo học kỳ</h4>
        <GpaTrendChart data={chartSummary.trend} />
      </section>
    </div>
  );
}

function toNumberOrNull(val) {
  if (val === null || val === undefined || val === '') return null;
  const n = Number(String(val).replace(',', '.').trim());
  return Number.isNaN(n) ? null : n;
}

function score10ToLetter(score) {
  if (score === null) return '-';
  if (score >= 9.5) return 'A+';
  if (score >= 8.5) return 'A';
  if (score >= 8.0) return 'A-';
  if (score >= 7.5) return 'B+';
  if (score >= 7.0) return 'B';
  if (score >= 6.5) return 'B-';
  if (score >= 6.0) return 'C+';
  if (score >= 5.5) return 'C';
  if (score >= 4.5) return 'C-';
  if (score >= 4.0) return 'D';
  return 'F';
}

function score10ToPoint4(score) {
  if (score === null) return 0;
  if (score >= 8.5) return 4.0;
  if (score >= 8.0) return 3.65;
  if (score >= 7.5) return 3.33;
  if (score >= 7.0) return 3.0;
  if (score >= 6.5) return 2.65;
  if (score >= 6.0) return 2.33;
  if (score >= 5.5) return 2.0;
  if (score >= 4.5) return 1.65;
  if (score >= 4.0) return 1.0;
  return 0.0;
}

function normalizeCourse(c, idx) {
  const score = toNumberOrNull(c?.score ?? c?.score10);
  const credits = toNumberOrNull(c?.credits) ?? 0;
  const point4 =
    score !== null ? score10ToPoint4(score) : (toNumberOrNull(c?.point ?? c?.gpa4) ?? 0);
  const letter =
    score !== null
      ? score10ToLetter(score)
      : typeof c?.letter === 'string' && c.letter.trim() && c.letter.trim() !== '-'
        ? c.letter.trim()
        : '-';

  return {
    id: c?.id ?? `course-${idx}-${Date.now()}`,
    name: String(c?.name ?? c?.course_name ?? '').trim() || `Môn học ${idx + 1}`,
    credits,
    score,
    letter,
    point4,
  };
}

function recalculateSemester(sem, idx = 0) {
  const courses = Array.isArray(sem?.courses)
    ? sem.courses.map((c, cIdx) => normalizeCourse(c, cIdx))
    : [];
  const semCredits = courses.reduce((sum, c) => (c.credits > 0 ? sum + c.credits : sum), 0);
  const semW4 = courses.reduce(
    (sum, c) => (c.credits > 0 && c.score !== null ? sum + c.point4 * c.credits : sum),
    0,
  );
  const semW10 = courses.reduce(
    (sum, c) => (c.credits > 0 && c.score !== null ? sum + c.score * c.credits : sum),
    0,
  );

  const gpa4 = semCredits > 0 ? semW4 / semCredits : 0;
  const gpa10 = semCredits > 0 ? semW10 / semCredits : 0;
  const totalCredits = semCredits;
  const classification = getClassification(gpa4);

  return {
    ...sem,
    id: sem?.id ?? `sem-${idx}`,
    name: String(sem?.name ?? '').trim() || `Học kỳ ${idx + 1}`,
    courses,
    gpa4,
    gpa10,
    totalCredits,
    classification,
  };
}

function getClassification(gpa4) {
  if (gpa4 >= 3.6) return 'Xuất sắc';
  if (gpa4 >= 3.2) return 'Giỏi';
  if (gpa4 >= 2.5) return 'Khá';
  if (gpa4 >= 2.0) return 'Trung bình';
  return 'Yếu';
}

export function MyTranscriptBoard({ user, authLoading = false }) {
  const navigate = useNavigate();
  const [semesters, setSemesters] = useState([]);
  const [expandedIds, setExpandedIds] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [draftSemester, setDraftSemester] = useState(null);
  const [savingEditId, setSavingEditId] = useState(null);
  const [notice, setNotice] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [loadingList, setLoadingList] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState('');

  const persistSemestersCache = useCallback((nextList) => {
    try {
      localStorage.setItem(DASHBOARD_CACHE_KEY, JSON.stringify(nextList));
    } catch {
      // Bỏ qua nếu trình duyệt chặn localStorage
    }
  }, []);

  const loadSemesters = useCallback(async () => {
    setLoadingList(true);
    setError('');
    setNotice('');
    try {
      const data = await api('/semesters');
      const rawList = Array.isArray(data?.semesters) ? data.semesters : [];
      const list = rawList.map((s, sIdx) => {
        const courses = Array.isArray(s?.courses)
          ? s.courses.map((c, cIdx) => normalizeCourse(c, cIdx))
          : [];
        const semCredits = courses.reduce((sum, c) => (c.credits > 0 ? sum + c.credits : sum), 0);
        const semW4 = courses.reduce(
          (sum, c) => (c.credits > 0 ? sum + c.point4 * c.credits : sum),
          0,
        );
        const semW10 = courses.reduce(
          (sum, c) => (c.credits > 0 && c.score !== null ? sum + c.score * c.credits : sum),
          0,
        );

        const apiGpa4 = toNumberOrNull(s?.gpa4);
        const gpa4 = apiGpa4 !== null ? apiGpa4 : semCredits > 0 ? semW4 / semCredits : 0;

        const apiGpa10 = toNumberOrNull(s?.gpa10);
        const gpa10 = apiGpa10 !== null ? apiGpa10 : semCredits > 0 ? semW10 / semCredits : 0;

        const totalCredits = toNumberOrNull(s?.totalCredits) ?? semCredits;
        const classification =
          typeof s?.classification === 'string' && s.classification.trim()
            ? s.classification.trim()
            : getClassification(gpa4);

        return {
          ...s,
          id: s?.id ?? `sem-${sIdx}`,
          name: String(s?.name ?? '').trim() || `Học kỳ ${sIdx + 1}`,
          courses,
          gpa4,
          gpa10,
          totalCredits,
          classification,
        };
      });

      setSemesters(list);
      setEditingId(null);
      setDraftSemester(null);
      if (list.length > 0) {
        setExpandedIds((prev) => (Object.keys(prev).length > 0 ? prev : { [list[0].id]: true }));
      }
      persistSemestersCache(list);
    } catch (e) {
      setError(e.message || 'Không tải được bảng điểm.');
    } finally {
      setLoadingList(false);
    }
  }, [persistSemestersCache]);

  useEffect(() => {
    if (user) {
      loadSemesters();
    } else if (!authLoading) {
      setSemesters([]);
      setExpandedIds({});
      setEditingId(null);
      setDraftSemester(null);
    }
  }, [user, authLoading, loadSemesters]);

  const toggleSemester = (id) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const expandAll = (open) => {
    const next = {};
    for (const s of semesters) {
      next[s.id] = open;
    }
    setExpandedIds(next);
  };

  const startEditSemester = (sem) => {
    setError('');
    setNotice('');
    setExpandedIds((prev) => ({ ...prev, [sem.id]: true }));
    setEditingId(sem.id);
    setDraftSemester({
      ...sem,
      name: sem.name,
      courses: (sem.courses || []).map((c, idx) => ({
        ...c,
        id: c.id ?? `course-${idx}`,
        name: c.name ?? '',
        creditsInput: String(c.credits ?? ''),
        scoreInput: c.score === null || c.score === undefined ? '' : String(c.score),
      })),
    });
  };

  const cancelEditSemester = () => {
    setEditingId(null);
    setDraftSemester(null);
    setError('');
  };

  const handleDraftNameChange = (value) => {
    setDraftSemester((prev) => (prev ? { ...prev, name: value } : prev));
  };

  const handleDraftCourseChange = (courseId, field, value) => {
    setDraftSemester((prev) => {
      if (!prev) return prev;
      const nextCourses = prev.courses.map((c) => {
        if (c.id !== courseId) return c;
        if (field === 'name') {
          return { ...c, name: value };
        }
        if (field === 'credits') {
          const parsedCredits = toNumberOrNull(value);
          return {
            ...c,
            creditsInput: value,
            credits: parsedCredits !== null && parsedCredits >= 0 ? parsedCredits : 0,
          };
        }
        if (field === 'score') {
          const parsedScore = toNumberOrNull(value);
          const validScore =
            parsedScore !== null && parsedScore >= 0 && parsedScore <= 10 ? parsedScore : null;
          return {
            ...c,
            scoreInput: value,
            score: validScore,
            letter: score10ToLetter(validScore),
            point4: score10ToPoint4(validScore),
          };
        }
        return c;
      });
      return recalculateSemester({ ...prev, courses: nextCourses });
    });
  };

  const handleAddDraftCourse = () => {
    setDraftSemester((prev) => {
      if (!prev) return prev;
      const newCourse = {
        id: `new-course-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: '',
        credits: 3,
        creditsInput: '3',
        score: 8.0,
        scoreInput: '8.0',
        letter: score10ToLetter(8.0),
        point4: score10ToPoint4(8.0),
      };
      return recalculateSemester({ ...prev, courses: [...prev.courses, newCourse] });
    });
  };

  const handleRemoveDraftCourse = (courseId) => {
    setDraftSemester((prev) => {
      if (!prev) return prev;
      const nextCourses = prev.courses.filter((c) => c.id !== courseId);
      return recalculateSemester({ ...prev, courses: nextCourses });
    });
  };

  const handleSaveSemesterEdit = async (semId) => {
    if (!draftSemester) return;
    const trimmedName = String(draftSemester.name || '').trim();
    if (!trimmedName) {
      setError('Tên học kỳ không được để trống.');
      return;
    }

    for (let i = 0; i < draftSemester.courses.length; i += 1) {
      const c = draftSemester.courses[i];
      const cr = toNumberOrNull(c.creditsInput ?? c.credits);
      const sc = toNumberOrNull(c.scoreInput ?? c.score);
      if (!String(c.name || '').trim()) {
        setError(`Vui lòng nhập tên cho môn học thứ ${i + 1}.`);
        return;
      }
      if (cr === null || cr <= 0) {
        setError(`Số tín chỉ của môn "${c.name}" phải lớn hơn 0.`);
        return;
      }
      if (sc !== null && (sc < 0 || sc > 10)) {
        setError(`Điểm thang 10 của môn "${c.name}" phải nằm trong khoảng 0 đến 10.`);
        return;
      }
    }

    const cleanCourses = draftSemester.courses.map((c, idx) => {
      const cr = toNumberOrNull(c.creditsInput ?? c.credits) ?? 0;
      const sc = toNumberOrNull(c.scoreInput ?? c.score);
      return {
        ...(typeof c.id === 'number' ||
        (typeof c.id === 'string' &&
          !c.id.startsWith('new-course-') &&
          !c.id.startsWith('course-'))
          ? { id: c.id }
          : {}),
        name: String(c.name).trim(),
        credits: cr,
        score: sc,
        letter: score10ToLetter(sc),
        point4: score10ToPoint4(sc),
        order: idx,
      };
    });

    const updatedSem = recalculateSemester({
      ...draftSemester,
      name: trimmedName,
      courses: cleanCourses,
    });

    const payload = {
      name: updatedSem.name,
      courses: updatedSem.courses,
      gpa4: Number(updatedSem.gpa4.toFixed(2)),
      gpa10: Number(updatedSem.gpa10.toFixed(2)),
      totalCredits: updatedSem.totalCredits,
      classification: updatedSem.classification,
    };

    setSavingEditId(semId);
    setError('');
    setNotice('');

    let savedOnServer = false;
    let routeMissing = false;

    for (const method of ['PUT', 'PATCH']) {
      try {
        await api(`/semesters/${semId}`, {
          method,
          body: payload,
        });
        savedOnServer = true;
        break;
      } catch (e) {
        const status = e?.status ?? e?.response?.status;
        const msg = String(e?.message || '');
        if (
          status === 404 ||
          status === 405 ||
          msg.includes('404') ||
          msg.includes('405') ||
          msg.toLowerCase().includes('not found') ||
          msg.toLowerCase().includes('cannot put') ||
          msg.toLowerCase().includes('cannot patch')
        ) {
          routeMissing = true;
          continue;
        }
        setError(msg || 'Không thể lưu thay đổi học kỳ.');
        setSavingEditId(null);
        return;
      }
    }

    const nextSemesters = semesters.map((s) => (s.id === semId ? updatedSem : s));
    setSemesters(nextSemesters);
    persistSemestersCache(nextSemesters);
    setAnalysis(null);
    setEditingId(null);
    setDraftSemester(null);
    setSavingEditId(null);

    if (savedOnServer) {
      setNotice(`Đã cập nhật học kỳ "${updatedSem.name}".`);
    } else if (routeMissing) {
      setNotice(
        `Đã cập nhật "${updatedSem.name}" trên giao diện & bộ nhớ trình duyệt (backend chưa có route PUT/PATCH).`,
      );
    }
  };

  const handleAnalyzeAll = async () => {
    setAnalyzing(true);
    setError('');
    try {
      setAnalysis(await api('/analysis', { method: 'POST' }));
    } catch (e) {
      setError(e.message || 'Không thể phân tích bảng điểm.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleDeleteSemester = async (id, name) => {
    if (!window.confirm(`Xóa học kỳ "${name}"? Không thể hoàn tác.`)) return;
    setError('');
    setDeletingId(id);
    try {
      await api(`/semesters/${id}`, { method: 'DELETE' });
      if (editingId === id) {
        setEditingId(null);
        setDraftSemester(null);
      }
      setAnalysis(null);
      await loadSemesters();
    } catch (e) {
      setError(e.message || 'Không thể xóa học kỳ.');
    } finally {
      setDeletingId(null);
    }
  };

  const cumulativeStats = useMemo(() => {
    let totalCredits = 0;
    let totalCourses = 0;
    let weighted4 = 0;
    let weighted10 = 0;

    for (const s of semesters) {
      const courses = Array.isArray(s?.courses) ? s.courses : [];
      totalCourses += courses.length;

      let semCredits = 0;
      let semW4 = 0;
      let semW10 = 0;

      for (const c of courses) {
        if (c.credits > 0 && c.score !== null) {
          semCredits += c.credits;
          semW4 += c.point4 * c.credits;
          semW10 += c.score * c.credits;
        }
      }

      if (semCredits > 0) {
        totalCredits += semCredits;
        weighted4 += semW4;
        weighted10 += semW10;
      } else if ((s?.totalCredits ?? 0) > 0) {
        const cr = Number(s.totalCredits);
        totalCredits += cr;
        weighted4 += (Number(s.gpa4) || 0) * cr;
        weighted10 += (Number(s.gpa10) || 0) * cr;
      }
    }

    const gpa4 = totalCredits > 0 ? weighted4 / totalCredits : 0;
    const gpa10 = totalCredits > 0 ? weighted10 / totalCredits : 0;

    return {
      gpa4,
      gpa10,
      totalCredits,
      totalCourses,
      semesterCount: semesters.length,
      classification: totalCredits > 0 ? getClassification(gpa4) : '-',
    };
  }, [semesters]);

  const filteredSemesters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return semesters;
    return semesters.filter((s) => {
      const matchSem = String(s?.name || '').toLowerCase().includes(q);
      const matchCourse = (s?.courses || []).some((c) =>
        String(c?.name || '').toLowerCase().includes(q),
      );
      return matchSem || matchCourse;
    });
  }, [semesters, searchQuery]);

  if (authLoading || loadingList) {
    return <p className="text-sm text-slate-600">Đang tải bảng điểm…</p>;
  }

  if (!user) {
    return (
      <div className="card space-y-3">
        <p className="text-sm text-slate-700">Bạn cần đăng nhập để xem bảng điểm đã lưu.</p>
        <button type="button" className="btn-primary" onClick={() => navigate('/dang-nhap')}>
          Đăng nhập ngay
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Sổ điểm của {user.name}
          </h2>
          <p className="text-sm text-slate-600 sm:text-base">
            Các học kỳ bạn đã lưu, chi tiết từng môn học và biểu đồ học tập.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="btn-ghost"
            onClick={loadSemesters}
            disabled={loadingList || analyzing}
          >
            Làm mới
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={handleAnalyzeAll}
            disabled={analyzing || semesters.length === 0}
          >
            {analyzing ? 'AI đang phân tích…' : 'Phân tích toàn bộ bằng AI'}
          </button>
        </div>
      </div>

      {semesters.length > 0 && (
        <section aria-label="Tổng hợp tích lũy" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="card !p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              GPA tích lũy (/4)
            </p>
            <p className="mt-1 text-2xl font-black text-slate-900">
              <span className="highlight">{cumulativeStats.gpa4.toFixed(2)}</span>
            </p>
            <p className="mt-0.5 text-xs font-semibold text-emerald-700">
              {cumulativeStats.classification}
            </p>
          </div>
          <div className="card !p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              TB tích lũy (/10)
            </p>
            <p className="mt-1 text-2xl font-extrabold text-slate-900">
              {cumulativeStats.gpa10.toFixed(2)}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              {cumulativeStats.semesterCount} học kỳ
            </p>
          </div>
          <div className="card !p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Tổng tín chỉ
            </p>
            <p className="mt-1 text-2xl font-extrabold text-slate-900">
              {cumulativeStats.totalCredits}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">Đã tích lũy</p>
          </div>
          <div className="card !p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Tổng số môn
            </p>
            <p className="mt-1 text-2xl font-extrabold text-slate-900">
              {cumulativeStats.totalCourses}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">Học phần đã lưu</p>
          </div>
        </section>
      )}

      {error && (
        <p role="alert" className="text-sm font-medium text-rose-600">
          {error}
        </p>
      )}

      {notice && (
        <p role="status" className="text-sm font-medium text-emerald-700">
          {notice}
        </p>
      )}

      {semesters.length === 0 ? (
        <div className="card">
          <p className="text-sm text-slate-700">
            Bạn chưa lưu học kỳ nào. Nhập điểm ở trang{' '}
            <Link className="font-semibold text-teal-700 underline" to="/">
              Tính GPA
            </Link>{' '}
            rồi bấm &ldquo;Lưu học kỳ&rdquo;.
          </p>
        </div>
      ) : (
        <>
          {/* Thay thế GPA theo học kỳ (thang 4) bằng phần StudyCharts */}
          <StudyChartsSection semesters={semesters} />

          <section className="card space-y-4" aria-label="Danh sách học kỳ và chi tiết môn học">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  Chi tiết các học kỳ &amp; môn học
                </h3>
                <p className="text-xs text-slate-500">
                  Bấm vào từng học kỳ để xem bảng điểm hoặc bấm &ldquo;Sửa&rdquo; để chỉnh sửa trực tiếp ngay tại đây.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="search"
                  className="field !w-48 !py-1.5 text-sm sm:!w-60"
                  placeholder="Tìm học kỳ hoặc môn học…"
                  aria-label="Tìm học kỳ hoặc môn học"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button
                  type="button"
                  className="btn-ghost !px-2.5 !py-1.5 text-xs"
                  onClick={() => expandAll(true)}
                >
                  Mở tất cả
                </button>
                <button
                  type="button"
                  className="btn-ghost !px-2.5 !py-1.5 text-xs"
                  onClick={() => expandAll(false)}
                >
                  Thu gọn
                </button>
              </div>
            </div>

            {filteredSemesters.length === 0 ? (
              <p className="py-4 text-center text-sm text-slate-600">
                Không tìm thấy học kỳ hoặc môn học khớp với &ldquo;{searchQuery}&rdquo;.
              </p>
            ) : (
              <ul className="space-y-3">
                {filteredSemesters.map((s) => {
                  const isEditing = editingId === s.id && draftSemester?.id === s.id;
                  const activeSem = isEditing ? draftSemester : s;
                  const courses = Array.isArray(activeSem?.courses) ? activeSem.courses : [];
                  const isOpen = Boolean(expandedIds[s.id]) || isEditing;

                  return (
                    <li
                      key={s.id}
                      className={`overflow-hidden rounded-xl border transition-all duration-300 ease-out ${
                        isEditing
                          ? 'border-teal-400 bg-teal-50/30 shadow-sm'
                          : 'border-slate-200 bg-slate-50/60 hover:border-slate-300 hover:shadow-xs'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                        <button
                          type="button"
                          onClick={() => toggleSemester(s.id)}
                          aria-expanded={isOpen}
                          className="group flex flex-1 items-center justify-between gap-3 text-left"
                        >
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-bold text-slate-900">{activeSem.name}</span>
                              <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-slate-700 ring-1 ring-slate-200">
                                {courses.length} môn · {activeSem.totalCredits} TC
                              </span>
                              {activeSem.classification && (
                                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
                                  {activeSem.classification}
                                </span>
                              )}
                              {isEditing && (
                                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                                  Đang chỉnh sửa
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 text-xs text-slate-500">
                              TB thang 10: {Number(activeSem.gpa10 ?? 0).toFixed(2)} ·{' '}
                              {isOpen ? 'Nhấn để ẩn danh sách môn' : 'Nhấn để xem chi tiết môn học'}
                            </p>
                          </div>

                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                            aria-hidden="true"
                            className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-300 ease-out group-hover:text-slate-600 ${
                              isOpen ? 'rotate-180' : 'rotate-0'
                            }`}
                          >
                            <path
                              fillRule="evenodd"
                              d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.168l3.71-3.938a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </button>

                        <div className="flex items-center gap-2 sm:gap-3">
                          <p className="text-lg font-extrabold text-slate-900">
                            {Number(activeSem.gpa4 ?? 0).toFixed(2)}
                            <span className="text-sm font-medium text-slate-500"> / 4</span>
                          </p>
                          {!isEditing ? (
                            <button
                              type="button"
                              className="btn-ghost !px-2.5 !py-1 text-xs"
                              disabled={Boolean(editingId) || deletingId === s.id}
                              onClick={() => startEditSemester(s)}
                            >
                              Sửa
                            </button>
                          ) : (
                            <>
                              <button
                                type="button"
                                className="btn-primary !px-2.5 !py-1 text-xs"
                                disabled={savingEditId === s.id}
                                onClick={() => handleSaveSemesterEdit(s.id)}
                              >
                                {savingEditId === s.id ? 'Đang lưu…' : 'Lưu'}
                              </button>
                              <button
                                type="button"
                                className="btn-ghost !px-2.5 !py-1 text-xs"
                                disabled={savingEditId === s.id}
                                onClick={cancelEditSemester}
                              >
                                Hủy
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            className="btn-ghost !px-2.5 !py-1 text-xs"
                            disabled={deletingId === s.id || savingEditId === s.id}
                            onClick={() => handleDeleteSemester(s.id, s.name)}
                          >
                            {deletingId === s.id ? 'Đang xóa…' : 'Xóa'}
                          </button>
                        </div>
                      </div>

                      <div
                        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                          isOpen
                            ? 'grid-rows-[1fr] opacity-100'
                            : 'pointer-events-none grid-rows-[0fr] opacity-0'
                        }`}
                      >
                        <div className="min-h-0 overflow-hidden">
                          <div className="border-t border-slate-200 bg-white px-4 py-3 space-y-3">
                            {isEditing && (
                              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-slate-50 p-3 ring-1 ring-slate-200">
                                <label className="flex flex-1 min-w-[14rem] flex-col gap-1 text-xs font-semibold text-slate-700">
                                  Tên học kỳ
                                  <input
                                    type="text"
                                    className="field !py-1.5 text-sm font-medium text-slate-900"
                                    value={activeSem.name}
                                    onChange={(e) => handleDraftNameChange(e.target.value)}
                                    placeholder="Ví dụ: HK1 2025-2026"
                                  />
                                </label>
                                <button
                                  type="button"
                                  className="btn-ghost !px-3 !py-1.5 text-xs font-semibold"
                                  onClick={handleAddDraftCourse}
                                >
                                  + Thêm môn học
                                </button>
                              </div>
                            )}

                            {courses.length === 0 ? (
                              <p className="text-xs text-slate-500">
                                Học kỳ này chưa có môn học chi tiết.
                              </p>
                            ) : (
                              <div className="overflow-x-auto">
                                <table className="w-full border-collapse text-left text-sm">
                                  <thead>
                                    <tr className="border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-500">
                                      <th className="py-2 pr-3">#</th>
                                      <th className="py-2 pr-3">Môn học</th>
                                      <th className="px-2 py-2 text-center">Tín chỉ</th>
                                      <th className="px-2 py-2 text-center">Điểm /10</th>
                                      <th className="px-2 py-2 text-center">Điểm chữ</th>
                                      <th className="py-2 pl-2 text-right">Hệ 4</th>
                                      {isEditing && <th className="py-2 pl-2 text-right">Thao tác</th>}
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-100">
                                    {courses.map((c, idx) => {
                                      const letter = c.letter || '-';
                                      const badgeColor = LETTER_COLOR[letter] || '#475569';

                                      return (
                                        <tr
                                          key={c.id}
                                          className="transition-colors duration-150 hover:bg-slate-50/80"
                                        >
                                          <td className="py-2 pr-3 font-mono text-xs text-slate-400">
                                            {idx + 1}
                                          </td>
                                          <td className="py-2 pr-3 font-medium text-slate-900">
                                            {isEditing ? (
                                              <input
                                                type="text"
                                                aria-label={`Tên môn thứ ${idx + 1}`}
                                                className="field !w-full !min-w-[11rem] !py-1 text-sm"
                                                value={c.name}
                                                placeholder="Tên môn học"
                                                onChange={(e) =>
                                                  handleDraftCourseChange(c.id, 'name', e.target.value)
                                                }
                                              />
                                            ) : (
                                              c.name
                                            )}
                                          </td>
                                          <td className="px-2 py-2 text-center font-mono text-xs font-semibold text-slate-700">
                                            {isEditing ? (
                                              <input
                                                type="number"
                                                step="0.5"
                                                min="0"
                                                max="20"
                                                aria-label={`Tín chỉ môn thứ ${idx + 1}`}
                                                className="field !mx-auto !w-20 !py-1 text-center font-mono text-xs"
                                                value={c.creditsInput ?? c.credits}
                                                onChange={(e) =>
                                                  handleDraftCourseChange(
                                                    c.id,
                                                    'credits',
                                                    e.target.value,
                                                  )
                                                }
                                              />
                                            ) : (
                                              c.credits
                                            )}
                                          </td>
                                          <td className="px-2 py-2 text-center font-mono text-sm font-bold text-slate-900">
                                            {isEditing ? (
                                              <input
                                                type="number"
                                                step="0.1"
                                                min="0"
                                                max="10"
                                                aria-label={`Điểm thang 10 môn thứ ${idx + 1}`}
                                                className="field !mx-auto !w-20 !py-1 text-center font-mono text-xs font-bold"
                                                value={
                                                  c.scoreInput ?? (c.score === null ? '' : c.score)
                                                }
                                                onChange={(e) =>
                                                  handleDraftCourseChange(c.id, 'score', e.target.value)
                                                }
                                              />
                                            ) : c.score === null ? (
                                              '-'
                                            ) : (
                                              c.score.toFixed(1)
                                            )}
                                          </td>
                                          <td className="px-2 py-2 text-center">
                                            <span
                                              className="inline-block rounded px-2 py-0.5 text-xs font-extrabold text-white"
                                              style={{ backgroundColor: badgeColor }}
                                            >
                                              {letter}
                                            </span>
                                          </td>
                                          <td className="py-2 pl-2 text-right font-mono text-sm font-bold text-slate-900">
                                            {Number(c.point4 ?? 0).toFixed(2)}
                                          </td>
                                          {isEditing && (
                                            <td className="py-2 pl-2 text-right">
                                              <button
                                                type="button"
                                                className="btn-ghost !px-2 !py-1 text-xs text-rose-600 hover:bg-rose-50"
                                                onClick={() => handleRemoveDraftCourse(c.id)}
                                                title="Xóa môn học này"
                                              >
                                                Xóa
                                              </button>
                                            </td>
                                          )}
                                        </tr>
                                      );
                                    })}
                                  </tbody>
                                </table>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </>
      )}

      {analysis && <AnalysisCard result={analysis} />}
    </div>
  );
}

export default function ResultSheet({
  summary,
  busy,
  user,
  authLoading = false,
  onAnalyze,
  onSave,
  error,
  notice,
  semesterName,
  courses,
  defaultShowTranscript = false,
}) {
  const navigate = useNavigate();
  const [showTranscript, setShowTranscript] = useState(defaultShowTranscript);
  const [saving, setSaving] = useState(false);
  const [localError, setLocalError] = useState('');
  const [localNotice, setLocalNotice] = useState('');

  useEffect(() => {
    if (defaultShowTranscript) {
      setShowTranscript(true);
    }
  }, [defaultShowTranscript]);

  const safeSummary = summary || {};
  const distribution = safeSummary.distribution || {};
  const has = typeof safeSummary.gpa4 === 'number' && !Number.isNaN(safeSummary.gpa4);
  const maxCount = Math.max(1, ...Object.values(distribution));
  const letters = LETTERS.filter((l) => distribution[l]);

  const handleSave = async () => {
    setLocalError('');
    setLocalNotice('');

    if (!user) {
      return navigate('/dang-nhap');
    }

    if (typeof onSave === 'function') {
      await onSave();
      return;
    }

    if (!semesterName?.trim()) {
      setLocalError('Hãy đặt tên học kỳ trước khi lưu, ví dụ "HK1 2025-2026".');
      return;
    }

    setSaving(true);
    try {
      await api('/semesters', {
        method: 'POST',
        body: {
          name: semesterName.trim(),
          courses,
        },
      });
      setLocalNotice('Đã lưu học kỳ vào Sổ điểm của bạn.');
    } catch (e) {
      setLocalError(e.message || 'Không thể lưu học kỳ.');
    } finally {
      setSaving(false);
    }
  };

  const displayError = error || localError;
  const displayNotice = notice || localNotice;
  const isBusy = Boolean(busy) || saving;

  return (
    <div className="space-y-6">
      {!defaultShowTranscript && (
        <aside className="card" aria-live="polite" aria-label="Phiếu điểm tạm tính">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Phiếu điểm tạm tính
            </p>
            <button
              type="button"
              className="btn-ghost !px-2.5 !py-1 text-xs"
              onClick={() => setShowTranscript((prev) => !prev)}
            >
              {showTranscript ? 'Ẩn bảng điểm của tôi' : 'Bảng điểm của tôi'}
            </button>
          </div>

          {has ? (
            <div className="mt-3 space-y-5">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                <div className="relative inline-block px-3 py-1">
                  <span className="text-5xl font-black leading-none text-slate-900">
                    <span className="highlight">{Number(safeSummary.gpa4).toFixed(2)}</span>
                  </span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-500">GPA thang 4</p>
                  <span className="mt-1 inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-800">
                    {safeSummary.classification || 'Đang cập nhật'}
                  </span>
                </div>
              </div>

              <dl className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-md bg-slate-50 px-2 py-2 ring-1 ring-inset ring-slate-200/70">
                  <dt className="text-[11px] font-semibold text-slate-500">TB thang 10</dt>
                  <dd className="mt-0.5 font-mono text-sm font-extrabold text-slate-900">
                    {Number(safeSummary.gpa10 ?? 0).toFixed(2)}
                  </dd>
                </div>
                <div className="rounded-md bg-slate-50 px-2 py-2 ring-1 ring-inset ring-slate-200/70">
                  <dt className="text-[11px] font-semibold text-slate-500">Tín chỉ</dt>
                  <dd className="mt-0.5 font-mono text-sm font-extrabold text-slate-900">
                    {Number(safeSummary.totalCredits ?? 0)}
                  </dd>
                </div>
                <div className="rounded-md bg-slate-50 px-2 py-2 ring-1 ring-inset ring-slate-200/70">
                  <dt className="text-[11px] font-semibold text-slate-500">Số môn</dt>
                  <dd className="mt-0.5 font-mono text-sm font-extrabold text-slate-900">
                    {Number(safeSummary.totalCourses ?? 0)}
                  </dd>
                </div>
              </dl>

              {letters.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Phân bố điểm chữ
                  </p>
                  <ul className="space-y-1.5">
                    {letters.map((l) => {
                      const count = distribution[l] || 0;
                      const widthPct = Math.max(8, Math.round((count / maxCount) * 100));
                      const color = LETTER_COLOR[l] || '#475569';
                      return (
                        <li key={l} className="flex items-center gap-2 text-xs">
                          <span className="w-7 font-mono font-bold text-slate-700">{l}</span>
                          <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full transition-all duration-300"
                              style={{ width: `${widthPct}%`, backgroundColor: color }}
                            />
                          </div>
                          <span className="w-6 text-right font-mono font-semibold text-slate-600">
                            {count}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  className="btn-primary flex-1"
                  disabled={isBusy}
                  onClick={handleSave}
                >
                  {saving ? 'Đang lưu…' : 'Lưu học kỳ'}
                </button>
                {typeof onAnalyze === 'function' && (
                  <button
                    type="button"
                    className="btn-ghost"
                    disabled={isBusy}
                    onClick={onAnalyze}
                  >
                    Phân tích AI
                  </button>
                )}
              </div>
            </div>
          ) : (
            <p className="mt-3 text-sm text-slate-600">
              Nhập tên môn, tín chỉ và điểm thang 10 để xem GPA tạm tính.
            </p>
          )}

          {displayError && (
            <p role="alert" className="mt-3 text-xs font-medium text-rose-600">
              {displayError}
            </p>
          )}
          {displayNotice && (
            <p role="status" className="mt-3 text-xs font-medium text-emerald-700">
              {displayNotice}
            </p>
          )}
        </aside>
      )}

      {showTranscript && <MyTranscriptBoard user={user} authLoading={authLoading} />}
    </div>
  );
}