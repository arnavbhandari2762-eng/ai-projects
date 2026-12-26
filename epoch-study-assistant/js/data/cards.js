// Starter flashcard deck: 6 cards per module.

export const FLASHCARDS = [
  // Python & Data Toolkit
  {
    id: 'fc-py-1',
    module: 'python',
    front: 'Why is vectorized NumPy code usually faster than a Python for-loop?',
    back: 'Vectorized operations push the loop into compiled C code and avoid Python object overhead. The code is also shorter and easier to read.'
  },
  {
    id: 'fc-py-2',
    module: 'python',
    front: 'What does broadcasting do in NumPy?',
    back: 'Broadcasting aligns shapes from the right and stretches size-1 dimensions so an operation can run without copying data into matching shapes.'
  },
  {
    id: 'fc-py-3',
    module: 'python',
    front: 'What is the difference between df.loc and df.iloc?',
    back: 'loc selects rows and columns by label. iloc selects them by integer position.'
  },
  {
    id: 'fc-py-4',
    module: 'python',
    front: 'Why fit a scaler on the training data only?',
    back: 'Fitting on all data leaks information about validation or test rows into training. Fit on train, then transform validation, test, and production data with those same parameters.'
  },
  {
    id: 'fc-py-5',
    module: 'python',
    front: 'What is data leakage?',
    back: 'Information from the target or from test data sneaks into training. It makes evaluation look better than real-world performance.'
  },
  {
    id: 'fc-py-6',
    module: 'python',
    front: 'Why set a random seed in an ML project?',
    back: 'Seeds make random splits, weight initialization, and sampling repeatable, so you and others can reproduce the same result.'
  },

  // Math for ML
  {
    id: 'fc-math-1',
    module: 'math',
    front: 'What does the gradient of a loss function tell you?',
    back: 'It points in the direction of steepest increase. Gradient descent moves in the opposite direction to lower the loss.'
  },
  {
    id: 'fc-math-2',
    module: 'math',
    front: 'What does the learning rate control?',
    back: 'The size of each parameter update. Too high can overshoot; too low makes training slow.'
  },
  {
    id: 'fc-math-3',
    module: 'math',
    front: 'What does the dot product of two vectors measure?',
    back: 'How aligned they are. A large positive value means similar direction, zero means perpendicular, and a negative value means opposite directions.'
  },
  {
    id: 'fc-math-4',
    module: 'math',
    front: 'What does Bayes rule let you do?',
    back: 'Update a prior belief with new evidence: P(A|B) = P(B|A) P(A) / P(B). The result is the posterior probability.'
  },
  {
    id: 'fc-math-5',
    module: 'math',
    front: 'What is an eigenvector?',
    back: 'A direction that a matrix only scales, not rotates. The scale factor is its eigenvalue. PCA uses these directions to find high-variance axes.'
  },
  {
    id: 'fc-math-6',
    module: 'math',
    front: 'What is the difference between a parameter and a hyperparameter?',
    back: 'A parameter is learned from data during training, such as a weight. A hyperparameter is chosen before training, such as a learning rate.'
  },

  // Classical ML
  {
    id: 'fc-ml-1',
    module: 'ml',
    front: 'Supervised vs unsupervised learning?',
    back: 'Supervised learning has labeled targets to predict. Unsupervised learning finds structure in data without target labels, such as clusters.'
  },
  {
    id: 'fc-ml-2',
    module: 'ml',
    front: 'Why keep a separate validation set and test set?',
    back: 'Use validation data to tune models and choices. The test set stays untouched until the end, giving one unbiased estimate of final performance.'
  },
  {
    id: 'fc-ml-3',
    module: 'ml',
    front: 'Precision vs recall?',
    back: 'Precision = TP / (TP + FP): when the model predicts positive, how often is it right? Recall = TP / (TP + FN): of all real positives, how many did it find?'
  },
  {
    id: 'fc-ml-4',
    module: 'ml',
    front: 'When is accuracy a misleading metric?',
    back: 'When classes are imbalanced. A model that always predicts the majority class can get high accuracy and still be useless.'
  },
  {
    id: 'fc-ml-5',
    module: 'ml',
    front: 'How does a random forest reduce overfitting?',
    back: 'It trains many decorrelated decision trees on different samples and feature subsets, then averages or votes. That reduces variance compared with one deep tree.'
  },
  {
    id: 'fc-ml-6',
    module: 'ml',
    front: 'What is overfitting?',
    back: 'The model learns noise in the training data. Training error is low while validation error is high, so it generalizes poorly.'
  },

  // Deep Learning
  {
    id: 'fc-dl-1',
    module: 'dl',
    front: 'Why do neural networks need non-linear activation functions?',
    back: 'Without them, stacked layers collapse into one linear transformation. Non-linearities let the network approximate complex functions.'
  },
  {
    id: 'fc-dl-2',
    module: 'dl',
    front: 'What does backpropagation compute?',
    back: 'The gradient of the loss with respect to every parameter. It applies the chain rule backwards through the computation graph, reusing intermediate values.'
  },
  {
    id: 'fc-dl-3',
    module: 'dl',
    front: 'Why is ReLU a popular activation function?',
    back: 'It is cheap to compute, does not saturate for positive values, and helps reduce vanishing gradients compared with sigmoid or tanh.'
  },
  {
    id: 'fc-dl-4',
    module: 'dl',
    front: 'What is dropout?',
    back: 'A regularization method that randomly sets a fraction of activations to zero during training. At inference time, the full network is used.'
  },
  {
    id: 'fc-dl-5',
    module: 'dl',
    front: 'What does batch normalization do?',
    back: 'It normalizes layer inputs across a mini-batch, which stabilizes training and often allows larger learning rates. It also adds a small regularization effect.'
  },
  {
    id: 'fc-dl-6',
    module: 'dl',
    front: 'What is the vanishing gradient problem?',
    back: 'Gradients shrink as they flow back through many layers, so early layers learn very slowly. ReLU, careful initialization, and residual connections help.'
  },

  // LLMs & NLP
  {
    id: 'fc-llm-1',
    module: 'llm',
    front: 'What is a token?',
    back: 'A piece of text produced by a tokenizer, usually a whole word or a subword. The model works with token IDs, not raw characters.'
  },
  {
    id: 'fc-llm-2',
    module: 'llm',
    front: 'What is an embedding?',
    back: 'A dense vector that represents an item such as a token or sentence. Similar meanings end up close together in the vector space.'
  },
  {
    id: 'fc-llm-3',
    module: 'llm',
    front: 'What is self-attention?',
    back: 'A mechanism where each token uses a query to compare against every token key, then mixes the values using those weights. The result is a context-aware representation.'
  },
  {
    id: 'fc-llm-4',
    module: 'llm',
    front: 'Why do transformers use a causal mask?',
    back: 'During autoregressive training, the mask blocks attention to future tokens so the model only predicts the next token from tokens it has already seen.'
  },
  {
    id: 'fc-llm-5',
    module: 'llm',
    front: 'What is retrieval-augmented generation (RAG)?',
    back: 'Retrieve relevant documents, add them to the prompt, and let the model answer from that context. It grounds answers in sources and keeps knowledge fresh without retraining.'
  },
  {
    id: 'fc-llm-6',
    module: 'llm',
    front: 'Fine-tuning vs RAG: when do you use each?',
    back: 'Use RAG for fresh facts and citations. Use fine-tuning to adapt style, format, or a narrow behavior. Prompting is usually the cheapest first step.'
  },

  // MLOps & Portfolio
  {
    id: 'fc-ops-1',
    module: 'mlops',
    front: 'What is data drift?',
    back: 'The distribution of model inputs changes compared with the training data, while the input-to-output relationship stays the same.'
  },
  {
    id: 'fc-ops-2',
    module: 'mlops',
    front: 'What is concept drift?',
    back: 'The relationship between inputs and the target changes over time, so the same inputs now imply different correct outputs.'
  },
  {
    id: 'fc-ops-3',
    module: 'mlops',
    front: 'Why version data and code together?',
    back: 'So you can reproduce a model, compare runs fairly, and debug when a score or behavior changes.'
  },
  {
    id: 'fc-ops-4',
    module: 'mlops',
    front: 'What is train/serve skew?',
    back: 'Preprocessing or input handling differs between training and production. Using one shared pipeline or artifact for both prevents it.'
  },
  {
    id: 'fc-ops-5',
    module: 'mlops',
    front: 'Why start every project with a baseline?',
    back: 'A simple baseline is the reference point. It shows whether added complexity actually improves results and catches data or evaluation bugs.'
  },
  {
    id: 'fc-ops-6',
    module: 'mlops',
    front: 'What should a model README include?',
    back: 'The problem, data, approach, metrics on held-out data, limitations, how to run the code, and ethical risks.'
  }
];
