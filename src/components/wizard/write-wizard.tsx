"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { generateFoodReviewHTML } from "@/lib/generate-html";
import { createDemoItem } from "@/app/demo/actions";

type Purpose = "맛집리뷰" | "부동산" | "생활꿀팁" | "생활용품 구매 리뷰";

type MenuItem = { id: string; name: string; price: number | "" };

type Step1 = {
  purpose: Purpose | "";
};

type Step2Food = {
  visitDate: string;
  location: string;
  cuisine: "한식" | "일식" | "중식" | "기타" | "";
  menu: MenuItem[];
  summary: string;
};

type Step3 = {
  body: string;
  photos: { file: File; preview: string }[];
};

type Step4 = {
  taste: number | "";
  service: number | "";
  ambience: number | "";
  revisit: boolean;
  oneLiner: string;
};

type WizardState = {
  step1: Step1;
  step2Food: Step2Food;
  step3: Step3;
  step4: Step4;
};

const emptyState: WizardState = {
  step1: { purpose: "" },
  step2Food: {
    visitDate: "",
    location: "",
    cuisine: "",
    menu: [{ id: crypto.randomUUID(), name: "", price: "" }],
    summary: "",
  },
  step3: { body: "", photos: [] },
  step4: { taste: "", service: "", ambience: "", revisit: false, oneLiner: "" },
};

