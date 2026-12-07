export type CreditPackId = "starter" | "growth" | "pro" | "scale";

export type CreditPack = {
  id: CreditPackId;
  name: string;
  price: number;
  credits: number;
  standardTasks: number;
  webSearchTasks: number;
  dailyTasks: number;
  popular?: boolean;
};

export const creditPacks = [
  { id: "starter", name: "Starter Pack", price: 9, credits: 1800, standardTasks: 360, webSearchTasks: 72, dailyTasks: 45 },
  { id: "growth", name: "Growth Pack", price: 25, credits: 5500, standardTasks: 1100, webSearchTasks: 220, dailyTasks: 137, popular: true },
  { id: "pro", name: "Pro Pack", price: 49, credits: 12000, standardTasks: 2400, webSearchTasks: 480, dailyTasks: 300 },
  { id: "scale", name: "Scale Pack", price: 99, credits: 26000, standardTasks: 5200, webSearchTasks: 1040, dailyTasks: 650 },
] satisfies readonly CreditPack[];
