export type ExpenseType = 'Thu' | 'Chi';

export interface ExpenseItem {
  id: string;
  title: string;
  amount: number;
  createdAt: Date;
  type: ExpenseType;
}
