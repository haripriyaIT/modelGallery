// src/data/models.js
// Centralized model metadata for the 5 actual trained ML models.

export const MODEL_CATEGORIES = [
  'All',
  'Classification',
  'NLP',
];

export const SORT_OPTIONS = [
  { label: 'Best Performance', value: 'performance_desc' },
  { label: 'Name A–Z', value: 'name_asc' },
  { label: 'Newest First', value: 'newest' },
];

const BREAST_CANCER_FEATURE_INPUTS = [
  { id: 'mean_radius', label: 'Mean Radius', type: 'number', step: 'any', placeholder: 'e.g. 14.1', required: true },
  { id: 'mean_texture', label: 'Mean Texture', type: 'number', step: 'any', placeholder: 'e.g. 19.3', required: true },
  { id: 'mean_perimeter', label: 'Mean Perimeter', type: 'number', step: 'any', placeholder: 'e.g. 92.0', required: true },
  { id: 'mean_area', label: 'Mean Area', type: 'number', step: 'any', placeholder: 'e.g. 654.9', required: true },
  { id: 'mean_smoothness', label: 'Mean Smoothness', type: 'number', step: 'any', placeholder: 'e.g. 0.096', required: true },
  { id: 'mean_compactness', label: 'Mean Compactness', type: 'number', step: 'any', placeholder: 'e.g. 0.104', required: true },
  { id: 'mean_concavity', label: 'Mean Concavity', type: 'number', step: 'any', placeholder: 'e.g. 0.089', required: true },
  { id: 'mean_concave_points', label: 'Mean Concave Points', type: 'number', step: 'any', placeholder: 'e.g. 0.049', required: true },
  { id: 'mean_symmetry', label: 'Mean Symmetry', type: 'number', step: 'any', placeholder: 'e.g. 0.181', required: true },
  { id: 'mean_fractal_dimension', label: 'Mean Fractal Dimension', type: 'number', step: 'any', placeholder: 'e.g. 0.063', required: true },
  { id: 'radius_error', label: 'Radius Error', type: 'number', step: 'any', placeholder: 'e.g. 0.405', required: true },
  { id: 'texture_error', label: 'Texture Error', type: 'number', step: 'any', placeholder: 'e.g. 1.217', required: true },
  { id: 'perimeter_error', label: 'Perimeter Error', type: 'number', step: 'any', placeholder: 'e.g. 2.866', required: true },
  { id: 'area_error', label: 'Area Error', type: 'number', step: 'any', placeholder: 'e.g. 40.34', required: true },
  { id: 'smoothness_error', label: 'Smoothness Error', type: 'number', step: 'any', placeholder: 'e.g. 0.007', required: true },
  { id: 'compactness_error', label: 'Compactness Error', type: 'number', step: 'any', placeholder: 'e.g. 0.025', required: true },
  { id: 'concavity_error', label: 'Concavity Error', type: 'number', step: 'any', placeholder: 'e.g. 0.032', required: true },
  { id: 'concave_points_error', label: 'Concave Points Error', type: 'number', step: 'any', placeholder: 'e.g. 0.012', required: true },
  { id: 'symmetry_error', label: 'Symmetry Error', type: 'number', step: 'any', placeholder: 'e.g. 0.021', required: true },
  { id: 'fractal_dimension_error', label: 'Fractal Dimension Error', type: 'number', step: 'any', placeholder: 'e.g. 0.004', required: true },
  { id: 'worst_radius', label: 'Worst Radius', type: 'number', step: 'any', placeholder: 'e.g. 16.27', required: true },
  { id: 'worst_texture', label: 'Worst Texture', type: 'number', step: 'any', placeholder: 'e.g. 25.68', required: true },
  { id: 'worst_perimeter', label: 'Worst Perimeter', type: 'number', step: 'any', placeholder: 'e.g. 107.26', required: true },
  { id: 'worst_area', label: 'Worst Area', type: 'number', step: 'any', placeholder: 'e.g. 880.58', required: true },
  { id: 'worst_smoothness', label: 'Worst Smoothness', type: 'number', step: 'any', placeholder: 'e.g. 0.132', required: true },
  { id: 'worst_compactness', label: 'Worst Compactness', type: 'number', step: 'any', placeholder: 'e.g. 0.254', required: true },
  { id: 'worst_concavity', label: 'Worst Concavity', type: 'number', step: 'any', placeholder: 'e.g. 0.272', required: true },
  { id: 'worst_concave_points', label: 'Worst Concave Points', type: 'number', step: 'any', placeholder: 'e.g. 0.115', required: true },
  { id: 'worst_symmetry', label: 'Worst Symmetry', type: 'number', step: 'any', placeholder: 'e.g. 0.290', required: true },
  { id: 'worst_fractal_dimension', label: 'Worst Fractal Dimension', type: 'number', step: 'any', placeholder: 'e.g. 0.084', required: true },
];

