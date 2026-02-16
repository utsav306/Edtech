import { z } from 'zod';

// Base question schema (shared fields)
const baseQuestionSchema = z.object({
  id: z.string(),
  type: z.enum(['mcq', 'ordering', 'hotspot']),
  stem: z.string().min(1, 'Question stem is required'),
  position: z.number(),
  difficulty: z.enum(['easy', 'medium', 'hard']).optional(),
  bloomsLevel: z.string().optional(),
  learningObjective: z.string().optional(),
  tags: z.array(z.string()).optional()
});

// MCQ Option Schema
const mcqOptionSchema = z.object({
  id: z.string(),
  text: z.string().min(1, 'Option text is required'),
  isCorrect: z.boolean(),
  feedback: z.string().optional()
});

// MCQ Question Schema
const mcqQuestionSchema = baseQuestionSchema.extend({
  type: z.literal('mcq'),
  options: z.array(mcqOptionSchema)
    .min(2, 'At least 2 options are required')
    .refine(
      (options) => options.some(opt => opt.isCorrect),
      'At least one option must be marked as correct'
    )
});

// Ordering Item Schema
const orderingItemSchema = z.object({
  id: z.string(),
  text: z.string().min(1, 'Item text is required'),
  correctPosition: z.number()
});

// Ordering Question Schema
const orderingQuestionSchema = baseQuestionSchema.extend({
  type: z.literal('ordering'),
  items: z.array(orderingItemSchema)
    .min(2, 'At least 2 items are required')
});

// Hotspot Zone Schema
const hotspotZoneSchema = z.object({
  id: z.string(),
  x: z.number(),
  y: z.number(),
  width: z.number(),
  height: z.number(),
  label: z.string().min(1, 'Zone label is required')
});

// Hotspot Question Schema
const hotspotQuestionSchema = baseQuestionSchema.extend({
  type: z.literal('hotspot'),
  imageUrl: z.string().optional(),
  zones: z.array(hotspotZoneSchema)
    .min(1, 'At least 1 hotspot zone is required')
});

// Union of all question types
export const questionSchema = z.discriminatedUnion('type', [
  mcqQuestionSchema,
  orderingQuestionSchema,
  hotspotQuestionSchema
]);

// Formative mode refinements
export const formativeQuestionSchema = (question) => {
  const baseSchema = questionSchema.parse(question);
  
  // For MCQ in formative mode, all options must have feedback
  if (question.type === 'mcq') {
    return mcqQuestionSchema.extend({
      options: z.array(mcqOptionSchema.extend({
        feedback: z.string().min(1, 'Feedback is required for all options in formative mode')
      }))
        .min(2, 'At least 2 options are required')
        .refine(
          (options) => options.some(opt => opt.isCorrect),
          'At least one option must be marked as correct'
        )
    }).parse(question);
  }
  
  return baseSchema;
};

// Summative mode refinements
export const summativeQuestionSchema = (question) => {
  const baseSchema = questionSchema.parse(question);
  
  // For summative mode, learningObjective and bloomsLevel are required
  return baseQuestionSchema.extend({
    bloomsLevel: z.string().min(1, 'Bloom\'s level is required in summative mode'),
    learningObjective: z.string().min(1, 'Learning objective is required in summative mode')
  }).parse(question);
};

// Validation function that applies mode-specific rules
export const validateQuestion = (question, mode = 'formative') => {
  try {
    // First validate base structure
    questionSchema.parse(question);
    
    // Then apply mode-specific validation
    if (mode === 'formative') {
      formativeQuestionSchema(question);
    } else if (mode === 'summative') {
      summativeQuestionSchema(question);
    }
    
    return { isValid: true, errors: [] };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        isValid: false,
        errors: (error.errors || []).map(err => ({
          path: err.path.join('.'),
          message: err.message
        }))
      };
    }
    return { isValid: false, errors: [{ path: 'unknown', message: error.message }] };
  }
};

// Get field-specific errors
export const getFieldErrors = (question, mode, fieldPath) => {
  const validation = validateQuestion(question, mode);
  if (validation.isValid) return [];
  
  return validation.errors.filter(err => err.path.startsWith(fieldPath));
};

// Check if a specific field is valid
export const isFieldValid = (question, mode, fieldPath) => {
  const errors = getFieldErrors(question, mode, fieldPath);
  return errors.length === 0;
};