export default function WriteWizard() {
  const [step, setStep] = useState(1);
  const [state, setState] = useState<WizardState>(emptyState);
  const [html, setHtml] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  const canNext = useMemo(() => {
    if (step === 1) return state.step1.purpose !== "";
    if (step === 2) {
      const s = state.step2Food;
      return (
        state.step1.purpose === "맛집리뷰" &&
        !!s.visitDate &&
        !!s.location &&
        !!s.cuisine &&
        s.menu.length > 0 &&
        s.menu.every((m) => m.name.trim().length > 0 && m.price !== "")
      );
    }
    if (step === 3) return state.step3.body.trim().length > 0;
    if (step === 4) {
      const s = state.step4;
      return s.taste !== "" && s.service !== "" && s.ambience !== "" && s.oneLiner.trim().length > 0;
    }
    return true;
  }, [step, state]);

  function next() {
    if (step < 5 && canNext) setStep((s) => s + 1);
  }
  function prev() {
    if (step > 1) setStep((s) => s - 1);
  }

  function reset() {
    setState(emptyState);
    setHtml("");
    setStep(1);
  }

  function onAddMenu() {
    setState((st) => ({
      ...st,
      step2Food: {
        ...st.step2Food,
        menu: [...st.step2Food.menu, { id: crypto.randomUUID(), name: "", price: "" }],
      },
    }));
  }
  function onRemoveMenu(id: string) {
    setState((st) => ({
      ...st,
      step2Food: { ...st.step2Food, menu: st.step2Food.menu.filter((m) => m.id !== id) },
    }));
  }

  function onFilesSelected(files: FileList | null) {
    if (!files) return;
    const arr = Array.from(files).slice(0, 10);
    const items = arr.map((file) => ({ file, preview: URL.createObjectURL(file) }));
    setState((st) => ({ ...st, step3: { ...st.step3, photos: [...st.step3.photos, ...items] } }));
  }
  function removePhoto(preview: string) {
    setState((st) => ({ ...st, step3: { ...st.step3, photos: st.step3.photos.filter((p) => p.preview !== preview) } }));
  }

  async function onFinish() {
    if (state.step1.purpose !== "맛집리뷰") return;

    // 업로드: 선택된 사진 파일들을 Supabase Storage로 업로드
    let uploadedUrls: string[] = [];
    const files = state.step3.photos.map((p) => p.file).filter(Boolean);
    if (files.length) {
      try {
        const fd = new FormData();
        for (const f of files) fd.append("files", f);
        const res = await fetch("/api/upload", { method: "POST", body: fd });
        if (!res.ok) throw new Error("upload failed");
        const data = (await res.json()) as { urls?: string[] };
        uploadedUrls = Array.isArray(data.urls) ? data.urls : [];
      } catch (e) {
        alert("이미지 업로드에 실패했습니다. 나중에 다시 시도하세요.");
        return;
      }
    }

    // 1) HTML 생성 (저장/표시 모두 업로드된 공개 URL 사용)
    const title = state.step4.oneLiner || `${state.step2Food.location} ${state.step2Food.cuisine || "맛집"} 리뷰`;
    const avg = [state.step4.taste, state.step4.service, state.step4.ambience]
      .filter((x) => x !== "")
      .map(Number);
    const score = avg.length ? Math.round((avg.reduce((a, b) => a + b, 0) / avg.length) * 10) / 10 : undefined;

    const common = {
      purpose: state.step1.purpose,
      visitDate: state.step2Food.visitDate,
      location: state.step2Food.location,
      cuisine: state.step2Food.cuisine,
      menu: state.step2Food.menu.map((m) => ({ name: m.name, price: Number(m.price) })),
      summary: state.step2Food.summary,
      body: state.step3.body,
      scores: {
        taste: Number(state.step4.taste || 0),
        service: Number(state.step4.service || 0),
        ambience: Number(state.step4.ambience || 0),
        revisit: state.step4.revisit,
        oneLiner: state.step4.oneLiner,
      },
    };

    const htmlForSave = generateFoodReviewHTML({ ...common, photos: uploadedUrls });
    const htmlForPreview = htmlForSave;
    setHtml(htmlForPreview);

    // 2) 저장 요청 → 목록으로 이동
    try {
      setSaving(true);
      await createDemoItem({
        title,
        category: state.step1.purpose,
        visitDate: state.step2Food.visitDate,
        location: state.step2Food.location,
        cuisine: state.step2Food.cuisine,
        summary: state.step2Food.summary,
        body: state.step3.body,
        menu: state.step2Food.menu.map((m) => ({ name: m.name, price: Number(m.price || 0) })),
        scores: {
          taste: Number(state.step4.taste || 0),
          service: Number(state.step4.service || 0),
          ambience: Number(state.step4.ambience || 0),
          revisit: state.step4.revisit,
          oneLiner: state.step4.oneLiner,
        },
        score,
        html: htmlForSave,
      });
      router.replace("/demo");
    } catch (e) {
      alert("저장에 실패했습니다. 잠시 후 다시 시도하세요.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="min-h-dvh p-4 pb-24 max-w-2xl mx-auto">
      <header className="flex items-center justify-between py-2">
        <h1 className="text-lg font-semibold">새 리뷰 작성</h1>
        <Link href="/demo" className="text-sm underline">목록으로</Link>
      </header>

      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur border-b py-2 mb-4">
        <div className="flex items-center justify-between text-sm">
          <span>단계 {step} / 5</span>
          <div className="space-x-2">
            {step > 1 && (
              <button type="button" onClick={prev} className="border rounded px-3 py-1">이전</button>
            )}
            {step < 5 && (
              <button type="button" onClick={next} disabled={!canNext} className="border rounded px-3 py-1 disabled:opacity-50">다음</button>
            )}
          </div>
        </div>
      </div>

      {step === 1 && (
        <section className="space-y-4">
          <h2 className="font-medium">1) 목적 선택</h2>
          <label className="block text-sm">어떤 목적의 글인가요?</label>
          <select
            className="w-full border rounded px-3 py-2"
            value={state.step1.purpose}
            onChange={(e) => setState((st) => ({ ...st, step1: { purpose: e.target.value as Purpose } }))}
          >
            <option value="">선택하세요</option>
            <option value="맛집리뷰">맛집리뷰</option>
            <option value="부동산" disabled>
              부동산(준비중)
            </option>
            <option value="생활꿀팁" disabled>
              생활꿀팁(준비중)
            </option>
            <option value="생활용품 구매 리뷰" disabled>
              생활용품 구매 리뷰(준비중)
            </option>
          </select>
          <p className="text-xs opacity-70">현재는 맛집리뷰만 지원합니다.</p>
        </section>
      )}

      {step === 2 && state.step1.purpose === "맛집리뷰" && (
        <section className="space-y-4">
          <h2 className="font-medium">2) 템플릿 설정(맛집)</h2>
          <div className="grid gap-3">
            <div>
              <label className="block text-sm">방문일</label>
              <input
                type="date"
                className="w-full border rounded px-3 py-2"
                value={state.step2Food.visitDate}
                onChange={(e) => setState((st) => ({ ...st, step2Food: { ...st.step2Food, visitDate: e.target.value } }))}
              />
            </div>
            <div>
              <label className="block text-sm">위치</label>
              <input
                type="text"
                className="w-full border rounded px-3 py-2"
                placeholder="예: 서울 마포구 합정동"
                value={state.step2Food.location}
                onChange={(e) => setState((st) => ({ ...st, step2Food: { ...st.step2Food, location: e.target.value } }))}
              />
            </div>
            <div>
              <label className="block text-sm">분류</label>
              <select
                className="w-full border rounded px-3 py-2"
                value={state.step2Food.cuisine}
                onChange={(e) => setState((st) => ({ ...st, step2Food: { ...st.step2Food, cuisine: e.target.value as any } }))}
              >
                <option value="">선택</option>
                <option value="한식">한식</option>
                <option value="일식">일식</option>
                <option value="중식">중식</option>
                <option value="기타">기타</option>
              </select>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm">메뉴 및 가격</label>
                <button type="button" onClick={onAddMenu} className="text-sm underline">추가</button>
              </div>
              <div className="grid gap-2">
                {state.step2Food.menu.map((m, idx) => (
                  <div key={m.id} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      className="col-span-7 border rounded px-3 py-2"
                      placeholder={`메뉴 ${idx + 1}`}
                      value={m.name}
                      onChange={(e) =>
                        setState((st) => ({
                          ...st,
                          step2Food: {
                            ...st.step2Food,
                            menu: st.step2Food.menu.map((x) => (x.id === m.id ? { ...x, name: e.target.value } : x)),
                          },
                        }))
                      }
                    />
                    <input
                      type="number"
                      className="col-span-4 border rounded px-3 py-2"
                      placeholder="가격(원)"
                      value={m.price}
                      onChange={(e) =>
                        setState((st) => ({
                          ...st,
                          step2Food: {
                            ...st.step2Food,
                            menu: st.step2Food.menu.map((x) => (x.id === m.id ? { ...x, price: e.target.value === "" ? "" : Number(e.target.value) } : x)),
                          },
                        }))
                      }
                    />
                    <button type="button" onClick={() => onRemoveMenu(m.id)} className="col-span-1 text-sm">✕</button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm">후기(요약)</label>
              <textarea
                className="w-full border rounded px-3 py-2 min-h-24"
                placeholder="짧은 요약을 입력하세요"
                value={state.step2Food.summary}
                onChange={(e) => setState((st) => ({ ...st, step2Food: { ...st.step2Food, summary: e.target.value } }))}
              />
            </div>
          </div>
        </section>
      )}

      {step === 3 && (
        <section className="space-y-4">
          <h2 className="font-medium">3) 사용자 콘텐츠</h2>
          <div>
            <label className="block text-sm mb-1">사진 업로드(최대 10장, 데모: 로컬 미리보기)</label>
            <input type="file" accept="image/*" multiple onChange={(e) => onFilesSelected(e.target.files)} />
            {state.step3.photos.length > 0 && (
              <div className="grid grid-cols-3 gap-2 mt-3">
                {state.step3.photos.map((p) => (
                  <div key={p.preview} className="relative">
                    <img src={p.preview} alt="preview" className="w-full h-24 object-cover rounded" />
                    <button type="button" onClick={() => removePhoto(p.preview)} className="absolute top-1 right-1 bg-white/80 rounded px-1 text-xs">삭제</button>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div>
            <label className="block text-sm">본문</label>
            <textarea
              className="w-full border rounded px-3 py-2 min-h-40"
              placeholder="자유롭게 후기를 작성하세요"
              value={state.step3.body}
              onChange={(e) => setState((st) => ({ ...st, step3: { ...st.step3, body: e.target.value } }))}
            />
          </div>
        </section>
      )}

      {step === 4 && (
        <section className="space-y-4">
          <h2 className="font-medium">4) 상세 후기</h2>
          <div className="grid gap-3">
            <ScoreInput label="맛" value={state.step4.taste} onChange={(v) => setState((st) => ({ ...st, step4: { ...st.step4, taste: v } }))} />
            <ScoreInput label="서비스" value={state.step4.service} onChange={(v) => setState((st) => ({ ...st, step4: { ...st.step4, service: v } }))} />
            <ScoreInput label="분위기" value={state.step4.ambience} onChange={(v) => setState((st) => ({ ...st, step4: { ...st.step4, ambience: v } }))} />
            <div className="flex items-center gap-2">
              <input id="revisit" type="checkbox" checked={state.step4.revisit} onChange={(e) => setState((st) => ({ ...st, step4: { ...st.step4, revisit: e.target.checked } }))} />
              <label htmlFor="revisit" className="text-sm">재방문 의사 있음</label>
            </div>
            <div>
              <label className="block text-sm">한줄 총평</label>
              <input
                className="w-full border rounded px-3 py-2"
                placeholder="예: 분위기 좋은 한식집, 재방문 의사 있음"
                value={state.step4.oneLiner}
                onChange={(e) => setState((st) => ({ ...st, step4: { ...st.step4, oneLiner: e.target.value } }))}
              />
            </div>
          </div>
        </section>
      )}

      {step === 5 && (
        <section className="space-y-4">
          <h2 className="font-medium">5) 미리보기 및 완료</h2>
          <div className="border rounded p-3 space-y-2">
            <div className="text-sm opacity-70">
              {state.step1.purpose} · {state.step2Food.location || "위치 미상"} · {state.step2Food.visitDate || "날짜 미상"}
            </div>
            <div className="font-semibold">{state.step4.oneLiner || "제목 미정"}</div>
            <div className="text-sm">평점: 맛 {String(state.step4.taste || "-")}/5, 서비스 {String(state.step4.service || "-")}/5, 분위기 {String(state.step4.ambience || "-")}/5, 재방문 {state.step4.revisit ? "의사 있음" : "의사 없음"}</div>
            <ul className="list-disc pl-5 text-sm">
              {state.step2Food.menu.map((m) => (
                <li key={m.id}>
                  {m.name} — {m.price ? m.price.toLocaleString() : "-"}원
                </li>
              ))}
            </ul>
            <p className="whitespace-pre-wrap text-sm opacity-90">{state.step3.body}</p>
            {state.step3.photos.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {state.step3.photos.map((p) => (
                  <img key={p.preview} src={p.preview} className="w-full h-24 object-cover rounded" />
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <button type="button" onClick={onFinish} disabled={saving} className="border rounded px-3 py-2 disabled:opacity-50">
              {saving ? "저장 중..." : "완료 및 저장"}
            </button>
            <button type="button" onClick={reset} className="border rounded px-3 py-2">초기화</button>
          </div>

          {html && (
            <div className="space-y-2">
              <label className="block text-sm">블로그에 붙일 HTML</label>
              <textarea className="w-full border rounded p-2 min-h-40 font-mono text-xs" readOnly value={html} />
              <button
                type="button"
                className="border rounded px-3 py-1 text-sm"
                onClick={() => navigator.clipboard.writeText(html)}
              >
                HTML 복사
              </button>
            </div>
          )}
        </section>
      )}

      <footer className="fixed bottom-0 left-0 right-0 bg-white/90 border-t p-3 flex items-center justify-between">
        <span className="text-sm">단계 {step}/5</span>
        <div className="space-x-2">
          {step > 1 && (
            <button type="button" onClick={prev} className="border rounded px-3 py-1">이전</button>
          )}
          {step < 5 && (
            <button type="button" onClick={next} disabled={!canNext} className="border rounded px-3 py-1 disabled:opacity-50">다음</button>
          )}
        </div>
      </footer>
    </main>
  );
}

function ScoreInput({ label, value, onChange }: { label: string; value: number | ""; onChange: (v: number | "") => void }) {
  return (
    <div>
      <label className="block text-sm mb-1">{label} (1~5)</label>
      <div className="flex items-center gap-2">
        <input
          type="range"
          min={1}
          max={5}
          step={1}
          value={value === "" ? 3 : value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="flex-1"
        />
        <input
          type="number"
          min={1}
          max={5}
          value={value === "" ? "" : value}
          onChange={(e) => onChange(e.target.value === "" ? "" : Math.max(1, Math.min(5, Number(e.target.value))))}
          className="w-16 border rounded px-2 py-1"
          placeholder="-"
        />
      </div>
    </div>
  );
}
