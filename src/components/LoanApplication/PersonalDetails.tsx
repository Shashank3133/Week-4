import React, { useState } from 'react';
import { useLoanApplication } from '../../hooks/useLoanApplication';
import { getLoanTypeLabel } from '../../types/loanApplication';

interface PersonalDetailsProps {
  onNext: () => void;
}

export const PersonalDetails: React.FC<PersonalDetailsProps> = ({ onNext }) => {
  const { state, dispatch } = useLoanApplication();
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (!state.personalDetails.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }
    
    if (!state.personalDetails.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }
    
    if (!state.personalDetails.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(state.personalDetails.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    
    if (!state.personalDetails.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    }
    
    if (!state.personalDetails.dateOfBirth) {
      newErrors.dateOfBirth = 'Date of birth is required';
    }
    
    if (!state.personalDetails.address.street.trim()) {
      newErrors.street = 'Street address is required';
    }
    
    if (!state.personalDetails.address.city.trim()) {
      newErrors.city = 'City is required';
    }
    
    if (!state.personalDetails.address.state.trim()) {
      newErrors.state = 'State is required';
    }
    
    if (!state.personalDetails.address.postalCode.trim()) {
      newErrors.postalCode = 'Postal code is required';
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

  const updatePersonalDetails = (field: keyof typeof state.personalDetails, value: any) => {
    dispatch({
      type: 'UPDATE_PERSONAL_DETAILS',
      payload: { [field]: value }
    });
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="firstName" className="form-label">
            First Name *
          </label>
          <input
            type="text"
            id="firstName"
            value={state.personalDetails.firstName}
            onChange={(e) => updatePersonalDetails('firstName', e.target.value)}
            className={`form-input ${errors.firstName ? 'input-error' : ''}`}
            placeholder="Enter your first name"
          />
          {errors.firstName && (
            <p className="mt-1 text-sm text-red-600">{errors.firstName}</p>
          )}
        </div>

        <div>
          <label htmlFor="lastName" className="form-label">
            Last Name *
          </label>
          <input
            type="text"
            id="lastName"
            value={state.personalDetails.lastName}
            onChange={(e) => updatePersonalDetails('lastName', e.target.value)}
            className={`form-input ${errors.lastName ? 'input-error' : ''}`}
            placeholder="Enter your last name"
          />
          {errors.lastName && (
            <p className="mt-1 text-sm text-red-600">{errors.lastName}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="email" className="form-label">
            Email Address *
          </label>
          <input
            type="email"
            id="email"
            value={state.personalDetails.email}
            onChange={(e) => updatePersonalDetails('email', e.target.value)}
            className={`form-input ${errors.email ? 'input-error' : ''}`}
            placeholder="your.email@example.com"
          />
          {errors.email && (
            <p className="mt-1 text-sm text-red-600">{errors.email}</p>
          )}
        </div>

        <div>
          <label htmlFor="phone" className="form-label">
            Phone Number *
          </label>
          <input
            type="tel"
            id="phone"
            value={state.personalDetails.phone}
            onChange={(e) => updatePersonalDetails('phone', e.target.value)}
            className={`form-input ${errors.phone ? 'input-error' : ''}`}
            placeholder="+61 4XX XXX XXX"
          />
          {errors.phone && (
            <p className="mt-1 text-sm text-red-600">{errors.phone}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="dateOfBirth" className="form-label">
          Date of Birth *
        </label>
        <input
          type="date"
          id="dateOfBirth"
          value={state.personalDetails.dateOfBirth}
          onChange={(e) => updatePersonalDetails('dateOfBirth', e.target.value)}
          className={`form-input ${errors.dateOfBirth ? 'input-error' : ''}`}
        />
        {errors.dateOfBirth && (
          <p className="mt-1 text-sm text-red-600">{errors.dateOfBirth}</p>
        )}
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">Address</h3>
        
        <div>
          <label htmlFor="street" className="form-label">
            Street Address *
          </label>
          <input
            type="text"
            id="street"
            value={state.personalDetails.address.street}
            onChange={(e) => dispatch({
              type: 'UPDATE_PERSONAL_DETAILS',
              payload: { address: { ...state.personalDetails.address, street: e.target.value } }
            })}
            className={`form-input ${errors.street ? 'input-error' : ''}`}
            placeholder="123 Main Street"
          />
          {errors.street && (
            <p className="mt-1 text-sm text-red-600">{errors.street}</p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="city" className="form-label">
              City *
            </label>
            <input
              type="text"
              id="city"
              value={state.personalDetails.address.city}
              onChange={(e) => dispatch({
                type: 'UPDATE_PERSONAL_DETAILS',
                payload: { address: { ...state.personalDetails.address, city: e.target.value } }
              })}
              className={`form-input ${errors.city ? 'input-error' : ''}`}
              placeholder="Sydney"
            />
            {errors.city && (
              <p className="mt-1 text-sm text-red-600">{errors.city}</p>
            )}
          </div>

          <div>
            <label htmlFor="state" className="form-label">
              State *
            </label>
            <input
              type="text"
              id="state"
              value={state.personalDetails.address.state}
              onChange={(e) => dispatch({
                type: 'UPDATE_PERSONAL_DETAILS',
                payload: { address: { ...state.personalDetails.address, state: e.target.value } }
              })}
              className={`form-input ${errors.state ? 'input-error' : ''}`}
              placeholder="NSW"
            />
            {errors.state && (
              <p className="mt-1 text-sm text-red-600">{errors.state}</p>
            )}
          </div>

          <div>
            <label htmlFor="postalCode" className="form-label">
              Postal Code *
            </label>
            <input
              type="text"
              id="postalCode"
              value={state.personalDetails.address.postalCode}
              onChange={(e) => dispatch({
                type: 'UPDATE_PERSONAL_DETAILS',
                payload: { address: { ...state.personalDetails.address, postalCode: e.target.value } }
              })}
              className={`form-input ${errors.postalCode ? 'input-error' : ''}`}
              placeholder="2000"
            />
            {errors.postalCode && (
              <p className="mt-1 text-sm text-red-600">{errors.postalCode}</p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="country" className="form-label">
            Country
          </label>
          <input
            type="text"
            id="country"
            value={state.personalDetails.address.country}
            readOnly
            className="form-input bg-gray-100 cursor-not-allowed"
          />
        </div>
      </div>

      <div className="flex justify-between pt-6">
        <div className="text-sm text-gray-600">
          Step 1 of 5 - Personal Information
        </div>
        <button
          type="submit"
          className="btn-primary"
        >
          Continue to Employment Details
        </button>
      </div>
    </form>
  );
};