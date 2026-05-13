import React from 'react';
import { useLoanApplication } from '../../hooks/useLoanApplication';
import { formatCurrency } from '../../utils/formatters';

interface ApplicationSummaryProps {
  onPrev: () => void;
  onReset: () => void;
}

export const ApplicationSummary: React.FC<ApplicationSummaryProps> = ({ onPrev, onReset }) => {
  const { state } = useLoanApplication();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Save application to localStorage
    const applicationData = {
      ...state,
      submissionDate: new Date().toISOString(),
      status: 'submitted'
    };
    
    localStorage.setItem('loanApplicationSubmission', JSON.stringify(applicationData));
    
    // Clear the draft
    localStorage.removeItem('loanApplication');
    
    alert('Loan application submitted successfully! You can view your submission in localStorage.');
  };

  const formatAddress = (address: typeof state.personalDetails.address): string => {
    return `${address.street}, ${address.city}, ${address.state} ${address.postalCode}, ${address.country}`;
  };

  const formatEmploymentType = (type: string): string => {
    const types: Record<string, string> = {
      'employee': 'Employee',
      'self-employed': 'Self Employed',
      'contractor': 'Contractor',
      'retired': 'Retired',
      'unemployed': 'Unemployed'
    };
    return types[type] || type;
  };

  const formatLoanType = (type: string): string => {
    const types: Record<string, string> = {
      'personal': 'Personal Loan',
      'car': 'Car Loan',
      'home': 'Home Loan',
      'business': 'Business Loan'
    };
    return types[type] || type;
  };

  const formatLoanPurpose = (purpose: string): string => {
    const purposes: Record<string, string> = {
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
    return purposes[purpose] || purpose;
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Application Summary</h2>
        <p className="text-gray-600 mb-6">
          Please review your application details before submitting.
        </p>
      </div>

      {/* Personal Information */}
      <div className="card">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Personal Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <span className="text-sm text-gray-600">Full Name</span>
            <p className="font-medium">{state.personalDetails.firstName} {state.personalDetails.lastName}</p>
          </div>
          <div>
            <span className="text-sm text-gray-600">Email</span>
            <p className="font-medium">{state.personalDetails.email}</p>
          </div>
          <div>
            <span className="text-sm text-gray-600">Phone</span>
            <p className="font-medium">{state.personalDetails.phone}</p>
          </div>
          <div>
            <span className="text-sm text-gray-600">Date of Birth</span>
            <p className="font-medium">{state.personalDetails.dateOfBirth}</p>
          </div>
          <div className="md:col-span-2">
            <span className="text-sm text-gray-600">Address</span>
            <p className="font-medium">{formatAddress(state.personalDetails.address)}</p>
          </div>
        </div>
      </div>

      {/* Employment Information */}
      <div className="card">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Employment Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <span className="text-sm text-gray-600">Employment Type</span>
            <p className="font-medium">{formatEmploymentType(state.employmentDetails.employmentType)}</p>
          </div>
          <div>
            <span className="text-sm text-gray-600">Annual Income</span>
            <p className="font-medium">{formatCurrency(state.employmentDetails.annualIncome)}</p>
          </div>
          
          {state.employmentDetails.employmentType === 'employee' && (
            <>
              <div>
                <span className="text-sm text-gray-600">Employer</span>
                <p className="font-medium">{state.employmentDetails.employerName || 'N/A'}</p>
              </div>
              <div>
                <span className="text-sm text-gray-600">Job Title</span>
                <p className="font-medium">{state.employmentDetails.jobTitle || 'N/A'}</p>
              </div>
              <div>
                <span className="text-sm text-gray-600">Start Date</span>
                <p className="font-medium">{state.employmentDetails.employmentStartDate || 'N/A'}</p>
              </div>
            </>
          )}
          
          {state.employmentDetails.employmentType === 'self-employed' && (
            <>
              <div>
                <span className="text-sm text-gray-600">Business Name</span>
                <p className="font-medium">{state.employmentDetails.businessName || 'N/A'}</p>
              </div>
              <div>
                <span className="text-sm text-gray-600">ABN</span>
                <p className="font-medium">{state.employmentDetails.abn || 'N/A'}</p>
              </div>
            </>
          )}
          
          {state.employmentDetails.employmentType === 'contractor' && (
            <>
              <div>
                <span className="text-sm text-gray-600">Client/Employer</span>
                <p className="font-medium">{state.employmentDetails.employerName || 'N/A'}</p>
              </div>
              <div>
                <span className="text-sm text-gray-600">Contract End Date</span>
                <p className="font-medium">{state.employmentDetails.contractEndDate || 'N/A'}</p>
              </div>
            </>
          )}
          
          {state.employmentDetails.employmentType === 'retired' && (
            <>
              <div>
                <span className="text-sm text-gray-600">Monthly Pension</span>
                <p className="font-medium">{formatCurrency(state.employmentDetails.pensionAmount || 0)}</p>
              </div>
              <div>
                <span className="text-sm text-gray-600">Retirement Date</span>
                <p className="font-medium">{state.employmentDetails.retirementDate || 'N/A'}</p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Loan Details */}
      <div className="card">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Loan Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <span className="text-sm text-gray-600">Loan Type</span>
            <p className="font-medium">{formatLoanType(state.loanDetails.loanType)}</p>
          </div>
          <div>
            <span className="text-sm text-gray-600">Loan Purpose</span>
            <p className="font-medium">{formatLoanPurpose(state.loanDetails.loanPurpose)}</p>
          </div>
          <div>
            <span className="text-sm text-gray-600">Loan Amount</span>
            <p className="font-medium">{formatCurrency(state.loanDetails.loanAmount)}</p>
          </div>
          <div>
            <span className="text-sm text-gray-600">Loan Term</span>
            <p className="font-medium">{state.loanDetails.loanTerm} months ({Math.floor(state.loanDetails.loanTerm / 12)} years {state.loanDetails.loanTerm % 12} months)</p>
          </div>
          <div>
            <span className="text-sm text-gray-600">Interest Rate</span>
            <p className="font-medium">{state.loanDetails.interestRate}%</p>
          </div>
        </div>
      </div>

      {/* Loan Calculator Results */}
      <div className="card">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Loan Repayment Summary</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary-600">
              {formatCurrency(state.calculator.monthlyPayment)}
            </div>
            <div className="text-sm text-gray-600">Monthly Payment</div>
          </div>
          
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {formatCurrency(state.calculator.totalInterest)}
            </div>
            <div className="text-sm text-gray-600">Total Interest</div>
          </div>
          
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(state.calculator.totalRepayment)}
            </div>
            <div className="text-sm text-gray-600">Total Repayment</div>
          </div>
        </div>
      </div>

      {/* Documents */}
      <div className="card">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Documents</h3>
        {state.documents.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {state.documents.map((doc) => (
              <div key={doc.id} className="flex items-center justify-between bg-gray-50 rounded p-3">
                <div className="flex items-center space-x-3">
                  <span className="text-lg">📄</span>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{doc.name}</p>
                    <p className="text-xs text-gray-600 capitalize">{doc.type.replace('-', ' ')}</p>
                  </div>
                </div>
                <span className="text-xs text-gray-500">
                  {(doc.file.size / 1024).toFixed(1)} KB
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-600">No documents uploaded</p>
        )}
      </div>

      {/* Actions */}
      <div className="flex justify-between pt-6">
        <button
          type="button"
          onClick={onPrev}
          className="btn-secondary"
        >
          ← Back to Documents
        </button>
        
        <div className="flex space-x-4">
          <button
            type="button"
            onClick={onReset}
            className="btn-secondary"
          >
            Reset Application
          </button>
          
          <button
            type="button"
            onClick={handleSubmit}
            className="btn-primary"
          >
            Submit Application
          </button>
        </div>
      </div>
    </div>
  );
};