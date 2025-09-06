// Enhanced positive and negative word dictionaries for sentiment analysis
const POSITIVE_WORDS = [
  // Basic positive words
  'amazing', 'awesome', 'brilliant', 'excellent', 'fantastic', 'good', 'great',
  'happy', 'incredible', 'love', 'perfect', 'positive', 'wonderful', 'best',
  'outstanding', 'superb', 'terrific', 'beautiful', 'delightful', 'magnificent',
  'spectacular', 'marvelous', 'phenomenal', 'exceptional', 'remarkable',
  // Additional positive words
  'admirable', 'agreeable', 'amusing', 'charming', 'cheerful', 'comfortable',
  'commendable', 'congenial', 'delicious', 'enjoyable', 'fabulous', 'favorable',
  'fortunate', 'glorious', 'graceful', 'gratifying', 'honest', 'hopeful',
  'inspiring', 'joyful', 'kind', 'lovely', 'lucky', 'optimistic', 'pleasant',
  'pleasing', 'promising', 'satisfying', 'splendid', 'successful', 'superior',
  'valuable', 'witty', 'worthy'
];

const NEGATIVE_WORDS = [
  // Basic negative words
  'awful', 'bad', 'terrible', 'horrible', 'hate', 'worst', 'disgusting',
  'pathetic', 'useless', 'stupid', 'annoying', 'frustrating', 'disappointing',
  'tragic', 'devastating', 'miserable', 'dreadful', 'appalling', 'atrocious',
  'abysmal', 'deplorable', 'repulsive', 'revolting', 'sickening', 'vile',
  // Additional negative words
  'aggressive', 'agonizing', 'alarming', 'angry', 'annoyed', 'anxious',
  'apprehensive', 'arrogant', 'ashamed', 'awful', 'boring', 'clumsy',
  'confused', 'creepy', 'cruel', 'dangerous', 'defeated', 'defective',
  'defiant', 'depressed', 'despicable', 'difficult', 'dirty', 'disgusted',
  'embarrassed', 'envious', 'evil', 'fearful', 'frightening', 'greedy',
  'grim', 'guilty', 'helpless', 'hopeless', 'hostile', 'ignorant',
  'irritated', 'jealous', 'lonely', 'mean', 'naughty', 'nervous',
  'obnoxious', 'outrageous', 'painful', 'petty', 'repugnant', 'scary',
  'selfish', 'silly', 'sneaky', 'tense', 'threatening', 'unhappy',
  'unpleasant', 'upset', 'weary', 'wicked', 'worried'
];

/**
 * Cleans and preprocesses text for sentiment analysis
 * @param {string} text - Raw text to process
 * @returns {string[]} - Array of cleaned words
 */
function preprocessText(text) {
  if (!text || typeof text !== 'string') return [];
  
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 1);
}

/**
 * Calculates sentiment score for given text
 * @param {string} text - Text to analyze
 * @returns {Object} - Sentiment analysis result
 */
function analyzeSentiment(text) {
  const words = preprocessText(text);
  
  if (words.length === 0) {
    return {
      score: 0,
      sentiment: 'neutral',
      confidence: 0,
      wordCount: 0
    };
  }

  let positiveCount = 0;
  let negativeCount = 0;

  words.forEach(word => {
    if (POSITIVE_WORDS.includes(word)) {
      positiveCount++;
    } else if (NEGATIVE_WORDS.includes(word)) {
      negativeCount++;
    }
  });

  const totalSentimentWords = positiveCount + negativeCount;
  const score = totalSentimentWords > 0 
    ? (positiveCount - negativeCount) / totalSentimentWords 
    : 0;

  let sentiment = 'neutral';
  if (score > 0.1) sentiment = 'positive';
  else if (score < -0.1) sentiment = 'negative';

  const confidence = totalSentimentWords / words.length;

  return {
    score: Number(score.toFixed(3)),
    sentiment,
    confidence: Number(confidence.toFixed(3)),
    wordCount: words.length,
    positiveWords: positiveCount,
    negativeWords: negativeCount
  };
}

