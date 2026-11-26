import './globals.css';

export const metadata = {
  title: '아무거나 — 오늘 뭐 먹지?',
  description: '메뉴 고르기 귀찮을 때 대신 골라 주는 메뉴 추천기',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