export const models = [
  // ─────────────────────────────────────────────
  //  1. Breast Cancer Prediction
  // ─────────────────────────────────────────────
  {
    id: 'breast-cancer',
    name: 'Breast Cancer Prediction',
    shortDescription: 'Classify breast mass measurements as Malignant or Benign using 30 diagnostic features.',
    fullDescription:
      'This model uses the Breast Cancer Wisconsin dataset to predict whether a tumor is Malignant or Benign. It analyzes 30 medical features and uses StandardScaler to prepare the data. An SVM algorithm with GridSearchCV is used to find the best model configuration, helping the model make more accurate predictions.',
    algorithm: 'SVM (GridSearchCV) + StandardScaler',
    category: 'Classification',
    performanceLabel: 'Accuracy',
    performanceScore: 97,
    tags: ['Healthcare', 'Binary Classification', 'Wisconsin Dataset'],
    addedDate: '2024-11-01',
    metrics: {
      type: 'pending',
    },
    inputs: BREAST_CANCER_FEATURE_INPUTS,
    predictionConfig: {
      outputLabel: 'Diagnosis',
      outputType: 'probability',
      positiveLabel: 'Malignant',
      negativeLabel: 'Benign',
      threshold: 0.5,
      explanation: 'Predicts Malignant or Benign from the 30 standardized diagnostic measurements.',
    },
  },

  // ─────────────────────────────────────────────
  //  2. Casting Defect Detection
  // ─────────────────────────────────────────────
  {
    id: 'casting-defect',
    name: 'Casting Defect Detection',
    shortDescription: 'Detect manufacturing surface defects in industrial casting inspection.',
    fullDescription:
      'A trained classification model for identifying defective vs. non-defective industrial metal castings.',
    algorithm: 'Trained Defect Classifier',
    category: 'Classification',
    performanceLabel: 'Accuracy (Pending)',
    performanceScore: 0,
    tags: ['Manufacturing', 'Quality Inspection', 'Classification'],
    addedDate: '2024-11-02',
    metrics: {
      type: 'pending',
    },
    inputs: [],
    predictionConfig: {
      outputLabel: 'Inspection Result',
      outputType: 'probability',
      positiveLabel: 'Defective',
      negativeLabel: 'OK',
      threshold: 0.5,
      explanation: 'Classifies whether a casting sample exhibits a manufacturing defect.',
    },
  },

  // ─────────────────────────────────────────────
  //  3. Email Spam Detection
  // ─────────────────────────────────────────────
  {
    id: 'spam-detection',
    name: 'Email Spam Detection',
    shortDescription: 'Automatically classify email messages as spam or legitimate (ham).',
    fullDescription:
      'An NLP-powered binary classifier that analyzes email text to distinguish spam from legitimate messages.',
    algorithm: 'Naïve Bayes + TF-IDF',
    category: 'NLP',
    performanceLabel: 'F1 Score (Pending)',
    performanceScore: 0,
    tags: ['NLP', 'Text Classification', 'Email Security'],
    addedDate: '2024-11-03',
    metrics: {
      type: 'pending',
    },
    inputs: [
      {
        id: 'message',
        label: 'Email Text',
        type: 'textarea',
        placeholder: 'Paste or type an email message here to check if it is spam...',
        required: true,
        maxLength: 5000,
      },
    ],
    predictionConfig: {
      outputLabel: 'Classification',
      outputType: 'probability',
      positiveLabel: 'Spam',
      negativeLabel: 'Legitimate (Ham)',
      threshold: 0.5,
      explanation: 'Analyzes email text patterns to determine whether the message is spam.',
    },
  },

  // ─────────────────────────────────────────────
  //  4. Handwritten Number Prediction
  // ─────────────────────────────────────────────
  {
    id: 'handwritten-number',
    name: 'Handwritten Number Prediction',
    shortDescription: 'Recognize handwritten digits (0–9) from digit image or pixel input.',
    fullDescription:
      'A multi-class digit recognition model trained to classify handwritten numbers from 0 through 9.',
    algorithm: 'Trained Digit Classifier',
    category: 'Classification',
    performanceLabel: 'Accuracy (Pending)',
    performanceScore: 0,
    tags: ['Computer Vision', 'Multi-class', 'Digit Recognition'],
    addedDate: '2024-11-04',
    metrics: {
      type: 'pending',
    },
    inputs: [],
    predictionConfig: {
      outputLabel: 'Predicted Digit',
      outputType: 'multiclass',
      classes: [],
      explanation: 'Classifies handwritten digit input into digits 0 through 9.',
    },
  },

  // ─────────────────────────────────────────────
  //  5. Phishing Website Detection
  // ─────────────────────────────────────────────
  {
    id: 'phishing-detection',
    name: 'Phishing Website Detection',
    shortDescription: 'Detect whether a website URL is legitimate or a phishing attempt.',
    fullDescription:
      'A cybersecurity classification model trained to identify phishing websites.',
    algorithm: 'Trained Phishing Classifier',
    category: 'Classification',
    performanceLabel: 'Accuracy (Pending)',
    performanceScore: 0,
    tags: ['Cybersecurity', 'URL Analysis', 'Classification'],
    addedDate: '2024-11-05',
    metrics: {
      type: 'pending',
    },
    inputs: [
      {
        id: 'url',
        label: 'Website URL',
        type: 'textarea',
        placeholder: 'Enter website URL (e.g. https://example.com)',
        required: true,
        maxLength: 2048,
      },
    ],
    predictionConfig: {
      outputLabel: 'Security Verdict',
      outputType: 'probability',
      positiveLabel: 'Phishing',
      negativeLabel: 'Legitimate',
      threshold: 0.5,
      explanation: 'Evaluates website characteristics to detect phishing attempts.',
    },
  },
];

export function getModelById(id) {
  return models.find((m) => m.id === id) ?? null;
}
