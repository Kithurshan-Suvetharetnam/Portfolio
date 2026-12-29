export type ArtworkVariant =
  | 'cobalt-dance'
  | 'saffron-forge'
  | 'magenta-prism'
  | 'teal-atlas';

export interface ProjectStep {
  id: string;
  stepNum: string;
  title: string;
  narrative: string;
  annotation: string;
}

export interface ArchitectureNode {
  label: string;
  detail: string;
}

export interface ProjectCaseStudyData {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  year: string;
  role: string;
  statusLabel?: string;
  mediumTag: string;
  summary: string;
  coverImage: string;
  coverAlt: string;
  liveUrl?: string;
  repositoryUrl?: string;
  problem: string;
  architectureSummary: string;
  architectureNodes: ArchitectureNode[];
  keyFeatures: string[];
  challenge: string;
  solution: string;
  metrics: { label: string; value: string }[];
  stack: string[];
  steps: ProjectStep[];
  codeSnippet: {
    filename: string;
    language: string;
    code: string;
  };
  resultsNote: string;
}

export const PROJECTS_GALLERY = {
  sheetLabel: '02 — Projects',
  heading: 'Selected Projects & Case Studies',
  subheading:
    'Web applications and AI systems built with React, PHP, MySQL, and Python NLP.',
  projects: [
    {
      id: 'ecommerce-platform',
      number: '01',
      title: 'E-Commerce Web Application',
      subtitle: 'Full-stack online store with catalog, cart, and order management',
      year: '2025',
      role: 'Full-Stack Developer',
      mediumTag: 'PHP · MySQL · JavaScript',
      summary:
        'A server-rendered e-commerce web application supporting product browsing, category filtering, persistent shopping carts, checkout validation, and an authenticated admin inventory dashboard.',
      coverImage: '/screenshots/ecommerce-platform.svg',
      coverAlt:
        'E-commerce storefront interface showing product grid, category filters, and shopping cart summary',
      repositoryUrl: '',
      problem:
        'Small local retailers needed a straightforward online storefront where customers could browse stock by category and place orders without relying on manual messaging.',
      architectureSummary: 'Browser → PHP Application → MySQL Database',
      architectureNodes: [
        { label: '01. Browser', detail: 'HTML, CSS, JS UI' },
        { label: '02. PHP App', detail: 'Routing, Auth & Cart' },
        { label: '03. MySQL DB', detail: 'Products & Orders' },
      ],
      keyFeatures: [
        'Product catalog with category filtering, search, and stock status',
        'Session-backed shopping cart and server-validated checkout flow',
        'Role-protected admin panel for adding products and updating order statuses',
        'Prepared SQL statements (PDO) to prevent SQL injection',
      ],
      challenge:
        'Preventing cart tampering and overselling when multiple users attempt to purchase low-stock items concurrently.',
      solution:
        'Calculated all order totals server-side from database prices and wrapped stock checks and order creation inside MySQL transactions.',
      metrics: [
        { label: 'Backend', value: 'PHP 8 + PDO' },
        { label: 'Database', value: 'MySQL' },
        { label: 'Auth', value: 'Session + CSRF' },
      ],
      stack: ['PHP', 'MySQL', 'HTML5', 'CSS3', 'JavaScript', 'PDO'],
      steps: [
        {
          id: 'ecom-step-1',
          stepNum: '01',
          title: 'Catalog & Filtering',
          narrative:
            'Users browse products by category, price range, and keyword search. Queries use indexed MySQL columns for fast page loads.',
          annotation: 'Browser → GET /products.php',
        },
        {
          id: 'ecom-step-2',
          stepNum: '02',
          title: 'Cart & Server Validation',
          narrative:
            'Cart items are stored in PHP sessions and validated against live MySQL inventory before checkout totals are computed on the server.',
          annotation: 'PHP Session + PDO',
        },
        {
          id: 'ecom-step-3',
          stepNum: '03',
          title: 'Transactional Order Storage',
          narrative:
            'Confirmed orders commit inside a MySQL transaction that inserts order line items and decrements product stock atomically.',
          annotation: 'BEGIN → COMMIT',
        },
      ],
      codeSnippet: {
        filename: 'checkout.php',
        language: 'php',
        code: `<?php
declare(strict_types=1);

$pdo->beginTransaction();
try {
    $total = 0.0;
    foreach ($_SESSION['cart'] as $productId => $qty) {
        $stmt = $pdo->prepare('SELECT price, stock FROM products WHERE id = ? FOR UPDATE');
        $stmt->execute([$productId]);
        $product = $stmt->fetch();

        if (!$product || $product['stock'] < $qty) {
            throw new RuntimeException('Insufficient stock for product #' . $productId);
        }

        $total += (float) $product['price'] * (int) $qty;
        $pdo->prepare('UPDATE products SET stock = stock - ? WHERE id = ?')
            ->execute([$qty, $productId]);
    }

    $orderStmt = $pdo->prepare('INSERT INTO orders (user_id, total_amount, status) VALUES (?, ?, ?)');
    $orderStmt->execute([$userId, $total, 'pending']);
    $pdo->commit();
} catch (Throwable $e) {
    $pdo->rollBack();
    throw $e;
}`,
      },
      resultsNote:
        'Delivered a working end-to-end storefront and order management workflow with server-side validation and atomic stock updates.',
    },
    {
      id: 'bankassist',
      number: '02',
      title: 'BankAssist NLP Chatbot',
      subtitle: 'Conversational banking support assistant using Python and NLP',
      year: '2025',
      role: 'AI & Backend Developer',
      mediumTag: 'Python · NLTK · React',
      summary:
        'An intent-classification chatbot that answers common banking queries (account types, loan eligibility, card services, and branch hours) with confidence thresholds and fallback handling.',
      coverImage: '/screenshots/bankassist-chatbot.svg',
      coverAlt:
        'BankAssist chatbot interface showing conversation thread, intent confidence badge, and quick reply prompts',
      repositoryUrl: '',
      problem:
        'Customers frequently wait in support queues for repetitive informational questions about banking products, fees, and branch procedures.',
      architectureSummary: 'React Chat UI → Python API → NLP Intent Classifier',
      architectureNodes: [
        { label: '01. React UI', detail: 'Chat & Quick Replies' },
        { label: '02. Python API', detail: 'Flask / FastAPI' },
        { label: '03. NLP Engine', detail: 'NLTK + scikit-learn' },
      ],
      keyFeatures: [
        'Text preprocessing pipeline with tokenization, lemmatization, and stop-word filtering',
        'TF-IDF vectorization paired with a scikit-learn classifier for intent matching',
        'Confidence threshold check that routes low-confidence queries to a human-handoff prompt',
        'Clean chat interface with suggested follow-up prompts',
      ],
      challenge:
        'Users phrase the same banking question in many ways, causing keyword-only matching to miss valid intents or return wrong answers.',
      solution:
        'Trained a TF-IDF + Logistic Regression intent classifier on curated variations per intent using NLTK preprocessing and added a confidence cutoff for safe fallback.',
      metrics: [
        { label: 'NLP Stack', value: 'NLTK + sklearn' },
        { label: 'API', value: 'Python Flask' },
        { label: 'Frontend', value: 'React' },
      ],
      stack: ['Python', 'NLTK', 'scikit-learn', 'Flask', 'React', 'JSON'],
      steps: [
        {
          id: 'bank-step-1',
          stepNum: '01',
          title: 'Text Preprocessing',
          narrative:
            'Incoming user messages are normalized, tokenized, and lemmatized with NLTK to reduce inflection noise before vectorization.',
          annotation: 'NLTK WordNetLemmatizer',
        },
        {
          id: 'bank-step-2',
          stepNum: '02',
          title: 'Intent Classification',
          narrative:
            'A TF-IDF vectorizer and trained scikit-learn classifier score candidate banking intents and extract the highest-probability match.',
          annotation: 'TF-IDF + Classifier',
        },
        {
          id: 'bank-step-3',
          stepNum: '03',
          title: 'Confidence Gate & Response',
          narrative:
            'If prediction confidence meets the threshold, the structured answer is returned; otherwise the bot asks for clarification or offers support contact.',
          annotation: 'Threshold ≥ 0.60',
        },
      ],
      codeSnippet: {
        filename: 'intent_engine.py',
        language: 'python',
        code: `from nltk.stem import WordNetLemmatizer
from nltk.tokenize import word_tokenize

lemmatizer = WordNetLemmatizer()

def predict_intent(message: str, vectorizer, model, threshold: float = 0.60):
    tokens = [lemmatizer.lemmatize(t.lower()) for t in word_tokenize(message) if t.isalnum()]
    cleaned = " ".join(tokens)
    features = vectorizer.transform([cleaned])
    probs = model.predict_proba(features)[0]
    best_idx = probs.argmax()
    confidence = float(probs[best_idx])

    if confidence < threshold:
        return {"intent": "fallback", "confidence": confidence}

    return {"intent": model.classes_[best_idx], "confidence": confidence}`,
      },
      resultsNote:
        'Handled core banking FAQ intents accurately in testing while safely escalating unrecognized queries instead of guessing.',
    },
    {
      id: 'resumeiq',
      number: '03',
      title: 'ResumeIQ',
      subtitle: 'AI resume screening and recruitment matching platform',
      year: '2026',
      role: 'Full-Stack & AI Developer',
      statusLabel: 'In progress',
      mediumTag: 'React · Python · NLP',
      summary:
        'An AI-assisted recruitment workspace that parses candidate resumes, extracts key technical skills, and ranks applicants against job descriptions with transparent match explanations.',
      coverImage: '/screenshots/resumeiq-platform.svg',
      coverAlt:
        'ResumeIQ candidate screening dashboard showing parsed skills, job match breakdown, and shortlist status',
      repositoryUrl: '',
      problem:
        'Reviewing dozens of resumes manually makes it time-consuming to compare candidate skills consistently against a job specification.',
      architectureSummary: 'React Dashboard → Python NLP Service → Structured Match Report',
      architectureNodes: [
        { label: '01. React UI', detail: 'Upload & Shortlist' },
        { label: '02. Parser', detail: 'PDF/Text Extraction' },
        { label: '03. NLP Matcher', detail: 'spaCy + TF-IDF' },
      ],
      keyFeatures: [
        'Resume text extraction and section parsing for skills and education',
        'Skill-overlap and TF-IDF similarity scoring against job descriptions',
        'Transparent breakdown showing matched vs. missing skills per candidate',
        'Recruiter shortlist view (currently expanding batch upload and export)',
      ],
      challenge:
        'Resumes arrive in varied layouts, which makes naive keyword counting penalize qualified candidates who use slightly different phrasing.',
      solution:
        'Combined normalized skill taxonomies with spaCy noun-phrase extraction and TF-IDF cosine similarity so recruiters see both the score and the exact matched terms.',
      metrics: [
        { label: 'Status', value: 'In progress' },
        { label: 'NLP', value: 'spaCy + TF-IDF' },
        { label: 'Frontend', value: 'React + TypeScript' },
      ],
      stack: ['React', 'TypeScript', 'Python', 'spaCy', 'scikit-learn', 'MySQL'],
      steps: [
        {
          id: 'riq-step-1',
          stepNum: '01',
          title: 'Resume Parsing',
          narrative:
            'Uploaded PDFs and text resumes are cleaned and segmented into skills, education, and project experience blocks.',
          annotation: 'Text Extraction',
        },
        {
          id: 'riq-step-2',
          stepNum: '02',
          title: 'Skill & Similarity Matching',
          narrative:
            'spaCy entity/phrase matching and TF-IDF similarity compare candidate profiles against the target job description.',
          annotation: 'spaCy + Cosine Sim',
        },
        {
          id: 'riq-step-3',
          stepNum: '03',
          title: 'Explainable Shortlist',
          narrative:
            'Each candidate card highlights matched skills and gaps so human reviewers can verify every ranking decision.',
          annotation: 'Transparent Scoring',
        },
      ],
      codeSnippet: {
        filename: 'matcher.py',
        language: 'python',
        code: `from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

def score_resume(resume_text: str, job_desc: str, required_skills: list[str]) -> dict:
    vec = TfidfVectorizer(stop_words="english")
    matrix = vec.fit_transform([job_desc, resume_text])
    similarity = float(cosine_similarity(matrix[0:1], matrix[1:2])[0][0])

    lowered = resume_text.lower()
    matched = [skill for skill in required_skills if skill.lower() in lowered]
    missing = [skill for skill in required_skills if skill.lower() not in lowered]

    return {
        "similarity_score": round(similarity * 100, 1),
        "matched_skills": matched,
        "missing_skills": missing,
    }`,
      },
      resultsNote:
        'Core parsing and explainable skill-matching prototype are working; batch export and recruiter workflow refinements are in progress.',
    },
  ] as ProjectCaseStudyData[],
};
