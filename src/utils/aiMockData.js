// Mock AI-generated question data for various topics
export const aiMockData = {
  'linear programming': {
    type: 'mcq',
    stem: 'Which of the following is a key characteristic of a linear programming problem?',
    options: [
      {
        id: crypto.randomUUID(),
        text: 'The objective function and constraints must be linear',
        isCorrect: true,
        feedback: 'Correct! Linear programming requires both the objective function and all constraints to be linear equations or inequalities.'
      },
      {
        id: crypto.randomUUID(),
        text: 'The problem must have exactly two variables',
        isCorrect: false,
        feedback: 'Incorrect. Linear programming problems can have any number of variables, not just two.'
      },
      {
        id: crypto.randomUUID(),
        text: 'The solution must always be an integer',
        isCorrect: false,
        feedback: 'Incorrect. Linear programming solutions can be real numbers. Integer programming is a separate variant.'
      },
      {
        id: crypto.randomUUID(),
        text: 'The feasible region must be unbounded',
        isCorrect: false,
        feedback: 'Incorrect. The feasible region can be either bounded or unbounded in linear programming.'
      }
    ],
    difficulty: 'medium',
    bloomsLevel: 'understand',
    learningObjective: 'Students will be able to identify the fundamental characteristics of linear programming problems.',
    tags: ['optimization', 'mathematics', 'operations research']
  },
  
  'photosynthesis': {
    type: 'ordering',
    stem: 'Arrange the following steps of photosynthesis in the correct order:',
    items: [
      { id: crypto.randomUUID(), text: 'Light energy is absorbed by chlorophyll', correctPosition: 0 },
      { id: crypto.randomUUID(), text: 'Water molecules are split into hydrogen and oxygen', correctPosition: 1 },
      { id: crypto.randomUUID(), text: 'ATP and NADPH are produced in the light reactions', correctPosition: 2 },
      { id: crypto.randomUUID(), text: 'Carbon dioxide is fixed in the Calvin cycle', correctPosition: 3 },
      { id: crypto.randomUUID(), text: 'Glucose is synthesized from carbon compounds', correctPosition: 4 }
    ],
    difficulty: 'medium',
    bloomsLevel: 'understand',
    learningObjective: 'Students will be able to sequence the major steps of photosynthesis in the correct order.',
    tags: ['biology', 'plants', 'cellular processes']
  },
  
  'cell structure': {
    type: 'hotspot',
    stem: 'Click on the mitochondria in the cell diagram below:',
    imageUrl: 'placeholder',
    zones: [
      {
        id: crypto.randomUUID(),
        x: 45,
        y: 35,
        width: 15,
        height: 12,
        label: 'Mitochondria'
      }
    ],
    difficulty: 'easy',
    bloomsLevel: 'remember',
    learningObjective: 'Students will be able to identify the mitochondria in a cell diagram.',
    tags: ['biology', 'cell biology', 'organelles']
  },
  
  'world war ii': {
    type: 'mcq',
    stem: 'What was the primary reason for the United States entering World War II?',
    options: [
      {
        id: crypto.randomUUID(),
        text: 'The attack on Pearl Harbor by Japan',
        isCorrect: true,
        feedback: 'Correct! The Japanese attack on Pearl Harbor on December 7, 1941, led to the U.S. declaring war on Japan.'
      },
      {
        id: crypto.randomUUID(),
        text: 'The invasion of Poland by Germany',
        isCorrect: false,
        feedback: 'Incorrect. While this started WWII in Europe (1939), the U.S. did not enter the war at this time.'
      },
      {
        id: crypto.randomUUID(),
        text: 'The fall of France to Nazi Germany',
        isCorrect: false,
        feedback: 'Incorrect. This occurred in 1940, but the U.S. remained neutral until Pearl Harbor.'
      },
      {
        id: crypto.randomUUID(),
        text: 'The Battle of Britain',
        isCorrect: false,
        feedback: 'Incorrect. The Battle of Britain (1940) involved the UK and Germany, not the United States.'
      }
    ],
    difficulty: 'easy',
    bloomsLevel: 'remember',
    learningObjective: 'Students will be able to identify the key event that led to U.S. involvement in World War II.',
    tags: ['history', 'world war ii', 'united states']
  },
  
  'python functions': {
    type: 'mcq',
    stem: 'What will be the output of the following Python code?\n\ndef multiply(a, b=2):\n    return a * b\n\nprint(multiply(5))',
    options: [
      {
        id: crypto.randomUUID(),
        text: '10',
        isCorrect: true,
        feedback: 'Correct! The function uses the default value b=2, so 5 * 2 = 10.'
      },
      {
        id: crypto.randomUUID(),
        text: '5',
        isCorrect: false,
        feedback: 'Incorrect. The function multiplies the input by the default parameter value.'
      },
      {
        id: crypto.randomUUID(),
        text: 'Error: missing required argument',
        isCorrect: false,
        feedback: 'Incorrect. The parameter b has a default value, so it\'s optional.'
      },
      {
        id: crypto.randomUUID(),
        text: 'None',
        isCorrect: false,
        feedback: 'Incorrect. The function returns a value, not None.'
      }
    ],
    difficulty: 'medium',
    bloomsLevel: 'apply',
    learningObjective: 'Students will be able to predict the output of Python functions with default parameters.',
    tags: ['programming', 'python', 'functions']
  },
  
  'chemical reactions': {
    type: 'ordering',
    stem: 'Arrange the steps of a chemical reaction in the correct sequence:',
    items: [
      { id: crypto.randomUUID(), text: 'Reactants approach each other', correctPosition: 0 },
      { id: crypto.randomUUID(), text: 'Activation energy is overcome', correctPosition: 1 },
      { id: crypto.randomUUID(), text: 'Bonds in reactants break', correctPosition: 2 },
      { id: crypto.randomUUID(), text: 'New bonds form in products', correctPosition: 3 },
      { id: crypto.randomUUID(), text: 'Energy is released or absorbed', correctPosition: 4 }
    ],
    difficulty: 'medium',
    bloomsLevel: 'understand',
    learningObjective: 'Students will be able to describe the sequence of events in a chemical reaction.',
    tags: ['chemistry', 'reactions', 'kinetics']
  }
};

