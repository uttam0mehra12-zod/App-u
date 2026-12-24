export type Repeat = "none" | "daily" | "weekdays" | "weekly" | "monthly" | "yearly";
export interface Task { id: string; title: string; list: string; date?: string; time?: string; repeat: Repeat; anchor?: number; done: boolean }
export interface Settings { dark: boolean; weekStart: 0 | 1; hour12: boolean; startList: string; sort: "date" | "az"; summaryHour: number }
export interface Data { tasks: Task[]; lists: string[]; settings: Settings }
