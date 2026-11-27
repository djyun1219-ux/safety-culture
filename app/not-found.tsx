import Link from "next/link";

export default function NotFound() {
  return (
    <div className="soon-box">
      없는 페이지입니다. <Link href="/">대시보드로 가기</Link>
    </div>
  );
}
