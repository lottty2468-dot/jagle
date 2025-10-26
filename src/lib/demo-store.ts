import { demoPosts as seed } from "@/lib/dummy";

export type DemoItem = {
  id: string;
  title: string;
  category: string; // 목적
  visitDate?: string;
  location?: string;
  score?: number;
  html?: string; // 최종 리뷰 HTML
};

// In-memory store (dev/demo 용)
let items: DemoItem[] = [...seed];

export function listDemo(): DemoItem[] {
  return items;
}

export function getDemo(id: string): DemoItem | undefined {
  return items.find((x) => x.id === id);
}

export function addDemo(item: Omit<DemoItem, "id"> & { id?: string }): DemoItem {
  const id = item.id ?? `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  const next: DemoItem = { ...item, id };
  items = [next, ...items];
  return next;
}

export function removeDemo(id: string): boolean {
  const len = items.length;
  items = items.filter((x) => x.id !== id);
  return items.length !== len;
}

