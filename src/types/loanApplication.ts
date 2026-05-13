export type EmploymentType = 'employee' | 'self-employed' | 'contractor' | 'retired' | 'unemployed';

export type LoanType = 'personal' | 'car' | 'home' | 'business';

export type LoanPurpose = 
  | 'debt-consolidation'
  | 'home-improvement'
  | 'medical-expenses'
  | 'wedding'
  | 'vacation'
  | 'new-car'
  | 'used-car'
  | 'refinance'
  | 'investment'
  | 'owner-occupied'
  | 'business-expansion'
  | 'equipment-purchase'
  | 'working-capital';

export interface Address {
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface PersonalDetails {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  address: Address;
}

export interface EmploymentDetails {
  employmentType: EmploymentType;
  employerName?: string;
  jobTitle?: string;
  employmentStartDate?: string;
  annualIncome: number;
  // Self-employed specific
  businessName?: string;
  abn?: string;
  // Contractor specific
  contractEndDate?: string;
  // Retired specific
  pensionAmount?: number;
  retirementDate?: string;
}

export interface LoanDetails {
  loanType: LoanType;
  loanPurpose: LoanPurpose;
  loanAmount: number;
  loanTerm: number; // in months
  interestRate: number;
}

export interface Document {
  id: string;
  name: string;
  file: File;
  type: 'identification' | 'income-proof' | 'employment-proof' | 'other';
}

export interface LoanCalculator {
  monthlyPayment: number;
  totalInterest: number;
  totalRepayment: number;
  amortizationSchedule: AmortizationPayment[];
}

export interface AmortizationPayment {
  paymentNumber: number;
  paymentDate: string;
  paymentAmount: number;
  principal: number;
  interest: number;
  remainingBalance: number;
}

export interface LoanApplicationState {
  personalDetails: PersonalDetails;
  employmentDetails: EmploymentDetails;
  loanDetails: LoanDetails;
  documents: Document[];
  calculator: LoanCalculator;
  currentStep: number;
  isSubmitted: boolean;
}

// Validation schemas
export const LOAN_TYPE_PURPOSES: Record<LoanType, LoanPurpose[]> = {
  personal: [
    'debt-consolidation',
    'home-improvement', 
    'medical-expenses',
    'wedding',
    'vacation'
  ],
  car: [
    'new-car',
    'used-car'
  ],
  home: [
    'refinance',
    'investment',
    'owner-occupied'
  ],
  business: [
    'business-expansion',
    'equipment-purchase',
    'working-capital'
  ]
};

export const EMPLOYMENT_REQUIRED_FIELDS: Record<EmploymentType, (keyof EmploymentDetails)[]> = {
  employee: ['employerName', 'jobTitle', 'employmentStartDate', 'annualIncome'],
  'self-employed': ['businessName', 'abn', 'annualIncome'],
  contractor: ['employerName', 'contractEndDate', 'annualIncome'],
  retired: ['pensionAmount', 'retirementDate'],
  unemployed: []
};

// Utility functions
export const getLoanPurposeLabel = (purpose: LoanPurpose): string => {
  const labels: Record<LoanPurpose, string> = {
    'debt-consolidation': 'Debt Consolidation',
    'home-improvement': 'Home Improvement',
    'medical-expenses': 'Medical Expenses',
    'wedding': 'Wedding',
    'vacation': 'Vacation',
    'new-car': 'New Car',
    'used-car': 'Used Car',
    'refinance': 'Refinance',
    'investment': 'Investment',
    'owner-occupied': 'Owner Occupied',
    'business-expansion': 'Business Expansion',
    'equipment-purchase': 'Equipment Purchase',
    'working-capital': 'Working Capital'
  };
  return labels[purpose] || purpose;
};

export const getEmploymentTypeLabel = (type: EmploymentType): string => {
  const labels: Record<EmploymentType, string> = {
    employee: 'Employee',
    'self-employed': 'Self Employed',
    contractor: 'Contractor',
    retired: 'Retired',
    unemployed: 'Unemployed'
  };
  return labels[type] || type;
};

export const getLoanTypeLabel = (type: LoanType): string => {
  const labels: Record<LoanType, string> = {
    personal: 'Personal Loan',
    car: 'Car Loan',
    home: 'Home Loan',
    business: 'Business Loan'
  };
  return labels[type] || type;
};