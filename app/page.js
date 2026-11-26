'use client';

import { useEffect, useRef, useState } from 'react';

const TYPES = ['한식', '중식', '일식', '양식', '분식'];
const DEFAULT_MENUS = [
  { name: '김치찌개', type: '한식' }, { name: '된장찌개', type: '한식' }, { name: '제육볶음', type: '한식' },
  { name: '비빔밥', type: '한식' }, { name: '국밥', type: '한식' },
  { name: '짜장면', type: '중식' }, { name: '짬뽕', type: '중식' }, { name: '마라탕', type: '중식' },
  { name: '초밥', type: '일식' }, { name: '돈가스', type: '일식' }, { name: '라멘', type: '일식' },
  { name: '파스타', type: '양식' }, { name: '햄버거', type: '양식' }, { name: '피자', type: '양식' },
  { name: '떡볶이', type: '분식' }, { name: '김밥', type: '분식' }, { name: '라면', type: '분식' },
];
const STORAGE_KEY = 'amugana.menus';

const freshDefaults = () => DEFAULT_MENUS.map((m) => ({ ...m }));
const randomOf = (list) => list[Math.floor(Math.random() * list.length)];

export default function Home() {
  const [menus, setMenus] = useState(freshDefaults);
  const [loaded, setLoaded] = useState(false);
  const [filter, setFilter] = useState('전체');
  const [shown, setShown] = useState('?');
  const [rolling, setRolling] = useState(false);
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState(TYPES[0]);
  const lastPick = useRef(null);
  const timer = useRef(null);

  // 저장된 목록 불러오기 (브라우저에서만)
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (Array.isArray(saved) && saved.length) setMenus(saved);
    } catch {
      /* 저장값이 깨졌으면 기본 목록 사용 */
    }
    setLoaded(true);
    return () => clearInterval(timer.current);
  }, []);

  // 목록이 바뀌면 저장
  useEffect(() => {
    if (loaded) localStorage.setItem(STORAGE_KEY, JSON.stringify(menus));
  }, [menus, loaded]);

  const candidates = filter === '전체' ? menus : menus.filter((m) => m.type === filter);

  function pick() {
    if (!candidates.length || rolling) return;
    const list = candidates;
    setRolling(true);
    let ticks = 0;
    timer.current = setInterval(() => {
      setShown(randomOf(list).name);
      if (++ticks >= 12) {
        clearInterval(timer.current);
        const pool = list.length > 1 ? list.filter((m) => m.name !== lastPick.current) : list;
        const choice = randomOf(pool);
        lastPick.current = choice.name;
        setShown(choice.name);
        setRolling(false);
      }
    }, 70);
  }

  function addMenu(e) {
    e.preventDefault();
    const name = newName.trim();
    if (!name) return;
    if (menus.some((m) => m.name === name)) {
      alert('이미 있는 메뉴예요.');
      return;
    }
    setMenus([...menus, { name, type: newType }]);
    setNewName('');
  }

  function removeMenu(name) {
    setMenus(menus.filter((m) => m.name !== name));
  }

  function resetMenus() {
    if (!confirm('추가·삭제한 내용을 지우고 기본 목록으로 되돌릴까요?')) return;
    setMenus(freshDefaults());
  }

  return (
    <main>
      <h1>아무거나</h1>
      <p className="sub">메뉴 고르기 귀찮을 때, 대신 골라 드립니다.</p>

      <section className="result" aria-live="polite">
        <div className="label">오늘의 메뉴</div>
        <div className={rolling ? 'menu rolling' : 'menu'}>{shown}</div>
      </section>

      <div className="filters" role="group" aria-label="종류 선택">
        {['전체', ...TYPES].map((t) => (
          <button key={t} type="button" aria-pressed={t === filter} onClick={() => setFilter(t)}>
            {t}
          </button>
        ))}
      </div>
      <button className="pick" type="button" onClick={pick} disabled={!candidates.length || rolling}>
        {candidates.length ? '아무거나 골라줘' : `${filter} 메뉴가 없어요`}
      </button>

      <h2>메뉴 목록</h2>
      <form onSubmit={addMenu}>
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="메뉴 이름 (예: 마라탕)"
          maxLength={20}
          required
        />
        <select value={newType} onChange={(e) => setNewType(e.target.value)} aria-label="종류">
          {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <button type="submit">추가</button>
      </form>
      <ul>
        {menus.map((m) => (
          <li key={m.name}>
            <span>{m.name}</span>
            <small>{m.type}</small>
            <button type="button" aria-label={`${m.name} 삭제`} onClick={() => removeMenu(m.name)}>×</button>
          </li>
        ))}
      </ul>
      <div className="footer">
        <span>메뉴 {menus.length}개</span>
        <button type="button" onClick={resetMenus}>기본 목록으로 되돌리기</button>
      </div>
    </main>
  );
}
