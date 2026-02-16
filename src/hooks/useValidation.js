import { useMemo } from 'react';
import { validateQuestion } from '../utils/validationSchemas';
import { useAssessmentInfo } from '../store/assessmentStore.jsx';

/**
 * Custom hook for validating questions based on assessment mode
 * @param {Object} question - The question object to validate
 * @returns {Object} - { isValid, errors, getFieldErrors, isFieldValid }
 */
export function useValidation(question) {
  const assessment = useAssessmentInfo();
  
  const validation = useMemo(() => {
    if (!question) {
      return { isValid: true, errors: [] };
    }
    
    return validateQuestion(question, assessment.mode);
  }, [question, assessment.mode]);

  const getFieldErrors = (fieldPath) => {
    if (validation.isValid) return [];
    return validation.errors.filter(err => err.path.startsWith(fieldPath));
  };

  const isFieldValid = (fieldPath) => {
    return getFieldErrors(fieldPath).length === 0;
  };

  return {
    isValid: validation.isValid,
    errors: validation.errors,
    getFieldErrors,
    isFieldValid
  };
}
