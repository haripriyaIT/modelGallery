// src/data/models.js
// All model data is centralized here, separate from UI components.
// In production, this would be fetched from a FastAPI REST backend.

export const MODEL_CATEGORIES = [
  'All',
  'Classification',
  'Regression',
  'NLP',
];

export const SORT_OPTIONS = [
  { label: 'Best Performance', value: 'performance_desc' },
  { label: 'Name A–Z', value: 'name_asc' },
  { label: 'Newest First', value: 'newest' },
];

export const models = [
  // ─────────────────────────────────────────────
  //  1. Customer Churn Prediction
  // ─────────────────────────────────────────────
  {
    id: 'customer-churn',
    name: 'Customer Churn Prediction',
    shortDescription: 'Predict which customers are likely to cancel their subscription using behavioral and demographic signals.',
    fullDescription:
      'A binary classification model trained on a telecom customer dataset. It identifies at-risk customers before they churn so the business can take proactive retention actions.',
    algorithm: 'Random Forest',
    category: 'Classification',
    performanceLabel: 'Accuracy',
    performanceScore: 91.4,
    tags: ['Customer Analytics', 'Business', 'Binary Classification'],
    addedDate: '2024-10-01',
    metrics: {
      type: 'classification',
      accuracy: 91.4,
      precision: 89.7,
      recall: 88.3,
      f1Score: 89.0,
      rocAuc: 95.2,
      confusionMatrix: {
        TP: 412,
        FP: 48,
        FN: 61,
        TN: 879,
      },
    },
    inputs: [
      { id: 'tenure', label: 'Customer Tenure (months)', type: 'number', min: 0, max: 72, step: 1, placeholder: 'e.g. 24', required: true },
      { id: 'monthly_charges', label: 'Monthly Charges ($)', type: 'number', min: 0, max: 150, step: 0.5, placeholder: 'e.g. 65.50', required: true },
      { id: 'total_charges', label: 'Total Charges ($)', type: 'number', min: 0, max: 8000, step: 1, placeholder: 'e.g. 1570', required: true },
      {
        id: 'contract',
        label: 'Contract Type',
        type: 'select',
        options: ['Month-to-month', 'One year', 'Two year'],
        required: true,
      },
      {
        id: 'internet_service',
        label: 'Internet Service',
        type: 'select',
        options: ['DSL', 'Fiber optic', 'No'],
        required: true,
      },
      {
        id: 'payment_method',
        label: 'Payment Method',
        type: 'select',
        options: ['Electronic check', 'Mailed check', 'Bank transfer', 'Credit card'],
        required: true,
      },
      { id: 'num_products', label: 'Number of Products', type: 'slider', min: 1, max: 8, step: 1, defaultValue: 2 },
      {
        id: 'tech_support',
        label: 'Tech Support',
        type: 'select',
        options: ['Yes', 'No'],
        required: true,
      },
    ],
    sampleValues: {
      tenure: 24,
      monthly_charges: 68.5,
      total_charges: 1644,
      contract: 'One year',
      internet_service: 'Fiber optic',
      payment_method: 'Credit card',
      num_products: 3,
      tech_support: 'Yes',
    },
    predictionConfig: {
      outputLabel: 'Churn Probability',
      outputType: 'probability',
      positiveLabel: 'Likely to Churn',
      negativeLabel: 'Likely to Retain',
      threshold: 0.5,
      explanation: 'The model estimates the probability that this customer will cancel their subscription within the next 30 days.',
    },
  },

  // ─────────────────────────────────────────────
  //  2. House Price Prediction
  // ─────────────────────────────────────────────
  {
    id: 'house-price',
    name: 'House Price Prediction',
    shortDescription: 'Estimate residential property values based on location, size, and structural features.',
    fullDescription:
      'A regression model trained on a large real-estate dataset. It considers over 20 features to produce an accurate market-value estimate for residential properties.',
    algorithm: 'Gradient Boosting (XGBoost)',
    category: 'Regression',
    performanceLabel: 'R² Score',
    performanceScore: 92.1,
    tags: ['Real Estate', 'Regression', 'Price Estimation'],
    addedDate: '2024-10-15',
    metrics: {
      type: 'regression',
      r2Score: 92.1,
      mae: 18420,
      mse: 652_000_000,
      rmse: 25535,
    },
    inputs: [
      { id: 'area', label: 'Living Area (sq ft)', type: 'number', min: 300, max: 10000, step: 10, placeholder: 'e.g. 1800', required: true },
      { id: 'bedrooms', label: 'Bedrooms', type: 'slider', min: 1, max: 8, step: 1, defaultValue: 3 },
      { id: 'bathrooms', label: 'Bathrooms', type: 'slider', min: 1, max: 6, step: 0.5, defaultValue: 2 },
      { id: 'year_built', label: 'Year Built', type: 'number', min: 1900, max: 2024, step: 1, placeholder: 'e.g. 2005', required: true },
      { id: 'lot_size', label: 'Lot Size (sq ft)', type: 'number', min: 500, max: 50000, step: 100, placeholder: 'e.g. 6000', required: true },
      {
        id: 'neighborhood',
        label: 'Neighborhood Quality',
        type: 'select',
        options: ['Premium', 'Good', 'Average', 'Below Average'],
        required: true,
      },
      {
        id: 'garage',
        label: 'Garage',
        type: 'select',
        options: ['2-car', '1-car', 'None'],
        required: true,
      },
      {
        id: 'condition',
        label: 'Overall Condition',
        type: 'select',
        options: ['Excellent', 'Good', 'Fair', 'Poor'],
        required: true,
      },
    ],
    sampleValues: {
      area: 2450,
      bedrooms: 4,
      bathrooms: 2.5,
      year_built: 2015,
      lot_size: 7200,
      neighborhood: 'Good',
      garage: '2-car',
      condition: 'Excellent',
    },
    predictionConfig: {
      outputLabel: 'Estimated Price',
      outputType: 'currency',
      currency: 'USD',
      explanation: 'Estimated market value based on the provided property features. ±5% margin of error applies.',
    },
  },

  // ─────────────────────────────────────────────
  //  3. Iris Flower Classification
  // ─────────────────────────────────────────────
  {
    id: 'iris-classification',
    name: 'Iris Flower Classification',
    shortDescription: 'Classify iris flowers into three species using petal and sepal measurements.',
    fullDescription:
      'A classic multi-class classification model trained on the Iris dataset. It demonstrates high accuracy in distinguishing between Setosa, Versicolor, and Virginica species.',
    algorithm: 'Support Vector Machine (SVM)',
    category: 'Classification',
    performanceLabel: 'Accuracy',
    performanceScore: 97.8,
    tags: ['Botany', 'Multi-class', 'Classic Dataset'],
    addedDate: '2024-09-10',
    metrics: {
      type: 'classification',
      accuracy: 97.8,
      precision: 97.9,
      recall: 97.7,
      f1Score: 97.8,
      rocAuc: 99.5,
      confusionMatrix: {
        TP: 44,
        FP: 1,
        FN: 1,
        TN: 134,
      },
    },
    inputs: [
      { id: 'sepal_length', label: 'Sepal Length (cm)', type: 'number', min: 4.0, max: 8.0, step: 0.1, placeholder: 'e.g. 5.8', required: true },
      { id: 'sepal_width', label: 'Sepal Width (cm)', type: 'number', min: 2.0, max: 5.0, step: 0.1, placeholder: 'e.g. 3.0', required: true },
      { id: 'petal_length', label: 'Petal Length (cm)', type: 'number', min: 1.0, max: 7.0, step: 0.1, placeholder: 'e.g. 4.2', required: true },
      { id: 'petal_width', label: 'Petal Width (cm)', type: 'number', min: 0.1, max: 3.0, step: 0.1, placeholder: 'e.g. 1.3', required: true },
    ],
    sampleValues: {
      sepal_length: 5.1,
      sepal_width: 3.5,
      petal_length: 1.4,
      petal_width: 0.2,
    },
    predictionConfig: {
      outputLabel: 'Predicted Species',
      outputType: 'multiclass',
      classes: [
        { name: 'Iris Setosa', description: 'Smallest petals, found in Arctic and alpine regions.' },
        { name: 'Iris Versicolor', description: 'Medium-sized, commonly found in North America.' },
        { name: 'Iris Virginica', description: 'Largest petals, found in eastern North America.' },
      ],
      explanation: 'The model classifies the iris species based on the four provided measurements.',
    },
  },

  // ─────────────────────────────────────────────
  //  4. Spam Message Detection
  // ─────────────────────────────────────────────
  {
    id: 'spam-detection',
    name: 'Spam Message Detection',
    shortDescription: 'Automatically classify SMS or email messages as spam or legitimate (ham).',
    fullDescription:
      'An NLP-powered binary classifier that uses TF-IDF vectorization combined with Naïve Bayes to identify unwanted messages with high precision, minimizing false positives.',
    algorithm: 'Naïve Bayes + TF-IDF',
    category: 'NLP',
    performanceLabel: 'F1 Score',
    performanceScore: 96.3,
    tags: ['NLP', 'Text Classification', 'Email Security'],
    addedDate: '2024-11-01',
    metrics: {
      type: 'classification',
      accuracy: 97.1,
      precision: 96.8,
      recall: 95.9,
      f1Score: 96.3,
      rocAuc: 98.7,
      confusionMatrix: {
        TP: 718,
        FP: 24,
        FN: 29,
        TN: 4229,
      },
    },
    inputs: [
      {
        id: 'message',
        label: 'Message Text',
        type: 'textarea',
        placeholder: 'Paste or type a message here to check if it\'s spam...',
        required: true,
        maxLength: 1000,
      },
    ],
    sampleValues: {
      message: 'URGENT: Congratulations! You have won a $1,000 cash prize in our lottery sweepstakes! Claim your reward now by clicking here immediately.',
    },
    predictionConfig: {
      outputLabel: 'Classification',
      outputType: 'probability',
      positiveLabel: 'Spam',
      negativeLabel: 'Legitimate (Ham)',
      threshold: 0.5,
      explanation: 'The model analyzes linguistic patterns to determine whether the message is spam.',
    },
  },

  // ─────────────────────────────────────────────
  //  5. Student Performance Prediction
  // ─────────────────────────────────────────────
  {
    id: 'student-performance',
    name: 'Student Performance Prediction',
    shortDescription: 'Predict a student\'s final exam score based on study habits, attendance, and demographic factors.',
    fullDescription:
      'A regression model that helps educators identify students who may need additional support, based on study time, parental education level, and attendance patterns.',
    algorithm: 'Linear Regression + Ridge',
    category: 'Regression',
    performanceLabel: 'R² Score',
    performanceScore: 85.6,
    tags: ['Education', 'Regression', 'Student Analytics'],
    addedDate: '2024-09-25',
    metrics: {
      type: 'regression',
      r2Score: 85.6,
      mae: 4.2,
      mse: 32.1,
      rmse: 5.67,
    },
    inputs: [
      { id: 'study_hours', label: 'Weekly Study Hours', type: 'slider', min: 0, max: 40, step: 1, defaultValue: 10 },
      { id: 'attendance', label: 'Attendance Rate (%)', type: 'slider', min: 0, max: 100, step: 1, defaultValue: 80 },
      {
        id: 'parental_education',
        label: 'Parental Education Level',
        type: 'select',
        options: ["No formal education", "High School", "Bachelor's", "Master's", "PhD"],
        required: true,
      },
      {
        id: 'internet_access',
        label: 'Has Internet Access at Home',
        type: 'select',
        options: ['Yes', 'No'],
        required: true,
      },
      { id: 'previous_grade', label: 'Previous Exam Grade (0–100)', type: 'number', min: 0, max: 100, step: 1, placeholder: 'e.g. 72', required: true },
      {
        id: 'extracurricular',
        label: 'Extracurricular Activities',
        type: 'select',
        options: ['None', 'Sports', 'Arts', 'Academic Club', 'Multiple'],
        required: true,
      },
    ],
    sampleValues: {
      study_hours: 18,
      attendance: 92,
      parental_education: "Bachelor's",
      internet_access: 'Yes',
      previous_grade: 84,
      extracurricular: 'Academic Club',
    },
    predictionConfig: {
      outputLabel: 'Predicted Final Score',
      outputType: 'score',
      scoreMax: 100,
      explanation: 'Predicted final exam score out of 100 based on the provided academic and lifestyle factors.',
    },
  },
];

export function getModelById(id) {
  return models.find((m) => m.id === id) ?? null;
}

