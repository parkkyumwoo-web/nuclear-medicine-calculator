export type TabId = "input" | "result" | "dose" | "chart";

export interface Tab {
  id: TabId;
  label: string;
}

export const TABS: Tab[] = [
  { id: "input", label: "입력" },
  { id: "result", label: "결과" },
  { id: "dose", label: "선량" },
  { id: "chart", label: "차트" },
];
