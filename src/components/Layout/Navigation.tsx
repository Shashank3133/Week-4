import React from 'react';

interface NavigationProps {
  currentStep: number;
  onStepChange: (step: number) => void;
}

export const Navigation: React.FC<NavigationProps> = ({ currentStep, onStepChange }) => {
  const steps = [
    { id: 0, title: 'Personal Details', icon: '👤' },
    { id: 1, title: 'Employment', icon: '💼' },
    { id: 2, title: 'Loan Details', icon: '💰' },
    { id: 3, title: 'Documents', icon: '📄' },
    { id: 4, title: 'Review', icon: '✅' }
  ];

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-10">
      <div className="max-w-4xl mx-auto px-4 py-4">
        <div className="step-indicator mobile-step">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-center space-x-3">
              <button
                onClick={() => onStepChange(step.id)}
                className={`step-dot ${
                  currentStep === step.id 
                    ? 'active' 
                    : currentStep > step.id 
                      ? 'completed' 
                      : ''
                }`}
                disabled={currentStep < step.id}
                aria-label={`Go to ${step.title}`}
              >
                {step.icon}
              </button>
              <div className="hidden md:block">
                <div className="text-sm font-medium text-gray-900">{step.title}</div>
                <div className="text-xs text-gray-500">
                  Step {step.id + 1} of {steps.length}
                </div>
              </div>
              {index < steps.length - 1 && (
                <div className={`hidden md:block w-16 h-0.5 ${
                  currentStep > step.id ? 'bg-primary-600' : 'bg-gray-300'
                }`}></div>
              )}
            </div>
          ))}
        </div>
      </div>
    </nav>
  );
};