import React, { useState } from 'react';
import { useLoanApplication } from '../../hooks/useLoanApplication';
import { Document } from '../../types/loanApplication';

interface DocumentsProps {
  onNext: () => void;
  onPrev: () => void;
}

export const Documents: React.FC<DocumentsProps> = ({ onNext, onPrev }) => {
  const { state, dispatch } = useLoanApplication();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [dragActive, setDragActive] = useState(false);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    // Check if required documents are uploaded
    const requiredTypes = ['identification', 'income-proof'];
    const uploadedTypes = state.documents.map(doc => doc.type);
    
    requiredTypes.forEach(type => {
      if (!uploadedTypes.includes(type)) {
        newErrors[type] = `Please upload a ${type.replace('-', ' ')} document`;
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (validateForm()) {
      onNext();
    }
  };

  const handleFileUpload = (files: FileList | null, documentType: Document['type']) => {
    if (!files || files.length === 0) return;

    const file = files[0];
    
    // Validate file type
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
    if (!allowedTypes.includes(file.type)) {
      setErrors(prev => ({ 
        ...prev, 
        [documentType]: 'Please upload a PDF, JPG, or PNG file' 
      }));
      return;
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      setErrors(prev => ({ 
        ...prev, 
        [documentType]: 'File size must be less than 5MB' 
      }));
      return;
    }

    // Remove existing document of the same type
    const filteredDocuments = state.documents.filter(doc => doc.type !== documentType);
    
    // Create new document
    const newDocument: Document = {
      id: Date.now().toString(),
      name: file.name,
      file: file,
      type: documentType
    };

    dispatch({
      type: 'ADD_DOCUMENT',
      payload: newDocument
    });

    // Clear error for this document type
    if (errors[documentType]) {
      setErrors(prev => ({ ...prev, [documentType]: '' }));
    }
  };

  const handleDrag = (e: React.DragEvent, isActive: boolean) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(isActive);
  };

  const handleDrop = (e: React.DragEvent, documentType: Document['type']) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files, documentType);
    }
  };

  const removeDocument = (documentId: string) => {
    dispatch({
      type: 'REMOVE_DOCUMENT',
      payload: documentId
    });
  };

  const getDocumentIcon = (fileName: string): string => {
    const extension = fileName.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'pdf':
        return '📄';
      case 'jpg':
      case 'jpeg':
      case 'png':
        return '🖼️';
      default:
        return '📎';
    }
  };

  const getDocumentName = (type: Document['type']): string => {
    const names: Record<Document['type'], string> = {
      'identification': 'Identification Document',
      'income-proof': 'Income Proof',
      'employment-proof': 'Employment Proof',
      'other': 'Additional Document'
    };
    return names[type];
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Document Upload</h2>
        <p className="text-gray-600 mb-6">
          Upload the required documents to complete your loan application.
        </p>
      </div>

      {/* Required Documents */}
      <div className="space-y-6">
        {/* Identification Document */}
        <div>
          <label className="form-label">Identification Document *</label>
          <div
            className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
              dragActive ? 'border-primary-500 bg-primary-50' : 'border-gray-300 hover:border-gray-400'
            }`}
            onDragEnter={(e) => handleDrag(e, true)}
            onDragLeave={(e) => handleDrag(e, false)}
            onDragOver={(e) => handleDrag(e, true)}
            onDrop={(e) => handleDrop(e, 'identification')}
          >
            <div className="space-y-4">
              <div className="text-4xl">📁</div>
              <div>
                <p className="text-sm text-gray-600">
                  Drag and drop your identification document here, or{' '}
                  <span className="text-primary-600 font-medium">browse</span>
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Acceptable formats: PDF, JPG, PNG (max 5MB)
                </p>
              </div>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => handleFileUpload(e.target.files, 'identification')}
                className="hidden"
                id="identification-upload"
              />
              <label
                htmlFor="identification-upload"
                className="btn-primary inline-block cursor-pointer"
              >
                Choose File
              </label>
            </div>
          </div>
          {errors.identification && (
            <p className="mt-2 text-sm text-red-600">{errors.identification}</p>
          )}
          
          {/* Uploaded Identification */}
          {state.documents.find(doc => doc.type === 'identification') && (
            <div className="mt-4 flex items-center justify-between bg-green-50 border border-green-200 rounded-lg p-3">
              <div className="flex items-center space-x-3">
                <span className="text-lg">
                  {getDocumentIcon(state.documents.find(doc => doc.type === 'identification')!.name)}
                </span>
                <div>
                  <p className="text-sm font-medium text-green-900">
                    {state.documents.find(doc => doc.type === 'identification')!.name}
                  </p>
                  <p className="text-xs text-green-600">Identification Document</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => removeDocument(state.documents.find(doc => doc.type === 'identification')!.id)}
                className="text-red-600 hover:text-red-800"
              >
                Remove
              </button>
            </div>
          )}
        </div>

        {/* Income Proof */}
        <div>
          <label className="form-label">Income Proof *</label>
          <div
            className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
              dragActive ? 'border-primary-500 bg-primary-50' : 'border-gray-300 hover:border-gray-400'
            }`}
            onDragEnter={(e) => handleDrag(e, true)}
            onDragLeave={(e) => handleDrag(e, false)}
            onDragOver={(e) => handleDrag(e, true)}
            onDrop={(e) => handleDrop(e, 'income-proof')}
          >
            <div className="space-y-4">
              <div className="text-4xl">💰</div>
              <div>
                <p className="text-sm text-gray-600">
                  Drag and drop your income proof here, or{' '}
                  <span className="text-primary-600 font-medium">browse</span>
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Acceptable formats: PDF, JPG, PNG (max 5MB)
                </p>
              </div>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => handleFileUpload(e.target.files, 'income-proof')}
                className="hidden"
                id="income-proof-upload"
              />
              <label
                htmlFor="income-proof-upload"
                className="btn-primary inline-block cursor-pointer"
              >
                Choose File
              </label>
            </div>
          </div>
          {errors['income-proof'] && (
            <p className="mt-2 text-sm text-red-600">{errors['income-proof']}</p>
          )}
          
          {/* Uploaded Income Proof */}
          {state.documents.find(doc => doc.type === 'income-proof') && (
            <div className="mt-4 flex items-center justify-between bg-green-50 border border-green-200 rounded-lg p-3">
              <div className="flex items-center space-x-3">
                <span className="text-lg">
                  {getDocumentIcon(state.documents.find(doc => doc.type === 'income-proof')!.name)}
                </span>
                <div>
                  <p className="text-sm font-medium text-green-900">
                    {state.documents.find(doc => doc.type === 'income-proof')!.name}
                  </p>
                  <p className="text-xs text-green-600">Income Proof</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => removeDocument(state.documents.find(doc => doc.type === 'income-proof')!.id)}
                className="text-red-600 hover:text-red-800"
              >
                Remove
              </button>
            </div>
          )}
        </div>

        {/* Employment Proof (Optional) */}
        <div>
          <label className="form-label">Employment Proof (Optional)</label>
          <div
            className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
              dragActive ? 'border-primary-500 bg-primary-50' : 'border-gray-300 hover:border-gray-400'
            }`}
            onDragEnter={(e) => handleDrag(e, true)}
            onDragLeave={(e) => handleDrag(e, false)}
            onDragOver={(e) => handleDrag(e, true)}
            onDrop={(e) => handleDrop(e, 'employment-proof')}
          >
            <div className="space-y-4">
              <div className="text-4xl">💼</div>
              <div>
                <p className="text-sm text-gray-600">
                  Drag and drop your employment proof here, or{' '}
                  <span className="text-primary-600 font-medium">browse</span>
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Acceptable formats: PDF, JPG, PNG (max 5MB)
                </p>
              </div>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => handleFileUpload(e.target.files, 'employment-proof')}
                className="hidden"
                id="employment-proof-upload"
              />
              <label
                htmlFor="employment-proof-upload"
                className="btn-primary inline-block cursor-pointer"
              >
                Choose File
              </label>
            </div>
          </div>
          
          {/* Uploaded Employment Proof */}
          {state.documents.find(doc => doc.type === 'employment-proof') && (
            <div className="mt-4 flex items-center justify-between bg-green-50 border border-green-200 rounded-lg p-3">
              <div className="flex items-center space-x-3">
                <span className="text-lg">
                  {getDocumentIcon(state.documents.find(doc => doc.type === 'employment-proof')!.name)}
                </span>
                <div>
                  <p className="text-sm font-medium text-green-900">
                    {state.documents.find(doc => doc.type === 'employment-proof')!.name}
                  </p>
                  <p className="text-xs text-green-600">Employment Proof</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => removeDocument(state.documents.find(doc => doc.type === 'employment-proof')!.id)}
                className="text-red-600 hover:text-red-800"
              >
                Remove
              </button>
            </div>
          )}
        </div>

        {/* Additional Documents */}
        <div>
          <label className="form-label">Additional Documents (Optional)</label>
          <div
            className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
              dragActive ? 'border-primary-500 bg-primary-50' : 'border-gray-300 hover:border-gray-400'
            }`}
            onDragEnter={(e) => handleDrag(e, true)}
            onDragLeave={(e) => handleDrag(e, false)}
            onDragOver={(e) => handleDrag(e, true)}
            onDrop={(e) => handleDrop(e, 'other')}
          >
            <div className="space-y-4">
              <div className="text-4xl">📎</div>
              <div>
                <p className="text-sm text-gray-600">
                  Drag and drop additional documents here, or{' '}
                  <span className="text-primary-600 font-medium">browse</span>
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Acceptable formats: PDF, JPG, PNG (max 5MB)
                </p>
              </div>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => handleFileUpload(e.target.files, 'other')}
                className="hidden"
                id="additional-upload"
              />
              <label
                htmlFor="additional-upload"
                className="btn-primary inline-block cursor-pointer"
              >
                Choose File
              </label>
            </div>
          </div>
          
          {/* Uploaded Additional Documents */}
          {state.documents.filter(doc => doc.type === 'other').map((doc) => (
            <div key={doc.id} className="mt-4 flex items-center justify-between bg-green-50 border border-green-200 rounded-lg p-3">
              <div className="flex items-center space-x-3">
                <span className="text-lg">{getDocumentIcon(doc.name)}</span>
                <div>
                  <p className="text-sm font-medium text-green-900">{doc.name}</p>
                  <p className="text-xs text-green-600">Additional Document</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => removeDocument(doc.id)}
                className="text-red-600 hover:text-red-800"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Summary of Uploaded Documents */}
      {state.documents.length > 0 && (
        <div className="bg-gray-50 rounded-lg p-4">
          <h3 className="text-sm font-medium text-gray-900 mb-2">Uploaded Documents</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
            {state.documents.map((doc) => (
              <div key={doc.id} className="flex items-center justify-between bg-white rounded p-2">
                <div className="flex items-center space-x-2">
                  <span>{getDocumentIcon(doc.name)}</span>
                  <span className="text-gray-700">{doc.name}</span>
                </div>
                <span className="text-xs text-gray-500">{getDocumentName(doc.type)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex justify-between pt-6">
        <button
          type="button"
          onClick={onPrev}
          className="btn-secondary"
        >
          ← Back to Loan Details
        </button>
        <button
          type="submit"
          className="btn-primary"
        >
          Continue to Review
        </button>
      </div>
    </form>
  );
};