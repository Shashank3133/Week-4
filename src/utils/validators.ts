export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePhone = (phone: string): boolean => {
  // Remove all non-digit characters
  const digits = phone.replace(/\D/g, '');
  
  // Check if it's a valid Australian phone number (10 digits starting with 0)
  return digits.length === 10 && digits.startsWith('0');
};

export const validateABN = (abn: string): boolean => {
  // Remove all non-digit characters
  const digits = abn.replace(/\D/g, '');
  
  // ABN should be 11 digits
  return digits.length === 11;
};

export const validateLoanAmount = (amount: number): boolean => {
  return amount >= 1000 && amount <= 1000000;
};

export const validateLoanTerm = (term: number): boolean => {
  return term >= 6 && term <= 120;
};

export const validateInterestRate = (rate: number): boolean => {
  return rate > 0 && rate <= 30;
};

export const validateFileSize = (file: File, maxSizeMB: number = 5): boolean => {
  const maxSizeBytes = maxSizeMB * 1024 * 1024;
  return file.size <= maxSizeBytes;
};

export const validateFileType = (file: File, allowedTypes: string[]): boolean => {
  return allowedTypes.includes(file.type);
};