// Get AI suggestion for a topic
export const getAiSuggestion = (topic) => {
  const normalizedTopic = topic.toLowerCase().trim();
  
  // Try exact match first
  if (aiMockData[normalizedTopic]) {
    return aiMockData[normalizedTopic];
  }
  
  // Try partial match
  const matchingKey = Object.keys(aiMockData).find(key => 
    key.includes(normalizedTopic) || normalizedTopic.includes(key)
  );
  
  if (matchingKey) {
    return aiMockData[matchingKey];
  }
  
  // Return a generic MCQ if no match
  return {
    type: 'mcq',
    stem: `What is the main concept related to "${topic}"?`,
    options: [
      {
        id: crypto.randomUUID(),
        text: 'Option A - Replace with correct answer',
        isCorrect: true,
        feedback: 'Correct! This is the right answer.'
      },
      {
        id: crypto.randomUUID(),
        text: 'Option B - Replace with distractor',
        isCorrect: false,
        feedback: 'Incorrect. Consider reviewing the key concepts.'
      },
      {
        id: crypto.randomUUID(),
        text: 'Option C - Replace with distractor',
        isCorrect: false,
        feedback: 'Incorrect. This is not the main concept.'
      }
    ],
    difficulty: 'medium',
    bloomsLevel: 'understand',
    learningObjective: `Students will understand the key concepts of ${topic}.`,
    tags: [topic.toLowerCase()]
  };
};

// Get list of available topics
export const getAvailableTopics = () => Object.keys(aiMockData);
