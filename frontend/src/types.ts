export type Role = 'APPLICANT' | 'OFFICER' | 'ADMIN'
export type ManagedUser = { id: number; name: string; email: string; role: Role }
export type Auth = { token: string; role: Role; name: string; email: string }
export type Product = { id: number; name: string; minAmount: number; maxAmount: number; interestRate: number; minTenureMonths: number; maxTenureMonths: number; active: boolean }
export type Preview = { emi: number; totalPayment?: number; totalInterest?: number }
export type Application = { id: number; applicant: { id: number; name: string; email: string }; product: Product; amount: number; tenureMonths: number; monthlyIncome: number; employmentType: string; purpose: string; status: string; emi: number; annualRate: number; officerComment?: string | null; createdAt: string; decidedAt?: string | null }
export type ScheduleRow = { installmentNumber?: number; month?: number; dueDate?: string; emi?: number; amount?: number; principal?: number; interest?: number; balance?: number; remainingBalance?: number; paid?: boolean }
export type Draft = { productId: number; amount: number; tenureMonths: number; monthlyIncome: number; employmentType: string; purpose: string }
