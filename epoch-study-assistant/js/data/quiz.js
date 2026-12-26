// Practice question bank: 4 questions per module.

export const QUIZ_QUESTIONS = [
  {
    id: 'q-py-1',
    module: 'python',
    question: 'Which practice BEST prevents data leakage when scaling features?',
    options: [
      'Fit the scaler on the full dataset, then split.',
      'Fit the scaler on the training split, then transform validation and test data.',
      'Scale the target column instead of the features.',
      'Remove all outliers before splitting.'
    ],
    answer: 1,
    explanation: 'The scaler should learn its mean and standard deviation from training data only. Validation and test rows must use those same parameters.'
  },
  {
    id: 'q-py-2',
    module: 'python',
    question: 'A DataFrame has a text index. Which expression selects its first five rows by integer position?',
    options: ['df.loc[:5]', 'df.head(5) only by label', 'df.iloc[:5]', 'df.take(columns=5)'],
    answer: 2,
    explanation: 'iloc selects by integer position, so df.iloc[:5] returns the first five rows regardless of the index labels.'
  },
  {
    id: 'q-py-3',
    module: 'python',
    question: 'Why are NumPy operations usually much faster than equivalent Python loops?',
    options: [
      'NumPy compiles Python to machine code at import time.',
      'NumPy runs on the GPU by default.',
      'NumPy operations execute in compiled C code over contiguous memory.',
      'NumPy caches every result on disk.'
    ],
    answer: 2,
    explanation: 'NumPy arrays store values in contiguous blocks, and vectorized operations loop in compiled C instead of at Python speed.'
  },
  {
    id: 'q-py-4',
    module: 'python',
    question: 'Which set of habits makes an ML project MOST reproducible?',
    options: [
      'Pinned dependencies, fixed seeds, and versioned data and code',
      'A very large notebook with no cell order changes',
      'Training until accuracy reaches a round number',
      'Saving only the final model weights'
    ],
    answer: 0,
    explanation: 'Reproducibility needs the same code, data, environment, and random seeds so another person can rerun the experiment.'
  },

  {
    id: 'q-math-1',
    module: 'math',
    question: 'Which is the correct gradient descent update rule?',
    options: [
      'theta = theta + learning_rate * gradient',
      'theta = theta - learning_rate * gradient',
      'theta = learning_rate - gradient',
      'theta = gradient / learning_rate'
    ],
    answer: 1,
    explanation: 'The gradient points uphill, so descent subtracts a small multiple of it from the parameters.'
  },
  {
    id: 'q-math-2',
    module: 'math',
    question: 'At a point the gradient is zero, but the loss goes up in some directions and down in others. What is this point?',
    options: ['A global minimum', 'A local maximum', 'A saddle point', 'A data leak'],
    answer: 2,
    explanation: 'A zero gradient with both positive and negative curvature is a saddle point, not a minimum.'
  },
  {
    id: 'q-math-3',
    module: 'math',
    question: 'Two feature vectors have a large positive dot product. What does that suggest?',
    options: [
      'They point in similar directions.',
      'They are perpendicular.',
      'They point in opposite directions.',
      'They must be identical.'
    ],
    answer: 0,
    explanation: 'The dot product is the product of lengths times the cosine of the angle. A large positive value means the vectors are aligned.'
  },
  {
    id: 'q-math-4',
    module: 'math',
    question: 'Why report the mean and standard deviation across several random train/validation splits?',
    options: [
      'To prove the model has zero bias',
      'To make the validation score higher',
      'To estimate how stable the score is across different samples',
      'To replace the need for a test set forever'
    ],
    answer: 2,
    explanation: 'A single split can be lucky or unlucky. Repeating splits shows the variability of the estimate.'
  },

  {
    id: 'q-ml-1',
    module: 'ml',
    question: 'Only 3% of transactions are fraud. A model predicts "not fraud" for every transaction. Which metric reveals the problem fastest?',
    options: ['Accuracy', 'Recall for the fraud class', 'Mean squared error', 'R-squared'],
    answer: 1,
    explanation: 'The model gets 97% accuracy but finds zero fraud cases. Fraud-class recall is 0, which exposes the failure immediately.'
  },
  {
    id: 'q-ml-2',
    module: 'ml',
    question: 'Training error is 2% and validation error is 18%. What is the most likely diagnosis?',
    options: ['Underfitting', 'Overfitting', 'Data leakage from the test set', 'The learning rate is zero'],
    answer: 1,
    explanation: 'Low training error with much worse validation error is the classic sign of overfitting.'
  },
  {
    id: 'q-ml-3',
    module: 'ml',
    question: 'What is the main job of a validation set?',
    options: [
      'To fit the model parameters',
      'To make decisions about models and hyperparameters',
      'To give the final unbiased performance estimate',
      'To store raw features before cleaning'
    ],
    answer: 1,
    explanation: 'You tune and select using validation data. The test set is held back for one final, low-use estimate.'
  },
  {
    id: 'q-ml-4',
    module: 'ml',
    question: 'Which task is unsupervised learning?',
    options: [
      'Predicting house prices from labeled sales',
      'Detecting spam from labeled emails',
      'Grouping customers into clusters without predefined labels',
      'Classifying handwritten digits with labels'
    ],
    answer: 2,
    explanation: 'Clustering has no target labels. The model looks for structure in the inputs alone.'
  },

  {
    id: 'q-dl-1',
    module: 'dl',
    question: 'Why do deep networks need non-linear activation functions?',
    options: [
      'To make every layer train faster than the previous one',
      'To let stacked layers represent non-linear functions',
      'To remove the need for a loss function',
      'To make all weights equal'
    ],
    answer: 1,
    explanation: 'Without non-linearities, composing layers is still one linear transformation, no matter how deep the network is.'
  },
  {
    id: 'q-dl-2',
    module: 'dl',
    question: 'How is dropout used at inference time?',
    options: [
      'Keep dropping the same fraction of units randomly.',
      'Turn dropout off and use the full network.',
      'Drop every second layer completely.',
      'Increase the learning rate.'
    ],
    answer: 1,
    explanation: 'Dropout is active only during training. At inference time the full network runs so predictions are deterministic.'
  },
  {
    id: 'q-dl-3',
    module: 'dl',
    question: 'What mathematical rule makes backpropagation work?',
    options: ['Bayes rule', 'The chain rule', 'Broadcasting', 'The central limit theorem'],
    answer: 1,
    explanation: 'Backpropagation applies the chain rule backwards through the computation graph to get gradients for every parameter.'
  },
  {
    id: 'q-dl-4',
    module: 'dl',
    question: 'A deep sigmoid network trains, but its early layers barely change. Which change is the BEST first fix?',
    options: [
      'Replace sigmoid with ReLU and consider residual connections.',
      'Remove the loss function.',
      'Make the network ten times deeper.',
      'Set the learning rate to zero.'
    ],
    answer: 0,
    explanation: 'Sigmoid saturates and causes vanishing gradients. ReLU and residual connections help gradients flow to early layers.'
  },

  {
    id: 'q-llm-1',
    module: 'llm',
    question: 'In self-attention, what is the role of queries and keys?',
    options: [
      'Queries store the final prediction; keys store the loss.',
      'Queries compare with keys to produce weights that mix the values.',
      'Queries tokenize text; keys detokenize it.',
      'Queries are labels; keys are features.'
    ],
    answer: 1,
    explanation: 'Each query is compared with every key to compute attention scores. Softmax turns those scores into weights over the value vectors.'
  },
  {
    id: 'q-llm-2',
    module: 'llm',
    question: 'Why does a decoder-only transformer use a causal mask?',
    options: [
      'To hide future tokens so training matches next-token prediction.',
      'To make attention faster on a GPU.',
      'To remove padding tokens from the output.',
      'To prevent the model from using its own embeddings.'
    ],
    answer: 0,
    explanation: 'The causal mask stops each position from attending to tokens to its right, so the model cannot cheat by seeing the answer.'
  },
  {
    id: 'q-llm-3',
    module: 'llm',
    question: 'A support chatbot must answer from a policy manual that changes every week. Which approach fits BEST?',
    options: [
      'Fine-tune a new model every week on the manual.',
      'RAG that retrieves current manual sections and cites them.',
      'Increase the temperature.',
      'Use a bigger context window and paste the whole manual every time.'
    ],
    answer: 1,
    explanation: 'RAG keeps knowledge external and fresh. Updating the document index each week is cheaper than retraining, and citations help users verify answers.'
  },
  {
    id: 'q-llm-4',
    module: 'llm',
    question: 'What does LoRA do when adapting a large language model?',
    options: [
      'Trains small low-rank adapter matrices while freezing the base model.',
      'Deletes most layers to make the model smaller.',
      'Replaces attention with a lookup table.',
      'Runs the model without any training data.'
    ],
    answer: 0,
    explanation: 'LoRA freezes the original weights and learns a small number of extra parameters, which cuts memory and compute costs.'
  },

  {
    id: 'q-ops-1',
    module: 'mlops',
    question: 'After launch, the input feature distribution shifts, but the relationship between inputs and target stays the same. What is this?',
    options: ['Concept drift', 'Data drift', 'Train/serve skew', 'Overfitting'],
    answer: 1,
    explanation: 'That is data drift, also called covariate shift. The inputs move, but the underlying input-to-output rule does not.'
  },
  {
    id: 'q-ops-2',
    module: 'mlops',
    question: 'Which practice BEST reduces train/serve skew?',
    options: [
      'Use one shared preprocessing pipeline for training and inference.',
      'Retrain the model every day.',
      'Drop all categorical features.',
      'Serve predictions from a notebook.'
    ],
    answer: 0,
    explanation: 'Sharing the same fitted preprocessing pipeline keeps feature handling identical in training and production.'
  },
  {
    id: 'q-ops-3',
    module: 'mlops',
    question: 'What is a shadow deployment?',
    options: [
      'A model that runs only at night.',
      'Sending live traffic to a new model without showing its output, so you can compare it safely.',
      'Deleting the old model immediately.',
      'Training a model without logging metrics.'
    ],
    answer: 1,
    explanation: 'A shadow model receives real production inputs and predictions are logged, but users still see the current model. It is a low-risk check.'
  },
  {
    id: 'q-ops-4',
    module: 'mlops',
    question: 'A hiring model is 92% accurate overall but selects 80% men. What is the BEST next step?',
    options: [
      'Deploy it and watch what happens.',
      'Remove the accuracy metric from the report.',
      'Measure performance across groups and investigate bias before deployment.',
      'Change the random seed until the gap disappears.'
    ],
    answer: 2,
    explanation: 'Aggregate accuracy can hide harm to specific groups. Disaggregated evaluation, error analysis, and mitigation must come before launch.'
  }
];
