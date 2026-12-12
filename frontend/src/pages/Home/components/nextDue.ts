import { SAMPLE_DEBTS } from '@/constants/sampleFinance';

/** The sample debt that the reminders on this page talk about. */
export const NEXT_DUE = SAMPLE_DEBTS.reduce((first, debt) => (debt.dueDay < first.dueDay ? debt : first));
