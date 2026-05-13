import React, { useState } from 'react';
import { useLoanApplication } from '../../hooks/useLoanApplication';
import { EmploymentType, getEmploymentTypeLabel } from '../../types/loanApplication';

interface EmploymentDetailsProps {
  onNext: () => void;
  onPrev: () => void;
}

export const EmploymentDetails: React.FC<EmploymentDetailsProps> = ({ onNext, onPrev }) => {
  const { state, dispatch } = useLoanApplication();
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    const employmentType = state.employmentDetails.employmentType;
    
    // Required fields based on employment type
    const requiredFields = getRequiredFields(employmentType);
    
    requiredFields.forEach(field => {
      const value = state.employmentDetails[field];
      if (!value || (typeof value === 'string' && !value.trim())) {
        newErrors[field] = `${getFieldLabel(field)} is required`;
      }
    });

    // Validate annual income
    if (!state.employmentDetails.annualIncome || state.employmentDetails.annualIncome <= 0) {
      newErrors.annualIncome = 'Annual income must be greater than 0';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const getRequiredFields = (employmentType: EmploymentType): (keyof typeof state.employmentDetails)[] => {
    switch (employmentType) {
      case 'employee':
        return ['employerName', 'jobTitle', 'employmentStartDate', 'annualIncome'];
      case 'self-employed':
        return ['businessName', 'abn', 'annualIncome'];
      case 'contractor':
        return ['employerName', 'contractEndDate', 'annualIncome'];
      case 'retired':
        return ['pensionAmount', 'retirementDate'];
      default:
        return ['annualIncome'];
    }
  };

  const getFieldLabel = (field: string): string => {
    const labels: Record<string, string> = {
      employerName: 'Employer Name',
      jobTitle: 'Job Title',
      employmentStartDate: 'Employment Start Date',
      businessName: 'Business Name',
      abn: 'ABN',
      contractEndDate: 'Contract End Date',
      pensionAmount: 'Pension Amount',
      retirementDate: 'Retirement Date',
      annualIncome: 'Annual Income'
    };
    return labels[field] || field;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (validateForm()) {
      onNext();
    }
  };

  const handleEmploymentTypeChange = (type: EmploymentType) => {
    // Clear incompatible fields when employment type changes
    const newState = { ...state.employmentDetails, employmentType: type };
    
    // Clear fields that don't apply to the new employment type
    if (type !== 'employee') {
      delete newState.employerName;
      delete newState.jobTitle;
      delete newState.employmentStartDate;
    }
    if (type !== 'self-employed') {
      delete newState.businessName;
      delete newState.abn;
    }
    if (type !== 'contractor') {
      delete newState.contractEndDate;
    }
    if (type !== 'retired') {
      delete newState.pensionAmount;
      delete newState.retirementDate;
    }

    dispatch({
      type: 'UPDATE_EMPLOYMENT_DETAILS',
      payload: newState
    });

    // Clear errors for cleared fields
    const clearedFields = Object.keys(state.employmentDetails).filter(key => 
      !Object.keys(newState).includes(key)
    );
    
    if (clearedFields.length > 0) {
      setErrors(prev => {
        const newErrors = { ...prev };
        clearedFields.forEach(field => delete newErrors[field]);
        return newErrors;
      });
    }
  };

  const updateEmploymentDetails = (field: keyof typeof state.employmentDetails, value: any) => {
    dispatch({
      type: 'UPDATE_EMPLOYMENT_DETAILS',
      payload: { [field]: value }
    });
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Employment Information</h2>
        <p className="text-gray-600 mb-6">
          Please select your employment type and provide the relevant information.
        </p>
      </div>

      {/* Employment Type Selection */}
      <div>
        <label className="form-label">Employment Type *</label>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(['employee', 'self-employed', 'contractor', 'retired', 'unemployed'] as EmploymentType[]).map((type) => (
            <label key={type} className="flex items-center space-x-3 p-4 border border-gray-300 rounded-lg hover:border-primary-500 cursor-pointer">
              <input
                type="radio"
                name="employmentType"
                value={type}
                checked={state.employmentDetails.employmentType === type}
                onChange={(e) => handleEmploymentTypeChange(e.target.value as EmploymentType)}
                className="form-radio text-primary-600"
              />
              <span className="text-sm font-medium text-gray-900">
                {getEmploymentTypeLabel(type)}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Dynamic Fields Based on Employment Type */}
      {state.employmentDetails.employmentType === 'employee' && (
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-gray-900">Employee Information</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="employerName" className="form-label">
                Employer Name *
              </label>
              <input
                type="text"
                id="employerName"
                value={state.employmentDetails.employerName || ''}
                onChange={(e) => updateEmploymentDetails('employerName', e.target.value)}
                className={`form-input ${errors.employerName ? 'input-error' : ''}`}
                placeholder="Enter employer name"
              />
              {errors.employerName && (
                <p className="mt-1 text-sm text-red-600">{errors.employerName}</p>
              )}
            </div>

            <div>
              <label htmlFor="jobTitle" className="form-label">
                Job Title *
              </label>
              <input
                type="text"
                id="jobTitle"
                value={state.employmentDetails.jobTitle || ''}
                onChange={(e) => updateEmploymentDetails('jobTitle', e.target.value)}
                className={`form-input ${errors.jobTitle ? 'input-error' : ''}`}
                placeholder="Enter your job title"
              />
              {errors.jobTitle && (
                <p className="mt-1 text-sm text-red-600">{errors.jobTitle}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="employmentStartDate" className="form-label">
              Employment Start Date *
            </label>
            <input
              type="date"
              id="employmentStartDate"
              value={state.employmentDetails.employmentStartDate || ''}
              onChange={(e) => updateEmploymentDetails('employmentStartDate', e.target.value)}
              className={`form-input ${errors.employmentStartDate ? 'input-error' : ''}`}
            />
            {errors.employmentStartDate && (
              <p className="mt-1 text-sm text-red-600">{errors.employmentStartDate}</p>
            )}
          </div>
        </div>
      )}

      {state.employmentDetails.employmentType === 'self-employed' && (
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-gray-900">Self-Employed Information</h3>
          
          <div>
            <label htmlFor="businessName" className="form-label">
              Business Name *
            </label>
            <input
              type="text"
              id="businessName"
              value={state.employmentDetails.businessName || ''}
              onChange={(e) => updateEmploymentDetails('businessName', e.target.value)}
              className={`form-input ${errors.businessName ? 'input-error' : ''}`}
              placeholder="Enter business name"
            />
            {errors.businessName && (
              <p className="mt-1 text-sm text-red-600">{errors.businessName}</p>
            )}
          </div>

          <div>
            <label htmlFor="abn" className="form-label">
              Australian Business Number (ABN) *
            </label>
            <input
              type="text"
              id="abn"
              value={state.employmentDetails.abn || ''}
              onChange={(e) => updateEmploymentDetails('abn', e.target.value)}
              className={`form-input ${errors.abn ? 'input-error' : ''}`}
              placeholder="Enter ABN (11 digits)"
            />
            {errors.abn && (
              <p className="mt-1 text-sm text-red-600">{errors.abn}</p>
            )}
          </div>
        </div>
      )}

      {state.employmentDetails.employmentType === 'contractor' && (
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-gray-900">Contractor Information</h3>
          
          <div>
            <label htmlFor="contractorEmployer" className="form-label">
              Client/Employer Name *
            </label>
            <input
              type="text"
              id="contractorEmployer"
              value={state.employmentDetails.employerName || ''}
              onChange={(e) => updateEmploymentDetails('employerName', e.target.value)}
              className={`form-input ${errors.employerName ? 'input-error' : ''}`}
              placeholder="Enter client/employer name"
            />
            {errors.employerName && (
              <p className="mt-1 text-sm text-red-600">{errors.employerName}</p>
            )}
          </div>

          <div>
            <label htmlFor="contractEndDate" className="form-label">
              Contract End Date *
            </label>
            <input
              type="date"
              id="contractEndDate"
              value={state.employmentDetails.contractEndDate || ''}
              onChange={(e) => updateEmploymentDetails('contractEndDate', e.target.value)}
              className={`form-input ${errors.contractEndDate ? 'input-error' : ''}`}
            />
            {errors.contractEndDate && (
              <p className="mt-1 text-sm text-red-600">{errors.contractEndDate}</p>
            )}
          </div>
        </div>
      )}

      {state.employmentDetails.employmentType === 'retired' && (
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-gray-900">Retirement Information</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="pensionAmount" className="form-label">
                Monthly Pension Amount *
              </label>
              <input
                type="number"
                id="pensionAmount"
                value={state.employmentDetails.pensionAmount || ''}
                onChange={(e) => updateEmploymentDetails('pensionAmount', parseFloat(e.target.value) || 0)}
                className={`form-input ${errors.pensionAmount ? 'input-error' : ''}`}
                placeholder="0.00"
                min="0"
                step="0.01"
              />
              {errors.pensionAmount && (
                <p className="mt-1 text-sm text-red-600">{errors.pensionAmount}</p>
              )}
            </div>

            <div>
              <label htmlFor="retirementDate" className="form-label">
                Retirement Date *
              </label>
              <input
                type="date"
                id="retirementDate"
                value={state.employmentDetails.retirementDate || ''}
                onChange={(e) => updateEmploymentDetails('retirementDate', e.target.value)}
                className={`form-input ${errors.retirementDate ? 'input-error' : ''}`}
              />
              {errors.retirementDate && (
                <p className="mt-1 text-sm text-red-600">{errors.retirementDate}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {state.employmentDetails.employmentType === 'unemployed' && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h3 className="text-lg font-medium text-yellow-900 mb-2">Unemployed Status</h3>
          <p className="text-yellow-800">
            Please note that being unemployed may affect your loan application. 
            You may still be eligible if you have other sources of income.
          </p>
        </div>
      )}

      {/* Common Fields */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium text-gray-900">Income Information</h3>
        
        <div>
          <label htmlFor="annualIncome" className="form-label">
            Annual Income (AUD) *
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <span className="text-gray-500 sm:text-sm">$</span>
            </div>
            <input
              type="number"
              id="annualIncome"
              value={state.employmentDetails.annualIncome || ''}
              onChange={(e) => updateEmploymentDetails('annualIncome', parseFloat(e.target.value) || 0)}
              className={`form-input pl-8 ${errors.annualIncome ? 'input-error' : ''}`}
              placeholder="0.00"
              min="0"
              step="0.01"
            />
          </div>
          {errors.annualIncome && (
            <p className="mt-1 text-sm text-red-600">{errors.annualIncome}</p>
          )}
          <p className="mt-1 text-sm text-gray-600">
            This should be your gross annual income before tax.
          </p>
        </div>
      </div>

      <div className="flex justify-between pt-6">
        <button
          type="button"
          onClick={onPrev}
          className="btn-secondary"
        >
          ← Back to Personal Details
        </button>
        <button
          type="submit"
          className="btn-primary"
        >
          Continue to Loan Details
        </button>
      </div>
    </form>
  );
};