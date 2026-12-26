// Epoch curriculum: 6 modules, 24 lessons.
// Each lesson has a short explanation, key points, and a small practice task.

export const MODULES = [
  {
    id: 'python',
    number: '01',
    title: 'Python & Data Toolkit',
    icon: 'terminal',
    accent: '#f6c85f',
    hours: 6,
    blurb: 'The practical coding habits behind every reliable ML project: notebooks, NumPy, Pandas, and leak-free preprocessing.',
    lessons: [
      {
        id: 'py-workflow',
        title: 'Notebooks & Reproducible Workflows',
        minutes: 30,
        summary: 'A reproducible project lets another person run your code and get the same result. Notebooks are excellent for exploration, but lasting projects need isolated environments, pinned dependencies, fixed random seeds, and a clear folder structure.',
        keyPoints: [
          'Use a virtual environment or Conda environment per project so package versions stay isolated.',
          'Use notebooks to explore and scripts or modules for code that must run the same way every time.',
          'Set random seeds and record data versions, parameters, and package versions.',
          'Keep raw data read-only and write processed outputs to a separate folder.'
        ],
        practice: 'Create a project folder with a virtual environment, a requirements.txt file, a data/ folder, and one notebook that loads a small CSV.'
      },
      {
        id: 'py-numpy',
        title: 'NumPy & Vectorized Thinking',
        minutes: 35,
        summary: 'NumPy arrays store numbers in one continuous block of memory, which lets compiled C loops process them quickly. Vectorized code replaces explicit Python loops with whole-array operations and broadcasting, and it is the foundation of nearly every ML library.',
        keyPoints: [
          'A vectorized operation runs in compiled code and is usually much faster than a Python loop.',
          'Broadcasting aligns shapes from the right; dimensions of size 1 stretch to match the other operand.',
          'Always check .shape and .dtype when a result looks wrong.',
          'Matrix multiplication combines features through dot products and is written with @ or np.matmul.'
        ],
        practice: 'Normalize a 2D array by subtracting the column mean and dividing by the column standard deviation, using broadcasting instead of a loop.'
      },
      {
        id: 'py-pandas',
        title: 'Pandas for Tabular Data',
        minutes: 35,
        summary: 'Pandas gives you labeled rows and columns for messy tabular data. Most real work is selecting the right rows, grouping, joining tables, and checking missing values before a model ever sees the data.',
        keyPoints: [
          'A DataFrame is a table; a Series is one labeled column.',
          'loc selects by label; iloc selects by integer position.',
          'groupby splits rows, applies an aggregation, and combines the result.',
          'Inspect missing values with isna().sum() and decide whether to drop, fill, or flag them.'
        ],
        practice: 'Load a small CSV, find the three columns with the most missing values, and compute the mean of one numeric column grouped by a category.'
      },
      {
        id: 'py-clean',
        title: 'Data Cleaning & Feature Prep',
        minutes: 40,
        summary: 'Preprocessing turns raw columns into model-ready numbers. The golden rule is to learn every transformation on the training data only, then apply the same fitted transformation to validation, test, and production data.',
        keyPoints: [
          'Split the data before you fit imputers, scalers, or encoders to prevent data leakage.',
          'fit learns parameters such as a mean or category list; transform applies them to new data.',
          'Scaling helps distance-based and gradient-based models; tree models usually need less of it.',
          'A pipeline chains preprocessing and the model so the same steps always run together.'
        ],
        practice: 'Build a small scikit-learn Pipeline with a numeric imputer, a scaler, and a logistic regression model, then fit it on the training split only.'
      }
    ]
  },
  {
    id: 'math',
    number: '02',
    title: 'Math for ML',
    icon: 'sigma',
    accent: '#7dd3fc',
    hours: 7,
    blurb: 'The intuition you actually need: vectors and matrices, gradients, probability, and the statistics behind honest evaluation.',
    lessons: [
      {
        id: 'math-linalg',
        title: 'Vectors, Matrices & Spaces',
        minutes: 35,
        summary: 'Machine learning represents data and parameters as vectors and matrices. Linear algebra tells you how those objects combine, how similar two vectors are, and which directions carry the most information.',
        keyPoints: [
          'A feature vector is a point in space; a dataset is a collection of such points.',
          'The dot product measures alignment: positive means similar direction, zero means perpendicular.',
          'A matrix is a linear transformation that rotates, scales, or projects vectors.',
          'Principal component analysis finds the directions with the largest variance.'
        ],
        practice: 'Compute the dot product and cosine similarity of two short vectors by hand, then check the result with NumPy.'
      },
      {
        id: 'math-calculus',
        title: 'Derivatives & Gradient Descent',
        minutes: 40,
        summary: 'Training a model means minimizing a loss function. A derivative tells you how fast the loss changes when you nudge a parameter, and gradient descent repeatedly steps in the direction that lowers the loss.',
        keyPoints: [
          'The gradient points toward the steepest increase, so descent moves in the opposite direction.',
          'The update rule is theta = theta - learning_rate * gradient.',
          'A learning rate that is too high can overshoot; one that is too low makes training slow.',
          'Mini-batch stochastic gradient descent estimates the gradient from a small sample of data.'
        ],
        practice: 'Minimize f(x) = (x - 3)^2 with five steps of gradient descent by hand, starting at x = 0 and using learning rate 0.2.'
      },
      {
        id: 'math-prob',
        title: 'Probability & Distributions',
        minutes: 35,
        summary: 'Probability describes uncertainty in data, model predictions, and noisy measurements. Bayes rule lets you update a belief when new evidence arrives, which is the idea behind many classifiers and probabilistic models.',
        keyPoints: [
          'Conditional probability asks how likely A is given that B already happened.',
          'Bayes rule combines a prior belief with the likelihood of the evidence to produce a posterior.',
          'Expectation is the average outcome; variance describes how spread out outcomes are.',
          'Common building blocks include Bernoulli, Categorical, Gaussian, and Poisson distributions.'
        ],
        practice: 'A rare disease affects 1 in 1000 people. A test is 99% sensitive and has a 5% false-positive rate. Use Bayes intuition to explain why a positive result still may not mean high risk.'
      },
      {
        id: 'math-stats',
        title: 'Statistics That ML Uses',
        minutes: 35,
        summary: 'Statistics helps you separate real signal from noise. It gives you language for estimation, uncertainty, and the difference between a pattern in your sample and a pattern in the wider world.',
        keyPoints: [
          'A parameter is learned from data; a hyperparameter is chosen before training.',
          'Bias is systematic error; variance is sensitivity to small changes in the training sample.',
          'Cross-validation estimates how much a score would vary across different data splits.',
          'Correlation does not prove causation; confounding variables can create misleading patterns.'
        ],
        practice: 'Pick any headline that compares two groups. Write down one alternative explanation that could confound the result.'
      }
    ]
  },
  {
    id: 'ml',
    number: '03',
    title: 'Classical ML',
    icon: 'chart',
    accent: '#86efac',
    hours: 7,
    blurb: 'Supervised learning, honest validation, the right metrics, and the models that still win on tabular data.',
    lessons: [
      {
        id: 'ml-supervised',
        title: 'Supervised Learning Basics',
        minutes: 35,
        summary: 'Supervised learning learns a mapping from input features to a known target. Regression predicts a number, classification predicts a category, and the loss function tells the model how badly it is doing.',
        keyPoints: [
          'A model is a hypothesis plus a learning rule and a loss function.',
          'Regression outputs continuous values; classification outputs class labels or probabilities.',
          'Overfitting means low training error but poor validation error because the model memorized noise.',
          'Always compare against a simple baseline before trusting a complex model.'
        ],
        practice: 'Train a linear regression and a small decision tree on the same dataset. Compare training error with validation error.'
      },
      {
        id: 'ml-eval',
        title: 'Train, Validate, Test',
        minutes: 40,
        summary: 'A model must be judged on data it did not learn from. The training set fits parameters, the validation set guides model choices, and the test set gives one final estimate that you should use as little as possible.',
        keyPoints: [
          'Never tune on the test set; every peek leaks information into your decisions.',
          'K-fold cross-validation rotates the validation fold and averages the results.',
          'Preprocessing must be fit inside each training fold, not on the whole dataset.',
          'Use stratified splits for classification so each split keeps the class balance.'
        ],
        practice: 'Take a dataset, run 5-fold cross-validation for a baseline model, and report the mean and standard deviation of the validation score.'
      },
      {
        id: 'ml-metrics',
        title: 'Metrics & Imbalanced Data',
        minutes: 35,
        summary: 'Accuracy hides failure when one class is much more common than another. Precision, recall, F1, and threshold-aware curves tell a more honest story, and the cost of each mistake should guide the metric you choose.',
        keyPoints: [
          'Precision = TP / (TP + FP): when the model says positive, how often is it right?',
          'Recall = TP / (TP + FN): of all true positives, how many did the model find?',
          'F1 balances precision and recall; ROC-AUC ranks predictions, while PR-AUC is better for rare positives.',
          'Moving the classification threshold trades precision against recall.'
        ],
        practice: 'For a spam filter, write down the real-world cost of a false positive and a false negative, then decide whether precision or recall matters more.'
      },
      {
        id: 'ml-unsupervised',
        title: 'Trees, Ensembles & Clustering',
        minutes: 40,
        summary: 'Tree models split data with simple if-then rules and dominate tabular ML when combined into ensembles. Unsupervised methods such as k-means and PCA look for structure when no target label exists.',
        keyPoints: [
          'A decision tree recursively splits on the feature that best separates the target.',
          'Random forests average many decorrelated trees to cut variance; boosting fits trees sequentially to fix errors.',
          'k-means groups points around k centroids and needs scaled features.',
          'The no-free-lunch idea: no model is best for every dataset, so validate several candidates.'
        ],
        practice: 'Fit a random forest and a single decision tree on the same data. Compare validation scores and note which one generalizes better.'
      }
    ]
  },
  {
    id: 'dl',
    number: '04',
    title: 'Deep Learning',
    icon: 'network',
    accent: '#f0abfc',
    hours: 8,
    blurb: 'Build the mental model: neurons, backpropagation, regularization, and the architectures behind modern AI.',
    lessons: [
      {
        id: 'dl-nn',
        title: 'Neural Networks from Scratch',
        minutes: 40,
        summary: 'A neural network stacks simple units that each compute a weighted sum plus a bias, then pass the result through a non-linear activation. Stacking these units lets the network learn layered features instead of hand-crafted rules.',
        keyPoints: [
          'A neuron computes z = w dot x + b, then applies an activation such as ReLU.',
          'Without non-linear activations, any stack of layers collapses into one linear function.',
          'Hidden layers learn intermediate features; the output layer produces predictions.',
          'Softmax turns a vector of scores into probabilities that sum to one.'
        ],
        practice: 'Implement one neuron with two inputs, ReLU, and a squared-error loss in plain Python. Run one forward pass by hand.'
      },
      {
        id: 'dl-train',
        title: 'Backpropagation & Optimizers',
        minutes: 45,
        summary: 'Backpropagation applies the chain rule through the computation graph to find the gradient of the loss for every parameter. Optimizers then decide how to turn those gradients into parameter updates.',
        keyPoints: [
          'The forward pass computes the loss; the backward pass reuses intermediate values to compute gradients efficiently.',
          'SGD updates with the raw gradient; momentum smooths updates, and Adam adapts a step size per parameter.',
          'Learning-rate schedules reduce the step size over training to help the model settle.',
          'Very deep networks can suffer from vanishing or exploding gradients.'
        ],
        practice: 'Write the chain rule for a two-layer network by hand, then compare your gradient with PyTorch autograd for one tiny example.'
      },
      {
        id: 'dl-regular',
        title: 'Regularization & Generalization',
        minutes: 35,
        summary: 'Regularization narrows the gap between training and validation performance. The goal is not to memorize the training set, but to learn patterns that survive on new data.',
        keyPoints: [
          'Weight decay, dropout, early stopping, and data augmentation all restrict or disrupt memorization.',
          'Dropout randomly disables units during training, then runs the full network at inference time.',
          'Batch normalization stabilizes layer inputs and often speeds up training.',
          'A large gap between training and validation error signals overfitting; both high signals underfitting.'
        ],
        practice: 'Train a small network with and without dropout. Compare the training and validation curves.'
      },
      {
        id: 'dl-arch',
        title: 'CNNs & Sequence Models',
        minutes: 35,
        summary: 'Architecture encodes assumptions about data. Convolutional networks exploit local patterns in images through weight sharing, while sequence models handle ordered data such as text, audio, and time series.',
        keyPoints: [
          'A convolution slides a small learned filter across an input and reuses it at every position.',
          'Pooling downsamples feature maps and adds some translation tolerance.',
          'Recurrent networks carry a hidden state through time, but struggle with long-range dependencies.',
          'Attention lets every position look directly at every other position and is the basis of transformers.'
        ],
        practice: 'Explain in three sentences why a convolution needs far fewer parameters than a fully connected layer on the same image.'
      }
    ]
  },
  {
    id: 'llm',
    number: '05',
    title: 'LLMs & NLP',
    icon: 'sparkles',
    accent: '#fca5a5',
    hours: 8,
    blurb: 'Tokens, embeddings, attention, retrieval-augmented generation, and how to judge language models honestly.',
    lessons: [
      {
        id: 'llm-tokens',
        title: 'Tokens & Embeddings',
        minutes: 35,
        summary: 'Language models do not see words; they see token IDs. A tokenizer splits text into subword pieces, and an embedding table maps each piece to a dense vector that captures meaning.',
        keyPoints: [
          'Tokenizers break text into subword units, so rare words become several tokens.',
          'Embeddings are learned vectors; items with similar meaning end up close in vector space.',
          'Cosine similarity compares embedding directions, which is common in search and RAG.',
          'Position information is added separately because attention alone has no sense of order.'
        ],
        practice: 'Embed five short sentences with a small sentence-embedding model and rank them by cosine similarity to a query.'
      },
      {
        id: 'llm-attention',
        title: 'Attention & Transformers',
        minutes: 45,
        summary: 'Self-attention lets each token build a context-aware representation by weighing every other token. Queries and keys decide how much attention to pay; values carry the information that gets mixed together.',
        keyPoints: [
          'Each token projects into a Query, a Key, and a Value vector.',
          'Attention scores are softmax(QK^T / sqrt(d)), which normalize weights over all allowed positions.',
          'Multi-head attention runs several attention maps in parallel, letting the model track different relationships.',
          'A causal mask prevents a token from attending to future tokens during autoregressive training.'
        ],
        practice: 'Write out, in words, what a query, a key, and a value represent for one token in the sentence "The cat sat."'
      },
      {
        id: 'llm-rag',
        title: 'Prompting, RAG & Agents',
        minutes: 40,
        summary: 'Retrieval-augmented generation grounds a model in external documents. Instead of hoping knowledge lives in the weights, you retrieve relevant chunks, place them in the prompt, and ask the model to answer with citations.',
        keyPoints: [
          'Clear instructions and a few examples often improve output more than switching models.',
          'RAG = retrieve relevant chunks, then generate an answer grounded in those chunks.',
          'Good chunking and embeddings decide what retrieval can find in the first place.',
          'An agent adds tools and a loop, so the model can search, calculate, or call APIs, but it needs guardrails.'
        ],
        practice: 'Sketch a RAG pipeline for your course notes: how you would chunk, embed, retrieve, and cite sources.'
      },
      {
        id: 'llm-eval',
        title: 'Evaluating & Adapting LLMs',
        minutes: 40,
        summary: 'A language model can sound confident and still be wrong. Honest evaluation pairs automated checks with human review on the tasks you care about, and adaptation should start with the cheapest tool that solves the problem.',
        keyPoints: [
          'Perplexity measures next-token prediction quality, not whether answers are useful or true.',
          'Build a small task-specific evaluation set with clear grading criteria.',
          'Prefer prompting or RAG for fresh facts; use fine-tuning to adapt style, format, or a narrow behavior.',
          'Parameter-efficient methods such as LoRA train small adapters while keeping the base model frozen.'
        ],
        practice: 'Write five test questions for a task you care about and a simple rubric for grading each answer.'
      }
    ]
  },
  {
    id: 'mlops',
    number: '06',
    title: 'MLOps & Portfolio',
    icon: 'rocket',
    accent: '#fdba74',
    hours: 7,
    blurb: 'Turn notebooks into systems: experiment tracking, serving, monitoring, and one portfolio project you can explain with confidence.',
    lessons: [
      {
        id: 'ops-experiments',
        title: 'Experiment Tracking & Reproducibility',
        minutes: 35,
        summary: 'A model is more than its score. Experiment tracking records the data version, code version, hyperparameters, and metrics of every run so you can compare results fairly and reproduce your best one.',
        keyPoints: [
          'Log data version, code commit, hyperparameters, metrics, and model artifacts together.',
          'Tools such as MLflow or Weights & Biases make run comparison searchable.',
          'Change one major factor at a time so you know what caused a difference.',
          'Keep a baseline run in the same table as every new experiment.'
        ],
        practice: 'List the five details you would log for a model run, then add them to a simple spreadsheet or notebook table.'
      },
      {
        id: 'ops-deploy',
        title: 'Serving Models as APIs',
        minutes: 40,
        summary: 'Deployment puts a trained model behind an interface that other software can call. A prediction service must reproduce the training preprocessing exactly, load the right artifact, and respond reliably under real requests.',
        keyPoints: [
          'Save preprocessing and model together as one versioned artifact or pipeline.',
          'A REST API receives input data and returns predictions; batch jobs score data on a schedule.',
          'Containers package code and dependencies so the service runs the same way everywhere.',
          'Train/serve skew happens when production preprocessing differs from training preprocessing.'
        ],
        practice: 'Wrap a trained model in a tiny FastAPI endpoint with one /predict route, then call it with a sample input.'
      },
      {
        id: 'ops-monitor',
        title: 'Monitoring, Drift & Retraining',
        minutes: 35,
        summary: 'A model starts aging the moment it reaches production. Monitoring watches inputs, outputs, and outcomes so you can catch drift, data bugs, and quality drops before users lose trust.',
        keyPoints: [
          'Data drift: the input distribution changes while the input-to-output relationship stays the same.',
          'Concept drift: the relationship between inputs and the target changes over time.',
          'Log predictions, feature summaries, latency, and errors; alert on meaningful shifts.',
          'Shadow deployment sends live traffic to a new model without showing its output to users, so you can compare offline.'
        ],
        practice: 'For a house-price model, write one input metric and one outcome metric you would monitor after launch.'
      },
      {
        id: 'ops-portfolio',
        title: 'Ship a Portfolio Project',
        minutes: 45,
        summary: 'A strong portfolio project tells a clear story: a real problem, a simple baseline, one meaningful improvement, honest evaluation, and a short demo. The README is part of the product, not an afterthought.',
        keyPoints: [
          'Start with a problem and a baseline; then show what your improvement adds, in numbers.',
          'Report metrics on a held-out test set and include an error analysis.',
          'Write a README with problem, data, approach, results, limitations, and how to run it.',
          'State ethical risks and who could be harmed by mistakes; do not hide weak results.'
        ],
        practice: 'Write a one-paragraph project pitch: problem, data, baseline, metric, improvement, and limitation.'
      }
    ]
  }
];

export const ALL_LESSONS = MODULES.flatMap((module) =>
  module.lessons.map((lesson) => ({
    ...lesson,
    moduleId: module.id,
    moduleTitle: module.title,
    moduleAccent: module.accent
  }))
);
