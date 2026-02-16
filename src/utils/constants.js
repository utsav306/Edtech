/**
 * Application-wide constants for the Assessment Authoring Interface
 */

export const BLOOM_LEVELS = [
  { value: 'remember', label: 'Remember', description: 'Recall facts and basic concepts' },
  { value: 'understand', label: 'Understand', description: 'Explain ideas or concepts' },
  { value: 'apply', label: 'Apply', description: 'Use information in new situations' },
  { value: 'analyze', label: 'Analyze', description: 'Draw connections among ideas' },
  { value: 'evaluate', label: 'Evaluate', description: 'Justify a decision or course of action' },
  { value: 'create', label: 'Create', description: 'Produce new or original work' }
];

export const DIFFICULTY_LEVELS = [
  { value: 'easy', label: 'Easy', color: 'text-green-400' },
  { value: 'medium', label: 'Medium', color: 'text-yellow-400' },
  { value: 'hard', label: 'Hard', color: 'text-red-400' }
];

export const QUESTION_TYPES = [
  { 
    value: 'mcq', 
    label: 'Multiple Choice', 
    icon: '☑️',
    description: 'Single or multiple correct answers from a list of options'
  },
  { 
    value: 'ordering', 
    label: 'Ordering', 
    icon: '🔢',
    description: 'Arrange items in the correct sequence'
  },
  { 
    value: 'hotspot', 
    label: 'Hotspot', 
    icon: '🎯',
    description: 'Click correct areas on an image'
  }
];

export const ASSESSMENT_MODES = [
  { 
    value: 'formative', 
    label: 'Formative',
    description: 'For learning and practice — requires option-specific feedback',
    color: 'text-blue-400'
  },
  { 
    value: 'summative', 
    label: 'Summative',
    description: 'For grading and evaluation — requires learning objectives',
    color: 'text-purple-400'
  }
];

// Default templates for new questions
export const DEFAULT_QUESTION_TEMPLATES = {
  mcq: {
    stem: '',
    options: [
      { id: crypto.randomUUID(), text: '', isCorrect: false, feedback: '' },
      { id: crypto.randomUUID(), text: '', isCorrect: false, feedback: '' }
    ],
    difficulty: 'medium',
    bloomsLevel: 'understand',
    learningObjective: '',
    tags: []
  },
  ordering: {
    stem: '',
    items: [
      { id: crypto.randomUUID(), text: '', correctPosition: 0 },
      { id: crypto.randomUUID(), text: '', correctPosition: 1 }
    ],
    difficulty: 'medium',
    bloomsLevel: 'understand',
    learningObjective: '',
    tags: []
  },
  hotspot: {
    stem: '',
    imageUrl: '/placeholder-image.png',
    zones: [],
    difficulty: 'medium',
    bloomsLevel: 'apply',
    learningObjective: '',
    tags: []
  }
};

// Validation messages
export const VALIDATION_MESSAGES = {
  REQUIRED_FIELD: 'This field is required',
  MIN_OPTIONS: 'At least 2 options are required',
  NO_CORRECT_ANSWER: 'At least one option must be marked as correct',
  FEEDBACK_REQUIRED: 'Feedback is required for formative assessments',
  LEARNING_OBJECTIVE_REQUIRED: 'Learning objective is required for summative assessments',
  BLOOMS_REQUIRED: "Bloom's level is required for summative assessments",
  MIN_ITEMS: 'At least 2 items are required',
  MIN_ZONES: 'At least 1 zone is required'
};
