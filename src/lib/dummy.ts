export type DemoPost = {
  id: string;
  title: string;
  category: string;
  visitDate?: string;
  location?: string;
  score?: number; // 1~5
};

export const demoPosts: DemoPost[] = [
  {
    id: "1",
    title: "삼청동 김밥 — 바삭한 튀김과 담백한 김밥의 조화",
    category: "맛집리뷰",
    visitDate: "2025-09-12",
    location: "서울 종로구",
    score: 4.5,
  },
  {
    id: "2",
    title: "합정 네온라면 — 매운맛 단계 선택 가능한 신상 라면집",
    category: "맛집리뷰",
    visitDate: "2025-10-01",
    location: "서울 마포구",
    score: 4.2,
  },
  {
    id: "3",
    title: "서촌 수제버거 — 두툼한 패티와 고소한 번",
    category: "맛집리뷰",
    visitDate: "2025-08-29",
    location: "서울 종로구",
    score: 4.8,
  },
];

