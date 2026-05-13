import React, { useState, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import { LoanApplicationProvider } from './contexts/LoanApplicationContext';
import { Header } from './components/Layout/Header';
import { Navigation } from './components/Layout/Navigation';
import { PersonalDetails } from './components/LoanApplication/PersonalDetails';
import { EmploymentDetails } from './components/LoanApplication/EmploymentDetails';
import { LoanDetails } from './components/LoanApplication/LoanDetails';
import { Documents } from './components/LoanApplication/Documents';
import { ApplicationSummary } from './components/LoanApplication/ApplicationSummary';
import { useLoanApplication } from './hooks/useLoanApplication';
import { LoanApplicationState } from './types/loanApplication';

const App: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const { state, dispatch } = useLoanApplication();

  // Load saved data on mount
  useEffect(() => {
    const savedData = localStorage.getItem('loanApplication');
    if (savedData) {
      try {
        const parsedData = JSON.parse(savedData);
        dispatch({ type: 'RESTORE_STATE', payload: parsedData });
      } catch (error) {
        console.error('Error loading saved data:', error);
      }
    }
  }, [dispatch]);

  // Save data when state changes
  useEffect(() => {
    localStorage.setItem('loanApplication', JSON.stringify(state));
  }, [state]);

  const nextStep = () => {
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const resetApplication = () => {
    localStorage.removeItem('loanApplication');
    dispatch({ type: 'RESET_APPLICATION' });
    setCurrentStep(0);
  };

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return <PersonalDetails onNext={nextStep} />;
      case 1:
        return <EmploymentDetails onNext={nextStep} onPrev={prevStep} />;
      case 2:
        return <LoanDetails onNext={nextStep} onPrev={prevStep} />;
      case 3:
        return <Documents onNext={nextStep} onPrev={prevStep} />;
      case 4:
        return <ApplicationSummary onPrev={prevStep} onReset={resetApplication} />;
      default:
        return <PersonalDetails onNext={nextStep} />;
    }
  };

  return (
    <LoanApplicationProvider>
      <div className="min-h-screen bg-gray-50">
        <Header />
        <Navigation currentStep={currentStep} onStepChange={setCurrentStep} />
        
        <main className="max-w-4xl mx-auto px-4 py-8">
          <div className="card mobile-card">
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                Loan Application
              </h1>
              <p className="text-gray-600">
                Complete all steps to submit your loan application
              </p>
            </div>
            
            {renderStep()}
          </div>
        </main>

        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#363636',
              color: '#fff',
            },
          }}
        />
      </div>
    </LoanApplicationProvider>
  );
};

export default App;