/**
 * Analyzes sentiment of multiple text elements
 * @param {string[]} texts - Array of texts to analyze
 * @returns {Object} - Combined sentiment analysis
 */
/**
 * Analyzes sentiment of multiple text elements
 * @param {string[]} texts - Array of texts to analyze
 * @returns {Object} - Combined sentiment analysis
 */
function analyzeBulkSentiment(texts) {
  if (!Array.isArray(texts) || texts.length === 0) {
    return {
      overallScore: 0,
      overallSentiment: 'neutral',
      averageConfidence: 0,
      totalTexts: 0,
      positiveCount: 0,
      negativeCount: 0,
      neutralCount: 0,
      sentimentDistribution: { positive: 0, neutral: 0, negative: 0 }
    };
  }

  const results = texts.map(text => analyzeSentiment(text));
  const validResults = results.filter(result => result.wordCount > 0);

  if (validResults.length === 0) {
    return {
      overallScore: 0,
      overallSentiment: 'neutral',
      averageConfidence: 0,
      totalTexts: 0,
      positiveCount: 0,
      negativeCount: 0,
      neutralCount: 0,
      sentimentDistribution: { positive: 0, neutral: 1, negative: 0 }
    };
  }

  const totalScore = validResults.reduce((sum, result) => sum + result.score, 0);
  const totalConfidence = validResults.reduce((sum, result) => sum + result.confidence, 0);
  
  const sentimentCounts = validResults.reduce((counts, result) => {
    counts[result.sentiment] = (counts[result.sentiment] || 0) + 1;
    return counts;
  }, { positive: 0, neutral: 0, negative: 0 });

  const totalTexts = validResults.length;
  const averageScore = totalScore / totalTexts;
  const averageConfidence = totalConfidence / totalTexts;

  // Determine overall sentiment based on score
  let overallSentiment = 'neutral';
  if (averageScore > 0.1) overallSentiment = 'positive';
  else if (averageScore < -0.1) overallSentiment = 'negative';

  // Calculate sentiment distribution percentages
  const sentimentDistribution = {
    positive: sentimentCounts.positive / totalTexts,
    neutral: sentimentCounts.neutral / totalTexts,
    negative: sentimentCounts.negative / totalTexts
  };

  return {
    overallScore: Number(averageScore.toFixed(3)),
    overallSentiment,
    averageConfidence: Number(averageConfidence.toFixed(3)),
    totalTexts,
    positiveCount: sentimentCounts.positive,
    negativeCount: sentimentCounts.negative,
    neutralCount: sentimentCounts.neutral,
    sentimentDistribution,
    samples: validResults.length > 5 ? validResults.slice(0, 5) : validResults,
    validTexts: validResults.length
  };
}

/**
 * Gets sentiment color based on sentiment type
 * @param {string} sentiment - Sentiment type (positive, negative, neutral)
 * @returns {string} - CSS color value
 */
function getSentimentColor(sentiment) {
  const colors = {
    positive: '#4CAF50',
    negative: '#F44336',
    neutral: '#9E9E9E'
  };
  return colors[sentiment] || colors.neutral;
}

/**
 * Formats sentiment score as percentage
 * @param {number} score - Sentiment score (-1 to 1)
 * @returns {string} - Formatted percentage
 */
function formatSentimentScore(score) {
  const percentage = Math.abs(score * 100);
  return `${percentage.toFixed(1)}%`;
}

// Export functions for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  // Node.js environment
  module.exports = {
    analyzeSentiment,
    analyzeBulkSentiment,
    getSentimentColor,
    formatSentimentScore,
    preprocessText
  };
} else {
  // Browser environment
  window.SentimentAnalysis = {
    analyzeSentiment,
    analyzeBulkSentiment,
    getSentimentColor,
    formatSentimentScore,
    preprocessText
  };
}
