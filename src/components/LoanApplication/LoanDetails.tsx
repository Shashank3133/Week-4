import React, { useState, useEffect } from 'react';
import { useLoanApplication } from '../../hooks/useLoanApplication';
import { LoanType, LoanPurpose, getLoanTypeLabel, getLoanPurposeLabel, LOAN_TYPE_PURPOSES } from '../../types/loanApplication';

interface LoanDetailsProps {
  onNext: () => void;
  onPrev: () => void;
}

export const LoanDetails: React.FC<LoanDetailsProps> = ({ onNext, onPrev }) => {
  const { state, dispatch } = useLoanApplication();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [calculator, setCalculator] = useState({
    monthlyPayment: 0,
    totalInterest: 0,
    totalRepayment: 0
  });

  // Calculate loan repayment in real-time
  useEffect(() => {
    const { loanAmount, loanTerm, interestRate } = state.loanDetails;
    
    if (loanAmount > 0 && loanTerm > 0 && interestRate > 0) {
      const monthlyRate = interestRate / 12 / 100;
      const termInMonths = loanTerm;
      
      // Calculate monthly payment using amortization formula
      const monthlyPayment = loanAmount * monthlyRate * Math.pow(1 + monthlyRate, termInMonths) / 
                            (Math.pow(1 + monthlyRate, termInMonths) - 1);
      
      const totalRepayment = monthlyPayment * termInMonths;
      const totalInterest = totalRepayment - loanAmount;

      setCalculator({
        monthlyPayment: Math.round(monthlyPayment * 100) / 100,
        totalInterest: Math.round(totalInterest * 100) / 100,
        totalRepayment: Math.round(totalRepayment * 100) / 100
      });

      // Update context with calculator results
      dispatch({
        type: 'UPDATE_CALCULATOR',
        payload: {
          monthlyPayment: Math.round(monthlyPayment * 100) / 100,
          totalInterest: Math.round(totalInterest * 100) / 100,
          totalRepayment: Math.round(totalRepayment * 100) / 100
        }
      });
    } else {
      setCalculator({ monthlyPayment: 0, totalInterest: 0, totalRepayment: 0 });
    }
  }, [state.loanDetails.loanAmount, state.loanDetails.loanTerm, state.loanDetails.interestRate, dispatch]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (!state.loanDetails.loanAmount || state.loanDetails.loanAmount <= 0) {
      newErrors.loanAmount = 'Loan amount must be greater than 0';
    } else if (state.loanDetails.loanAmount < 1000) {
      newErrors.loanAmount = 'Minimum loan amount is $1,000';
    } else if (state.loanDetails.loanAmount > 1000000) {
      newErrors.loanAmount = 'Maximum loan amount is $1,000,000';
    }
    
    if (!state.loanDetails.loanTerm || state.loanDetails.loanTerm <= 0) {
      newErrors.loanTerm = 'Loan term must be greater than 0';
    } else if (state.loanDetails.loanTerm < 6) {
      newErrors.loanTerm = 'Minimum loan term is 6 months';
    } else if (state.loanDetails.loanTerm > 120) {
      newErrors.loanTerm = 'Maximum loan term is 120 months (10 years)';
    }
    
    if (!state.loanDetails.interestRate || state.loanDetails.interestRate <= 0) {
      newErrors.interestRate = 'Interest rate must be greater than 0';
    } else if (state.loanDetails.interestRate > 30) {
      newErrors.interestRate = 'Interest rate seems too high';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (validateForm()) {
      onNext();
    }
  };

  const handleLoanTypeChange = (type: LoanType) => {
    // When loan type changes, validate and clear incompatible purposes
    const validPurposes = LOAN_TYPE_PURPOSES[type];
    const currentPurpose = state.loanDetails.loanPurpose;
    
    // If current purpose is not valid for new loan type, reset to first valid purpose
    const newPurpose = validPurposes.includes(currentPurpose) ? currentPurpose : validPurposes[0];

    dispatch({
      type: 'UPDATE_LOAN_DETAILS',
      payload: { 
        loanType: type, 
        loanPurpose: newPurpose 
      }
    });

    // Clear error for loan purpose if it was cleared
    if (errors.loanPurpose) {
      setErrors(prev => ({ ...prev, loanPurpose: '' }));
    }
  };

  const updateLoanDetails = (field: keyof typeof state.loanDetails, value: any) => {
    dispatch({
      type: 'UPDATE_LOAN_DETAILS',
      payload: { [field]: value }
    });
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-AU', {
      style: 'currency',
      currency: 'AUD',
      minimumFractionDigits: 2
    }).format(amount);
  };

  const getRecommendedLoanAmount = (): number => {
    const income = state.employmentDetails.annualIncome;
    if (income <= 0) return 10000;
    
    // Recommend loan amount based on income (typically 2-3 times annual income)
    const maxLoan = income * 3;
    return Math.min(maxLoan, 100000); // Cap at $100k for recommendation
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Loan Details</h2>
        <p className="text-gray-600 mb-6">
          Enter your loan requirements and see real-time calculations.
        </p>
      </div>

      {/* Loan Type and Purpose */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="loanType" className="form-label">
            Loan Type *
          </label>
          <select
            id="loanType"
            value={state.loanDetails.loanType}
            onChange={(e) => handleLoanTypeChange(e.target.value as LoanType)}
            className={`form-input ${errors.loanType ? 'input-error' : ''}`}
          >
            <option value="personal">Personal Loan</option>
            <option value="car">Car Loan</option>
            <option value="home">Home Loan</option>
            <option value="business">Business Loan</option>
          </select>
          {errors.loanType && (
            <p className="mt-1 text-sm text-red-600">{errors.loanType}</p>
          )}
        </div>

        <div>
          <label htmlFor="loanPurpose" className="form-label">
            Loan Purpose *
          </label>
          <select
            id="loanPurpose"
            value={state.loanDetails.loanPurpose}
            onChange={(e) => updateLoanDetails('loanPurpose', e.target.value as LoanPurpose)}
            className={`form-input ${errors.loanPurpose ? 'input-error' : ''}`}
            disabled={!state.loanDetails.loanType}
          >
            {LOAN_TYPE_PURPOSES[state.loanDetails.loanType].map((purpose) => (
              <option key={purpose} value={purpose}>
                {getLoanPurposeLabel(purpose)}
              </option>
            ))}
          </select>
          {errors.loanPurpose && (
            <p className="mt-1 text-sm text-red-600">{errors.loanPurpose}</p>
          )}
        </div>
      </div>

      {/* Loan Amount */}
      <div>
        <label htmlFor="loanAmount" className="form-label">
          Loan Amount (AUD) *
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <span className="text-gray-500 sm:text-sm">$</span>
          </div>
          <input
            type="number"
            id="loanAmount"
            value={state.loanDetails.loanAmount}
            onChange={(e) => updateLoanDetails('loanAmount', parseFloat(e.target.value) || 0)}
            className={`form-input pl-8 ${errors.loanAmount ? 'input-error' : ''}`}
            placeholder="10000"
            min="1000"
            max="1000000"
            step="100"
          />
        </div>
        {errors.loanAmount && (
          <p className="mt-1 text-sm text-red-600">{errors.loanAmount}</p>
        )}
        <p className="mt-1 text-sm text-gray-600">
          Recommended: {formatCurrency(getRecommendedLoanAmount())} (based on your income)
        </p>
      </div>

      {/* Loan Term and Interest Rate */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="loanTerm" className="form-label">
            Loan Term (Months) *
          </label>
          <div className="flex items-center space-x-4">
            <input
              type="range"
              id="loanTerm"
              min="6"
              max="120"
              step="6"
              value={state.loanDetails.loanTerm}
              onChange={(e) => updateLoanDetails('loanTerm', parseInt(e.target.value))}
              className="flex-1"
            />
            <span className="text-sm font-medium text-gray-900 w-16">
              {state.loanDetails.loanTerm} months
            </span>
          </div>
          {errors.loanTerm && (
            <p className="mt-1 text-sm text-red-600">{errors.loanTerm}</p>
          )}
          <p className="mt-1 text-sm text-gray-600">
            {Math.floor(state.loanDetails.loanTerm / 12)} years {state.loanDetails.loanTerm % 12} months
          </p>
        </div>

        <div>
          <label htmlFor="interestRate" className="form-label">
            Interest Rate (% p.a.) *
          </label>
          <div className="flex items-center space-x-4">
            <input
              type="range"
              id="interestRate"
              min="1"
              max="30"
              step="0.1"
              value={state.loanDetails.interestRate}
              onChange={(e) => updateLoanDetails('interestRate', parseFloat(e.target.value))}
              className="flex-1"
            />
            <span className="text-sm font-medium text-gray-900 w-16">
              {state.loanDetails.interestRate}%
            </span>
          </div>
          {errors.interestRate && (
            <p className="mt-1 text-sm text-red-600">{errors.interestRate}</p>
          )}
        </div>
      </div>

      {/* Live Calculator Results */}
      <div className="bg-gradient-to-r from-primary-50 to-blue-50 border border-primary-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Loan Calculator</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary-600">
              {formatCurrency(calculator.monthlyPayment)}
            </div>
            <div className="text-sm text-gray-600">Monthly Payment</div>
          </div>
          
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {formatCurrency(calculator.totalInterest)}
            </div>
            <div className="text-sm text-gray-600">Total Interest</div>
          </div>
          
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(calculator.totalRepayment)}
            </div>
            <div className="text-sm text-gray-600">Total Repayment</div>
          </div>
        </div>

        {calculator.monthlyPayment > 0 && (
          <div className="mt-4 text-sm text-gray-600">
            <p>
              You will pay {formatCurrency(calculator.monthlyPayment)} per month for {state.loanDetails.loanTerm} months.
              Total interest cost: {formatCurrency(calculator.totalInterest)}.
            </p>
          </div>
        )}
      </div>

      {/* Affordability Check */}
      {calculator.monthlyPayment > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h4 className="font-medium text-yellow-900 mb-2">Affordability Check</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-600">Monthly Income:</span>
              <span className="ml-2 font-medium">
                {formatCurrency((state.employmentDetails.annualIncome || 0) / 12)}
              </span>
            </div>
            <div>
              <span className="text-gray-600">Loan Payment:</span>
              <span className="ml-2 font-medium text-primary-600">
                {formatCurrency(calculator.monthlyPayment)}
              </span>
            </div>
            <div>
              <span className="text-gray-600">Payment % of Income:</span>
              <span className={`ml-2 font-medium ${
                (calculator.monthlyPayment / ((state.employmentDetails.annualIncome || 1) / 12)) > 0.4 
                  ? 'text-red-600' 
                  : 'text-green-600'
              }`}>
                {((calculator.monthlyPayment / ((state.employmentDetails.annualIncome || 1) / 12)) * 100).toFixed(1)}%
              </span>
            </div>
            <div>
              <span className="text-gray-600">Recommended Max:</span>
              <span className="ml-2 font-medium text-green-600">40%</span>
            </div>
          </div>
          {(calculator.monthlyPayment / ((state.employmentDetails.annualIncome || 1) / 12)) > 0.4 && (
            <p className="mt-2 text-sm text-red-600">
              Warning: Loan payment exceeds 40% of your monthly income. Consider a smaller loan amount or longer term.
            </p>
          )}
        </div>
      )}

      <div className="flex justify-between pt-6">
        <button
          type="button"
          onClick={onPrev}
          className="btn-secondary"
        >
          ← Back to Employment
        </button>
        <button
          type="submit"
          className="btn-primary"
        >
          Continue to Documents
        </button>
      </div>
    </form>
  );
};