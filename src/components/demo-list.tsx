"use client";

import Link from "next/link";
import { useState } from "react";
import { removeDemoItem } from "@/app/demo/actions";

type Item = {
  id: string;
  title: string;
  category: string;
  location: string | null;
  visitDate: string | null;
  score: number | null;
};

export default function DemoList({ initial }: { initial: Item[] }) {
  const [items, setItems] = useState<Item[]>(initial);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  async function onDelete(id: string) {
    if (loadingId) return;
    const ok = confirm("정말 삭제할까요?");
    if (!ok) return;
    try {
      setLoadingId(id);
      const res = await removeDemoItem(id);
      if (res?.ok) {
        setItems((prev) => prev.filter((x) => x.id !== id));
      } else {
        alert("삭제에 실패했습니다.");
      }
    } catch (e) {
      alert("삭제에 실패했습니다.");
    } finally {
      setLoadingId(null);
    }
  }

  if (items.length === 0) {
    return <div className="rounded-md border p-6 text-sm opacity-70">작성된 항목이 없습니다. 상단의 "새 리뷰 작성"으로 추가해보세요.</div>;
  }

  return (
    <ul className="divide-y rounded-md border">
      {items.map((p) => (
        <li key={p.id} className="p-4 hover:bg-gray-50">
          <div className="flex items-center justify-between gap-3">
            <Link href={`/demo/${p.id}`} className="block flex-1 min-w-0">
              <div className="truncate">
                <h2 className="font-medium truncate">{p.title}</h2>
                <p className="text-xs opacity-70 mt-1 truncate">
                  {p.category} · {p.location ?? "위치 미상"}
                  {p.visitDate ? ` · ${p.visitDate}` : ""}
                </p>
              </div>
            </Link>
            <div className="flex items-center gap-3 shrink-0">
              {typeof p.score === "number" && (
                <span className="text-sm font-semibold">★ {p.score}</span>
              )}
              <button
                type="button"
                onClick={() => onDelete(p.id)}
                disabled={loadingId === p.id}
                className="text-red-600 text-xs border border-red-200 rounded px-2 py-1 hover:bg-red-50 disabled:opacity-50"
              >
                {loadingId === p.id ? "삭제 중..." : "삭제"}
              </button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
