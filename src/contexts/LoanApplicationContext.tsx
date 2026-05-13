import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { LoanApplicationState } from '../types/loanApplication';

// Initial state
const initialState: LoanApplicationState = {
  personalDetails: {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    address: {
      street: '',
      city: '',
      state: '',
      postalCode: '',
      country: 'Australia'
    }
  },
  employmentDetails: {
    employmentType: 'employee',
    annualIncome: 0
  },
  loanDetails: {
    loanType: 'personal',
    loanPurpose: 'debt-consolidation',
    loanAmount: 10000,
    loanTerm: 60,
    interestRate: 8.5
  },
  documents: [],
  calculator: {
    monthlyPayment: 0,
    totalInterest: 0,
    totalRepayment: 0,
    amortizationSchedule: []
  },
  currentStep: 0,
  isSubmitted: false
};

// Action types
type LoanApplicationAction =
  | { type: 'UPDATE_PERSONAL_DETAILS'; payload: Partial<LoanApplicationState['personalDetails']> }
  | { type: 'UPDATE_EMPLOYMENT_DETAILS'; payload: Partial<LoanApplicationState['employmentDetails']> }
  | { type: 'UPDATE_LOAN_DETAILS'; payload: Partial<LoanApplicationState['loanDetails']> }
  | { type: 'ADD_DOCUMENT'; payload: LoanApplicationState['documents'][0] }
  | { type: 'REMOVE_DOCUMENT'; payload: string }
  | { type: 'UPDATE_CALCULATOR'; payload: Partial<LoanApplicationState['calculator']> }
  | { type: 'RESET_APPLICATION' }
  | { type: 'RESTORE_STATE'; payload: LoanApplicationState }
  | { type: 'SUBMIT_APPLICATION' };

// Context type
interface LoanApplicationContextType {
  state: LoanApplicationState;
  dispatch: React.Dispatch<LoanApplicationAction>;
}

// Create context
const LoanApplicationContext = createContext<LoanApplicationContextType | undefined>(undefined);

// Reducer function
function loanApplicationReducer(
  state: LoanApplicationState,
  action: LoanApplicationAction
): LoanApplicationState {
  switch (action.type) {
    case 'UPDATE_PERSONAL_DETAILS':
      return {
        ...state,
        personalDetails: { ...state.personalDetails, ...action.payload }
      };

    case 'UPDATE_EMPLOYMENT_DETAILS':
      return {
        ...state,
        employmentDetails: { ...state.employmentDetails, ...action.payload }
      };

    case 'UPDATE_LOAN_DETAILS':
      return {
        ...state,
        loanDetails: { ...state.loanDetails, ...action.payload }
      };

    case 'ADD_DOCUMENT':
      return {
        ...state,
        documents: [...state.documents, action.payload]
      };

    case 'REMOVE_DOCUMENT':
      return {
        ...state,
        documents: state.documents.filter(doc => doc.id !== action.payload)
      };

    case 'UPDATE_CALCULATOR':
      return {
        ...state,
        calculator: { ...state.calculator, ...action.payload }
      };

    case 'RESET_APPLICATION':
      return initialState;

    case 'RESTORE_STATE':
      return {
        ...initialState,
        ...action.payload,
        currentStep: 0 // Always start from the beginning when restoring
      };

    case 'SUBMIT_APPLICATION':
      return {
        ...state,
        isSubmitted: true
      };

    default:
      return state;
  }
}

// Provider component
interface LoanApplicationProviderProps {
  children: ReactNode;
}

export const LoanApplicationProvider: React.FC<LoanApplicationProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(loanApplicationReducer, initialState);

  return (
    <LoanApplicationContext.Provider value={{ state, dispatch }}>
      {children}
    </LoanApplicationContext.Provider>
  );
};
