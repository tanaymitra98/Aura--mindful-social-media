class AuraContentScript {
  constructor() {
      this.isSessionActive = false;
      this.sessionTimer = null;
      this.blurOverlay = null;
      this.sessionDialog = null;
      this.supportedSites = [
          'instagram.com', 'tiktok.com', 'x.com', 
          'facebook.com', 'linkedin.com', 'youtube.com'
      ];
      this.hatefulWords = [
          // Hateful words
          'hate', 'ugly', 'stupid', 'failure', 'worthless', 'mob', 'violence', 
          'attack', 'kill', 'harm', 'bad', 'terrible', 'awful', 'fuck', 'fucker',
          'bitch', 'asshole', 'dick', 'pussy', 'cunt', 'whore', 'slut', 'dickhead',
          'motherfucker', 'bullshit', 'shit', 'ass', 'bastard', 'dickwad', 'dipshit',
          'dumbass', 'fuckwit', 'jackass', 'prick', 'retard', 'shithead', 'twat',
          'wanker', 'cock', 'douche', 'douchebag', 'fag', 'faggot', 'piss', 'pissed',
          'pissed off', 'prick', 'pussy', 'shit', 'son of a bitch', 'turd', 'wank',
          'arse', 'arsehole', 'bellend', 'bint', 'bollocks', 'bugger', 'choad',
          'clunge', 'cockwomble', 'crikey', 'dickweed', 'fanny', 'feck', 'gobshite',
          'knob', 'knobhead', 'minge', 'minger', 'munter', 'nonce', 'pissed',
          'pissflaps', 'prickteaser', 'pussy', 'slag', 'slapper', 'spastic', 'spaz',
          'tosser', 'turd', 'twunt', 'wanker', 'wankstain', 'wazzock', 'bellend',
          'berk', 'bollocks', 'choad', 'clunge', 'cockwomble', 'crikey', 'dickweed',
          'fanny', 'feck', 'gobshite', 'knob', 'knobhead', 'minge', 'minger',
          'munter', 'nonce', 'pissed', 'pissflaps', 'prickteaser', 'slag',
          'slapper', 'spastic', 'spaz', 'tosser', 'twunt', 'wankstain', 'wazzock',
          
          // Religious terms
          'god', 'jesus', 'allah', 'buddha', 'hindu', 'muslim', 'islam', 'christian', 
          'jew', 'judaism', 'bible', 'quran', 'torah', 'church', 'mosque', 'temple',
          'pray', 'worship', 'faith', 'holy', 'sin', 'hell', 'heaven', 'satan', 'devil',
          'prophet', 'jesus christ', 'mohammed', 'buddhism', 'sikh', 'sikhism',
          'atheist', 'agnostic', 'baptist', 'catholic', 'protestant', 'hinduism',
          'krishna', 'shiva', 'vishnu', 'brahman', 'dharma', 'karma', 'moksha',
          'torah', 'talmud', 'synagogue', 'rabbi', 'imam', 'priest', 'pastor', 'pope',
          'baptism', 'eucharist', 'communion', 'hajj', 'ramadan', 'eid', 'diwali',
          'hanukkah', 'passover', 'easter', 'christmas', 'vedas', 'upanishads',
          'bhagavad gita', 'bible study', 'church service', 'sermon', 'gospel',
          'missionary', 'convert', 'proselytize', 'evangelize', 'religious', 'spiritual',
          
          // Political and hate news terms
          'politics', 'political', 'election', 'campaign', 'vote', 'voting', 'ballot',
          'democrat', 'republican', 'liberal', 'conservative', 'leftist', 'rightist',
          'trump', 'biden', 'clinton', 'obama', 'reagan', 'bush', 'harris', 'pence',
          'congress', 'senate', 'house', 'senator', 'representative', 'governor',
          'mayor', 'president', 'vice president', 'cabinet', 'administration',
          'impeachment', 'scandal', 'corruption', 'lobbyist', 'lobbying',
          'fascist', 'nazi', 'hitler', 'stalin', 'communist', 'socialist',
          'racist', 'racism', 'white supremacy', 'supremacist', 'kkk', 'klan',
          'antisemitic', 'antisemitism', 'homophobic', 'homophobia', 'transphobic',
          'transphobia', 'sexist', 'sexism', 'misogynist', 'misogyny',
          'xenophobic', 'xenophobia', 'islamophobic', 'islamophobia',
          'hate speech', 'hate crime', 'terrorist', 'terrorism', 'extremist',
          'radical', 'radicalization', 'conspiracy', 'conspiracy theory',
          'qanon', 'pizzagate', 'deep state', 'shadow government',
          'fake news', 'disinformation', 'misinformation', 'propaganda',
          'war', 'conflict', 'invasion', 'occupation', 'genocide', 'ethnic cleansing',
          'refugee', 'migrant', 'immigration', 'border', 'wall', 'deportation',
          'protest', 'riot', 'looting', 'unrest', 'civil war', 'revolution',
          'coup', 'coup attempt', 'insurrection', 'rebellion', 'uprising',
          'martial law', 'emergency', 'crisis', 'catastrophe', 'disaster',
          'pandemic', 'epidemic', 'outbreak', 'lockdown', 'quarantine',
          'vaccine', 'vaccination', 'anti-vax', 'anti-vaccine', 'anti-mask',
          'climate change', 'global warming', 'environment', 'pollution',
          'abortion', 'pro-life', 'pro-choice', 'reproductive rights',
          'gun control', 'second amendment', 'nra', 'firearms', 'weapons',
          'police', 'law enforcement', 'brutality', 'shooting', 'killing',
          'black lives matter', 'blm', 'all lives matter', 'blue lives matter',
          'defund police', 'police reform', 'criminal justice', 'prison',
          'incarceration', 'mass incarceration', 'death penalty', 'execution',
          'capital punishment', 'life sentence', 'parole', 'probation',
          'court', 'judge', 'jury', 'trial', 'verdict', 'sentence', 'appeal',
          'supreme court', 'federal court', 'state court', 'district court',
          'constitution', 'amendment', 'bill of rights', 'freedom of speech',
          'first amendment', 'second amendment', 'fourth amendment', 'fifth amendment',
          'due process', 'equal protection', 'civil rights', 'human rights',
          'discrimination', 'segregation', 'integration', 'diversity', 'inclusion',
          'affirmative action', 'quota', 'preference', 'privilege', 'oppression',
          'systemic racism', 'institutional racism', 'structural racism',
          'white privilege', 'male privilege', 'straight privilege', 'cis privilege',
          'microaggression', 'unconscious bias', 'implicit bias', 'explicit bias',
          'stereotype', 'stereotyping', 'prejudice', 'bigotry', 'intolerance',
          'hate group', 'hate organization', 'extremist group', 'terrorist group',
          'militia', 'paramilitary', 'vigilante', 'vigilantism', 'mob justice',
          'lynching', 'hanging', 'burning', 'cross burning', 'swastika',
          'confederate flag', 'rebel flag', 'southern cross', 'stars and bars',
          'white power', 'white pride', 'aryan', 'aryan nation', 'skinhead',
          'neo-nazi', 'neo-confederate', 'alt-right', 'alt-left', 'antifa',
          'boogaloo', 'proud boys', 'oath keepers', 'three percenters',
          'militia movement', 'sovereign citizen', 'sovereign movement',
          'tax protest', 'tax resistance', 'government overreach', 'tyranny',
          'authoritarian', 'totalitarian', 'dictator', 'dictatorship', 'autocracy',
          'oligarchy', 'plutocracy', 'kleptocracy', 'cronyism', 'nepotism',
          'gerrymandering', 'voter suppression', 'voter fraud', 'election fraud',
          'ballot harvesting', 'ballot stuffing', 'dead voters', 'illegal voters',
          'foreign interference', 'election interference', 'hacking', 'cyber attack',
          'russia', 'china', 'iran', 'north korea', 'foreign agent', 'spy',
          'espionage', 'treason', 'traitor', 'unpatriotic', 'anti-american',
          'unamerican', 'america first', 'make america great again', 'maga',
          'build the wall', 'drain the swamp', 'lock her up', 'crooked hillary',
          'sleepy joe', 'brandon', 'let\'s go brandon', 'dark brandon',
          'woke', 'wokeness', 'cancel culture', 'political correctness',
          'virtue signaling', 'snowflake', 'snowflake generation', 'millennial',
          'gen z', 'boomer', 'ok boomer', 'karen', 'chad', 'stacy', 'becky',
          'incel', 'redpill', 'blackpill', 'bluepill', 'mgtow', 'men going their own way',
          'pickup artist', 'pua', 'red pill', 'alpha male', 'beta male', 'sigma male',
          'cuck', 'cuckold', 'soy boy', 'soy', 'soyjak', 'chad', 'gigachad',
          'based', 'cringe', 'normie', 'boomer', 'zoomer', 'doomer', 'gloomer',
          'tankie', 'tank', 'commie', 'commie', 'commie', 'socialist', 'marxist',
          'leninist', 'maoist', 'stalinist', 'trotskyist', 'anarchist', 'anarchism',
          'libertarian', 'libertarianism', 'minarchist', 'anarcho-capitalist',
          'anarcho-communist', 'anarcho-syndicalist', 'mutualist', 'individualist',
          'collectivist', 'statist', 'authoritarian', 'totalitarian', 'fascist',
          'nazi', 'hitler', 'mussolini', 'franco', 'salazar', 'peron', 'castro',
          'che guevara', 'mao', 'stalin', 'lenin', 'trotsky', 'marx', 'engels',
          'kropotkin', 'bakunin', 'proudhon', 'stirner', 'godspeed', 'tucker',
          'carlson', 'hannity', 'ingraham', 'pirro', 'watters', 'gutfeld',
          'maddow', 'cooper', 'lemon', 'cuomo', 'meyers', 'colbert', 'noah',
          'oliver', 'bee', 'maher', 'stewart', 'daily show', 'colbert report',
          'fox news', 'cnn', 'msnbc', 'abc news', 'cbs news', 'nbc news',
          'pbs', 'npr', 'bbc', 'reuters', 'associated press', 'ap news',
          'bloomberg', 'wall street journal', 'new york times', 'washington post',
          'usa today', 'los angeles times', 'chicago tribune', 'boston globe',
          'miami herald', 'dallas morning news', 'houston chronicle', 'denver post',
          'seattle times', 'san francisco chronicle', 'arizona republic',
          'philadelphia inquirer', 'detroit free press', 'cleveland plain dealer',
          'atlanta journal-constitution', 'orlando sentinel', 'tampa bay times',
          'sun sentinel', 'miami herald', 'palm beach post', 'south florida sun sentinel',
          'newsmax', 'oann', 'one america news', 'breitbart', 'daily caller',
          'daily wire', 'the federalist', 'national review', 'weekly standard',
          'new yorker', 'atlantic', 'harpers', 'mother jones', 'nation',
          'progressive', 'jacobin', 'democracy now', 'intercept', 'truthout',
          'common dreams', 'raw story', 'huffpost', 'huffington post', 'buzzfeed',
          'vice', 'vox', 'slate', 'salon', 'alternet', 'thinkprogress',
          'talking points memo', 'politico', 'the hill', 'roll call', 'c-span',
          'c-span2', 'c-span3', 'book tv', 'american history tv', 'q&a',
          'washington journal', 'newsmakers', 'after words', 'in depth',
          'prime minister\'s questions', 'question time', 'first ministers\' questions',
          'question period', 'question time', 'prime minister\'s questions',
          'first ministers\' questions', 'question period', 'question time',
          'prime minister\'s questions', 'first ministers\' questions',
          'question period', 'question time', 'prime minister\'s questions',
          'first ministers\' questions', 'question period', 'question time'
      ];
      this.userTriggerWords = [];
      this.sentimentWords = { positive: [], negative: [] };
      this.comparisonPhrases = [];
      this.hatefulWordsSet = new Set();
      
      // Time tracking properties
      this.startTime = Date.now();
      this.currentSite = this.getCurrentWebsite();
      this.isTimeTracked = false;
      
      this.init();
  }
  
  async init() {
      console.log('Aura content script initialized');
      await this.loadUserTriggerWords();
      await this.loadSentimentWords();
      await this.loadComparisonPhrases();
      this.updateWordSet();
      this.checkAutoPopup();
      this.setupMessageListener();
      this.checkExistingSession();
      this.setupSimpleBlocking();
      this.setupTimeTracking();
      
      // Add test function to window for debugging
      window.testAuraBlocking = () => {
          console.log('Testing Aura blocking...');
          this.scanAndBlurPosts();
      };
  }
  
  checkAutoPopup() {
      const currentUrl = window.location.href;
      const isSupported = this.supportedSites.some(site => 
          currentUrl.includes(site)
      );
      
      if (isSupported) {
          // Check if user hasn't started a session recently
          this.checkShouldShowAutoPopup();
      }
  }
  
  async checkShouldShowAutoPopup() {
      try {
          const result = await chrome.storage.local.get(['lastAutoPopup', 'currentSession']);
          const now = Date.now();
          const lastPopup = result.lastAutoPopup || 0;
          const currentSession = result.currentSession;
          
          // Don't show if already in session or shown recently (within 30 minutes)
          if (currentSession || (now - lastPopup) < 30 * 60 * 1000) {
              return;
          }
          
          // Show auto popup after 5 seconds
          setTimeout(() => {
              this.showAutoSessionPopup();
          }, 5000);
          
      } catch (error) {
          console.error('Error checking auto popup:', error);
      }
  }
  
  showAutoSessionPopup() {
      const popup = document.createElement('div');
      popup.id = 'aura-auto-popup';
      popup.innerHTML = `
          <div style="position: fixed; top: 20px; right: 20px; z-index: 10000; 
                      background: white; border: 2px solid #4CAF50; border-radius: 10px; 
                      padding: 20px; box-shadow: 0 4px 20px rgba(0,0,0,0.3); font-family: Arial;">
              <h3 style="margin: 0 0 10px 0; color: #333;">🧘 Start Mindful Browsing?</h3>
              <p style="margin: 0 0 15px 0; font-size: 14px; color: #666;">
                  Would you like to start a mindful session on this site?
              </p>
              <div style="display: flex; gap: 10px;">
                  <button id="aura-start-session" style="background: #4CAF50; color: white; 
                          border: none; padding: 8px 16px; border-radius: 5px; cursor: pointer;">
                      Start Session
                  </button>
                  <button id="aura-dismiss" style="background: #ccc; color: #333; 
                          border: none; padding: 8px 16px; border-radius: 5px; cursor: pointer;">
                      Not Now
                  </button>
              </div>
          </div>
      `;
      
      document.body.appendChild(popup);
      
      // Add event listeners
      document.getElementById('aura-start-session').onclick = () => {
          this.createSessionDialog();
          popup.remove();
      };
      
      document.getElementById('aura-dismiss').onclick = () => {
          chrome.storage.local.set({ lastAutoPopup: Date.now() });
          popup.remove();
      };
      
      // Auto dismiss after 10 seconds
      setTimeout(() => {
          if (popup.parentNode) {
              chrome.storage.local.set({ lastAutoPopup: Date.now() });
              popup.remove();
          }
      }, 10000);
  }
  
  createSessionDialog() {
      if (this.sessionDialog) return;
      
      this.sessionDialog = document.createElement('div');
      this.sessionDialog.id = 'aura-session-dialog';
      this.sessionDialog.innerHTML = `
          <div style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; 
                      background: rgba(0,0,0,0.8); z-index: 10001; display: flex; 
                      align-items: center; justify-content: center; font-family: Arial;">
              <div style="background: white; padding: 30px; border-radius: 15px; 
                          max-width: 400px; text-align: center;">
                  <h2 style="margin: 0 0 20px 0; color: #333;">🧘 Start Mindful Session</h2>
                  
                  <div style="margin-bottom: 20px;">
                      <label style="display: block; margin-bottom: 10px; color: #666;">
                          What's your intention for this session?
                      </label>
                      <select id="aura-intention" style="width: 100%; padding: 10px; border: 1px solid #ddd; 
                              border-radius: 5px; font-size: 16px;">
                          <option value="quick check">Quick Check</option>
                          <option value="connect with friends">Connect with Friends</option>
                          <option value="learn something">Learn Something</option>
                          <option value="creative inspiration">Creative Inspiration</option>
                          <option value="entertainment">Entertainment</option>
                      </select>
                  </div>
                  
                  <div style="margin-bottom: 20px;">
                      <label style="display: block; margin-bottom: 10px; color: #666;">
                          How long do you want to spend? (minutes)
                      </label>
                      <input type="number" id="aura-time-limit" value="15" min="1" max="120"
                             style="width: 100%; padding: 10px; border: 1px solid #ddd; 
                             border-radius: 5px; font-size: 16px;">
                  </div>
                  
                  <div style="display: flex; gap: 10px; justify-content: center;">
                      <button id="aura-start-btn" style="background: #4CAF50; color: white; 
                              border: none; padding: 12px 24px; border-radius: 8px; 
                              font-size: 16px; cursor: pointer;">
                          Start Session
                      </button>
                      <button id="aura-cancel-btn" style="background: #ccc; color: #333; 
                              border: none; padding: 12px 24px; border-radius: 8px; 
                              font-size: 16px; cursor: pointer;">
                          Cancel
                      </button>
                  </div>
              </div>
          </div>
      `;
      
      document.body.appendChild(this.sessionDialog);
      
      // Add event listeners
      document.getElementById('aura-start-btn').onclick = () => {
          const intention = document.getElementById('aura-intention').value;
          const timeLimit = parseInt(document.getElementById('aura-time-limit').value);
          this.startSession(intention, timeLimit);
      };
      
      document.getElementById('aura-cancel-btn').onclick = () => {
          this.sessionDialog.remove();
          this.sessionDialog = null;
      };
  }
  
  async startSession(intention, timeLimit) {
      const sessionData = {
          startTime: Date.now(),
          intention: intention,
          timeLimit: timeLimit,
          nudgesShown: 0
      };
      
      await chrome.storage.local.set({ currentSession: sessionData });
      
      this.isSessionActive = true;
      this.sessionDialog.remove();
      this.sessionDialog = null;
      
      // Set timer for session end
      this.sessionTimer = setTimeout(() => {
          this.handleSessionExpiry();
      }, timeLimit * 60 * 1000);
      
      console.log('Session started:', sessionData);
  }
  
  handleSessionExpiry() {
      this.blurPage();
      this.showContinueDialog();
  }
  
  blurPage() {
      if (this.blurOverlay) return;
      
      this.blurOverlay = document.createElement('div');
      this.blurOverlay.id = 'aura-blur-overlay';
      this.blurOverlay.style.cssText = `
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          backdrop-filter: blur(15px);
          background: rgba(0, 0, 0, 0.5);
          z-index: 999999;
          pointer-events: none;
      `;
      
      // Add website-specific blocking
      this.addWebsiteSpecificBlocking();
      
      document.body.appendChild(this.blurOverlay);
  }
  
  addWebsiteSpecificBlocking() {
      const currentUrl = window.location.href;
      
      // Block video autoplay on YouTube
      if (currentUrl.includes('youtube.com')) {
          this.blockYouTubeAutoplay();
      }
      
      // Block infinite scroll on social media
      if (currentUrl.includes('instagram.com') || currentUrl.includes('tiktok.com') || 
          currentUrl.includes('x.com') || currentUrl.includes('facebook.com')) {
          this.blockInfiniteScroll();
      }
      
      // Enhanced blocking for X.com (Twitter)
      if (currentUrl.includes('x.com') || currentUrl.includes('twitter.com')) {
          this.blockXContent();
      }
      
      // Block notifications and distractions
      this.blockNotifications();
  }
  
  blockYouTubeAutoplay() {
      // Find and pause all video elements
      const videos = document.querySelectorAll('video');
      videos.forEach(video => {
          video.pause();
          video.autoplay = false;
          video.muted = true;
      });
      
      // Block autoplay on new videos
      const observer = new MutationObserver((mutations) => {
          mutations.forEach((mutation) => {
              mutation.addedNodes.forEach((node) => {
                if (node.nodeType === 1) { // Element node
                    const videos = node.querySelectorAll ? node.querySelectorAll('video') : [];
                    videos.forEach(video => {
                        video.pause();
                        video.autoplay = false;
                        video.muted = true;
                    });
                }
            });
          });
      });
      
      observer.observe(document.body, { childList: true, subtree: true });
  }
  
  blockInfiniteScroll() {
      // Disable scroll events that trigger infinite loading
      let scrollBlocked = false;
      
      const blockScroll = (e) => {
          if (scrollBlocked) {
              e.preventDefault();
              e.stopPropagation();
              return false;
          }
      };
      
      // Block scroll after session ends
      document.addEventListener('scroll', blockScroll, { passive: false });
      document.addEventListener('wheel', blockScroll, { passive: false });
      document.addEventListener('touchmove', blockScroll, { passive: false });
      
      // Block keyboard navigation
      document.addEventListener('keydown', (e) => {
          if (scrollBlocked && (e.key === 'ArrowDown' || e.key === 'ArrowUp' || 
              e.key === 'PageDown' || e.key === 'PageUp' || e.key === 'End' || e.key === 'Home')) {
              e.preventDefault();
              e.stopPropagation();
          }
      });
      
      // Set flag when session ends
      this.scrollBlocked = true;
  }
  
  blockXContent() {
      console.log('Blocking X.com political and hate content');
      
      // Block trending topics and hashtags
      this.blockTrendingTopics();
      
      // Block political accounts and content
      this.blockPoliticalAccounts();
      
      // Block news content
      this.blockNewsContent();
      
      // Block hate speech and toxic content
      this.blockHateContent();
      
      // Block political ads
      this.blockPoliticalAds();
  }

  blockTrendingTopics() {
      // Block trending topics section
      const trendingSelectors = [
          '[data-testid="trending"]',
          '[data-testid="trending-item"]',
          '[aria-label*="trending"]',
          '[aria-label*="Trending"]',
          '.trending',
          '.trends',
          '[role="complementary"]'
      ];
      
      trendingSelectors.forEach(selector => {
          const elements = document.querySelectorAll(selector);
          elements.forEach(el => {
              el.style.display = 'none';
              el.style.visibility = 'hidden';
              el.style.height = '0';
              el.style.overflow = 'hidden';
          });
      });
  }

  blockPoliticalAccounts() {
      // Block known political accounts and handles
      const politicalHandles = [
          'realdonaldtrump', 'joebiden', 'kamalaharris', 'mikepence',
          'hillaryclinton', 'barackobama', 'georgewbush', 'billclinton',
          'nancypelosi', 'chuckschumer', 'mitchmcconnell', 'kevinmccarthy',
          'alexandriaocasiocortez', 'bernie', 'elizabethwarren', 'pete',
          'andrewyang', 'tulsi', 'amyklobuchar', 'michaelbennet',
          'tomsteyer', 'devalpatrick', 'corybooker', 'julian',
          'mariannewilliamson', 'johndelaney', 'sethmoulton', 'timryan',
          'waynemessam', 'stevebullock', 'jayinslee', 'johnhickenlooper',
          'mikegravel', 'wayne', 'steve', 'jay', 'john', 'mike',
          'foxnews', 'cnn', 'msnbc', 'abc', 'cbs', 'nbc', 'pbs',
          'breitbart', 'dailycaller', 'dailywire', 'newsmax', 'oann',
          'huffpost', 'buzzfeed', 'vice', 'vox', 'slate', 'salon',
          'politico', 'thehill', 'rollcall', 'cspan', 'newyorker',
          'atlantic', 'harpers', 'motherjones', 'nation', 'progressive',
          'jacobin', 'democracynow', 'intercept', 'truthout', 'commondreams',
          'rawstory', 'alternet', 'thinkprogress', 'talkingpointsmemo'
      ];
      
      politicalHandles.forEach(handle => {
          const selectors = [
              `[href*="/${handle}"]`,
              `[href*="@${handle}"]`,
              `[data-testid*="${handle}"]`,
              `[aria-label*="${handle}"]`
          ];
          
          selectors.forEach(selector => {
              const elements = document.querySelectorAll(selector);
              elements.forEach(el => {
                  el.style.display = 'none';
                  el.style.visibility = 'hidden';
              });
          });
      });
  }

  blockNewsContent() {
      // Block news-related content
      const newsSelectors = [
          '[data-testid="news"]',
          '[aria-label*="news"]',
          '[aria-label*="News"]',
          '.news',
          '[href*="/news"]',
          '[href*="/breaking"]',
          '[href*="/politics"]',
          '[href*="/election"]',
          '[href*="/campaign"]',
          '[href*="/vote"]',
          '[href*="/voting"]',
          '[href*="/ballot"]',
          '[href*="/impeachment"]',
          '[href*="/scandal"]',
          '[href*="/corruption"]',
          '[href*="/conspiracy"]',
          '[href*="/qanon"]',
          '[href*="/pizzagate"]',
          '[href*="/deepstate"]',
          '[href*="/shadowgovernment"]',
          '[href*="/fakenews"]',
          '[href*="/disinformation"]',
          '[href*="/misinformation"]',
          '[href*="/propaganda"]',
          '[href*="/war"]',
          '[href*="/conflict"]',
          '[href*="/invasion"]',
          '[href*="/occupation"]',
          '[href*="/genocide"]',
          '[href*="/ethniccleansing"]',
          '[href*="/refugee"]',
          '[href*="/migrant"]',
          '[href*="/immigration"]',
          '[href*="/border"]',
          '[href*="/wall"]',
          '[href*="/deportation"]',
          '[href*="/protest"]',
          '[href*="/riot"]',
          '[href*="/looting"]',
          '[href*="/unrest"]',
          '[href*="/civilwar"]',
          '[href*="/revolution"]',
          '[href*="/coup"]',
          '[href*="/coupattempt"]',
          '[href*="/insurrection"]',
          '[href*="/rebellion"]',
          '[href*="/uprising"]',
          '[href*="/martiallaw"]',
          '[href*="/emergency"]',
          '[href*="/crisis"]',
          '[href*="/catastrophe"]',
          '[href*="/disaster"]',
          '[href*="/pandemic"]',
          '[href*="/epidemic"]',
          '[href*="/outbreak"]',
          '[href*="/lockdown"]',
          '[href*="/quarantine"]',
          '[href*="/vaccine"]',
          '[href*="/vaccination"]',
          '[href*="/antivax"]',
          '[href*="/antivaccine"]',
          '[href*="/antimask"]',
          '[href*="/climatechange"]',
          '[href*="/globalwarming"]',
          '[href*="/environment"]',
          '[href*="/pollution"]',
          '[href*="/abortion"]',
          '[href*="/prolife"]',
          '[href*="/prochoice"]',
          '[href*="/reproductiverights"]',
          '[href*="/guncontrol"]',
          '[href*="/secondamendment"]',
          '[href*="/nra"]',
          '[href*="/firearms"]',
          '[href*="/weapons"]',
          '[href*="/police"]',
          '[href*="/lawenforcement"]',
          '[href*="/brutality"]',
          '[href*="/shooting"]',
          '[href*="/killing"]',
          '[href*="/blacklivesmatter"]',
          '[href*="/blm"]',
          '[href*="/alllivesmatter"]',
          '[href*="/bluelivesmatter"]',
          '[href*="/defundpolice"]',
          '[href*="/policereform"]',
          '[href*="/criminaljustice"]',
          '[href*="/prison"]',
          '[href*="/incarceration"]',
          '[href*="/massincarceration"]',
          '[href*="/deathpenalty"]',
          '[href*="/execution"]',
          '[href*="/capitalpunishment"]',
          '[href*="/lifesentence"]',
          '[href*="/parole"]',
          '[href*="/probation"]',
          '[href*="/court"]',
          '[href*="/judge"]',
          '[href*="/jury"]',
          '[href*="/trial"]',
          '[href*="/verdict"]',
          '[href*="/sentence"]',
          '[href*="/appeal"]',
          '[href*="/supremecourt"]',
          '[href*="/federalcourt"]',
          '[href*="/statecourt"]',
          '[href*="/districtcourt"]',
          '[href*="/constitution"]',
          '[href*="/amendment"]',
          '[href*="/billofrights"]',
          '[href*="/freedomofspeech"]',
          '[href*="/firstamendment"]',
          '[href*="/secondamendment"]',
          '[href*="/fourthamendment"]',
          '[href*="/fifthamendment"]',
          '[href*="/dueprocess"]',
          '[href*="/equalprotection"]',
          '[href*="/civilrights"]',
          '[href*="/humanrights"]',
          '[href*="/discrimination"]',
          '[href*="/segregation"]',
          '[href*="/integration"]',
          '[href*="/diversity"]',
          '[href*="/inclusion"]',
          '[href*="/affirmativeaction"]',
          '[href*="/quota"]',
          '[href*="/preference"]',
          '[href*="/privilege"]',
          '[href*="/oppression"]',
          '[href*="/systemicracism"]',
          '[href*="/institutionalracism"]',
          '[href*="/structuralracism"]',
          '[href*="/whiteprivilege"]',
          '[href*="/maleprivilege"]',
          '[href*="/straightprivilege"]',
          '[href*="/cisprivilege"]',
          '[href*="/microaggression"]',
          '[href*="/unconsciousbias"]',
          '[href*="/implicitbias"]',
          '[href*="/explicitbias"]',
          '[href*="/stereotype"]',
          '[href*="/stereotyping"]',
          '[href*="/prejudice"]',
          '[href*="/bigotry"]',
          '[href*="/intolerance"]',
          '[href*="/hategroup"]',
          '[href*="/hateorganization"]',
          '[href*="/extremistgroup"]',
          '[href*="/terroristgroup"]',
          '[href*="/militia"]',
          '[href*="/paramilitary"]',
          '[href*="/vigilante"]',
          '[href*="/vigilantism"]',
          '[href*="/mobjustice"]',
          '[href*="/lynching"]',
          '[href*="/hanging"]',
          '[href*="/burning"]',
          '[href*="/crossburning"]',
          '[href*="/swastika"]',
          '[href*="/confederateflag"]',
          '[href*="/rebelflag"]',
          '[href*="/southerncross"]',
          '[href*="/starsandbars"]',
          '[href*="/whitepower"]',
          '[href*="/whitepride"]',
          '[href*="/aryan"]',
          '[href*="/aryannation"]',
          '[href*="/skinhead"]',
          '[href*="/neonazi"]',
          '[href*="/neoconfederate"]',
          '[href*="/altright"]',
          '[href*="/altleft"]',
          '[href*="/antifa"]',
          '[href*="/boogaloo"]',
          '[href*="/proudboys"]',
          '[href*="/oathkeepers"]',
          '[href*="/threepercenters"]',
          '[href*="/militiamovement"]',
          '[href*="/sovereigncitizen"]',
          '[href*="/sovereignmovement"]',
          '[href*="/taxprotest"]',
          '[href*="/taxresistance"]',
          '[href*="/governmentoverreach"]',
          '[href*="/tyranny"]',
          '[href*="/authoritarian"]',
          '[href*="/totalitarian"]',
          '[href*="/dictator"]',
          '[href*="/dictatorship"]',
          '[href*="/autocracy"]',
          '[href*="/oligarchy"]',
          '[href*="/plutocracy"]',
          '[href*="/kleptocracy"]',
          '[href*="/cronyism"]',
          '[href*="/nepotism"]',
          '[href*="/gerrymandering"]',
          '[href*="/votersuppression"]',
          '[href*="/voterfraud"]',
          '[href*="/electionfraud"]',
          '[href*="/ballotharvesting"]',
          '[href*="/ballotstuffing"]',
          '[href*="/deadvoters"]',
          '[href*="/illegalvoters"]',
          '[href*="/foreigninterference"]',
          '[href*="/electioninterference"]',
          '[href*="/hacking"]',
          '[href*="/cyberattack"]',
          '[href*="/russia"]',
          '[href*="/china"]',
          '[href*="/iran"]',
          '[href*="/northkorea"]',
          '[href*="/foreignagent"]',
          '[href*="/spy"]',
          '[href*="/espionage"]',
          '[href*="/treason"]',
          '[href*="/traitor"]',
          '[href*="/unpatriotic"]',
          '[href*="/antiamerican"]',
          '[href*="/unamerican"]',
          '[href*="/americafirst"]',
          '[href*="/makeamericagreatagain"]',
          '[href*="/maga"]',
          '[href*="/buildthewall"]',
          '[href*="/draintheswamp"]',
          '[href*="/lockherup"]',
          '[href*="/crookedhillary"]',
          '[href*="/sleepyjoe"]',
          '[href*="/brandon"]',
          '[href*="/letsgobrandon"]',
          '[href*="/darkbrandon"]',
          '[href*="/woke"]',
          '[href*="/wokeness"]',
          '[href*="/cancelculture"]',
          '[href*="/politicalcorrectness"]',
          '[href*="/virtuesignaling"]',
          '[href*="/snowflake"]',
          '[href*="/snowflakegeneration"]',
          '[href*="/millennial"]',
          '[href*="/genz"]',
          '[href*="/boomer"]',
          '[href*="/okboomer"]',
          '[href*="/karen"]',
          '[href*="/chad"]',
          '[href*="/stacy"]',
          '[href*="/becky"]',
          '[href*="/incel"]',
          '[href*="/redpill"]',
          '[href*="/blackpill"]',
          '[href*="/bluepill"]',
          '[href*="/mgtow"]',
          '[href*="/mengoingtheirownway"]',
          '[href*="/pickupartist"]',
          '[href*="/pua"]',
          '[href*="/redpill"]',
          '[href*="/alphamale"]',
          '[href*="/betamale"]',
          '[href*="/sigmamale"]',
          '[href*="/cuck"]',
          '[href*="/cuckold"]',
          '[href*="/soyboy"]',
          '[href*="/soy"]',
          '[href*="/soyjak"]',
          '[href*="/gigachad"]',
          '[href*="/based"]',
          '[href*="/cringe"]',
          '[href*="/normie"]',
          '[href*="/zoomer"]',
          '[href*="/doomer"]',
          '[href*="/gloomer"]',
          '[href*="/tankie"]',
          '[href*="/tank"]',
          '[href*="/commie"]',
          '[href*="/socialist"]',
          '[href*="/marxist"]',
          '[href*="/leninist"]',
          '[href*="/maoist"]',
          '[href*="/stalinist"]',
          '[href*="/trotskyist"]',
          '[href*="/anarchist"]',
          '[href*="/anarchism"]',
          '[href*="/libertarian"]',
          '[href*="/libertarianism"]',
          '[href*="/minarchist"]',
          '[href*="/anarchocapitalist"]',
          '[href*="/anarchocommunist"]',
          '[href*="/anarchosyndicalist"]',
          '[href*="/mutualist"]',
          '[href*="/individualist"]',
          '[href*="/collectivist"]',
          '[href*="/statist"]',
          '[href*="/fascist"]',
          '[href*="/nazi"]',
          '[href*="/hitler"]',
          '[href*="/mussolini"]',
          '[href*="/franco"]',
          '[href*="/salazar"]',
          '[href*="/peron"]',
          '[href*="/castro"]',
          '[href*="/cheguevara"]',
          '[href*="/mao"]',
          '[href*="/stalin"]',
          '[href*="/lenin"]',
          '[href*="/trotsky"]',
          '[href*="/marx"]',
          '[href*="/engels"]',
          '[href*="/kropotkin"]',
          '[href*="/bakunin"]',
          '[href*="/proudhon"]',
          '[href*="/stirner"]',
          '[href*="/godspeed"]',
          '[href*="/tucker"]',
          '[href*="/carlson"]',
          '[href*="/hannity"]',
          '[href*="/ingraham"]',
          '[href*="/pirro"]',
          '[href*="/watters"]',
          '[href*="/gutfeld"]',
          '[href*="/maddow"]',
          '[href*="/cooper"]',
          '[href*="/lemon"]',
          '[href*="/cuomo"]',
          '[href*="/meyers"]',
          '[href*="/colbert"]',
          '[href*="/noah"]',
          '[href*="/oliver"]',
          '[href*="/bee"]',
          '[href*="/maher"]',
          '[href*="/stewart"]',
          '[href*="/dailyshow"]',
          '[href*="/colbertreport"]',
          '[href*="/foxnews"]',
          '[href*="/cnn"]',
          '[href*="/msnbc"]',
          '[href*="/abcnews"]',
          '[href*="/cbsnews"]',
          '[href*="/nbcnews"]',
          '[href*="/pbs"]',
          '[href*="/npr"]',
          '[href*="/bbc"]',
          '[href*="/reuters"]',
          '[href*="/associatedpress"]',
          '[href*="/apnews"]',
          '[href*="/bloomberg"]',
          '[href*="/wallstreetjournal"]',
          '[href*="/newyorktimes"]',
          '[href*="/washingtonpost"]',
          '[href*="/usatoday"]',
          '[href*="/losangelestimes"]',
          '[href*="/chicagotribune"]',
          '[href*="/bostonglobe"]',
          '[href*="/miamiherald"]',
          '[href*="/dallasmorningnews"]',
          '[href*="/houstonchronicle"]',
          '[href*="/denverpost"]',
          '[href*="/seattletimes"]',
          '[href*="/sanfranciscochronicle"]',
          '[href*="/arizonarepublic"]',
          '[href*="/philadelphiainquirer"]',
          '[href*="/detroitfreepress"]',
          '[href*="/clevelandplaindealer"]',
          '[href*="/atlantajournalconstitution"]',
          '[href*="/orlandosentinel"]',
          '[href*="/tampabaytimes"]',
          '[href*="/sunsentinel"]',
          '[href*="/palmbeachpost"]',
          '[href*="/southfloridasunsentinel"]',
          '[href*="/newsmax"]',
          '[href*="/oann"]',
          '[href*="/oneamericanews"]',
          '[href*="/breitbart"]',
          '[href*="/dailycaller"]',
          '[href*="/dailywire"]',
          '[href*="/thefederalist"]',
          '[href*="/nationalreview"]',
          '[href*="/weeklystandard"]',
          '[href*="/newyorker"]',
          '[href*="/atlantic"]',
          '[href*="/harpers"]',
          '[href*="/motherjones"]',
          '[href*="/nation"]',
          '[href*="/progressive"]',
          '[href*="/jacobin"]',
          '[href*="/democracynow"]',
          '[href*="/intercept"]',
          '[href*="/truthout"]',
          '[href*="/commondreams"]',
          '[href*="/rawstory"]',
          '[href*="/huffpost"]',
          '[href*="/huffingtonpost"]',
          '[href*="/buzzfeed"]',
          '[href*="/vice"]',
          '[href*="/vox"]',
          '[href*="/slate"]',
          '[href*="/salon"]',
          '[href*="/alternet"]',
          '[href*="/thinkprogress"]',
          '[href*="/talkingpointsmemo"]',
          '[href*="/politico"]',
          '[href*="/thehill"]',
          '[href*="/rollcall"]',
          '[href*="/cspan"]',
          '[href*="/cspan2"]',
          '[href*="/cspan3"]',
          '[href*="/booktv"]',
          '[href*="/americanhistorytv"]',
          '[href*="/qa"]',
          '[href*="/washingtonjournal"]',
          '[href*="/newsmakers"]',
          '[href*="/afterwords"]',
          '[href*="/indepth"]'
      ];
      
      newsSelectors.forEach(selector => {
          const elements = document.querySelectorAll(selector);
          elements.forEach(el => {
              el.style.display = 'none';
              el.style.visibility = 'hidden';
          });
      });
  }

  blockHateContent() {
      // Block hate speech and toxic content
      const hateSelectors = [
          '[data-testid*="hate"]',
          '[aria-label*="hate"]',
          '[aria-label*="Hate"]',
          '.hate',
          '[href*="/hate"]',
          '[href*="/racist"]',
          '[href*="/racism"]',
          '[href*="/whitesupremacy"]',
          '[href*="/supremacist"]',
          '[href*="/kkk"]',
          '[href*="/klan"]',
          '[href*="/antisemitic"]',
          '[href*="/antisemitism"]',
          '[href*="/homophobic"]',
          '[href*="/homophobia"]',
          '[href*="/transphobic"]',
          '[href*="/transphobia"]',
          '[href*="/sexist"]',
          '[href*="/sexism"]',
          '[href*="/misogynist"]',
          '[href*="/misogyny"]',
          '[href*="/xenophobic"]',
          '[href*="/xenophobia"]',
          '[href*="/islamophobic"]',
          '[href*="/islamophobia"]',
          '[href*="/hatespeech"]',
          '[href*="/hatecrime"]',
          '[href*="/terrorist"]',
          '[href*="/terrorism"]',
          '[href*="/extremist"]',
          '[href*="/radical"]',
          '[href*="/radicalization"]',
          '[href*="/conspiracy"]',
          '[href*="/conspiracytheory"]',
          '[href*="/qanon"]',
          '[href*="/pizzagate"]',
          '[href*="/deepstate"]',
          '[href*="/shadowgovernment"]',
          '[href*="/fakenews"]',
          '[href*="/disinformation"]',
          '[href*="/misinformation"]',
          '[href*="/propaganda"]'
      ];
      
      hateSelectors.forEach(selector => {
          const elements = document.querySelectorAll(selector);
          elements.forEach(el => {
              el.style.display = 'none';
              el.style.visibility = 'hidden';
          });
      });
  }

  blockPoliticalAds() {
      // Block political advertisements
      const adSelectors = [
          '[data-testid*="ad"]',
          '[data-testid*="Ad"]',
          '[aria-label*="ad"]',
          '[aria-label*="Ad"]',
          '[aria-label*="advertisement"]',
          '[aria-label*="Advertisement"]',
          '[aria-label*="promoted"]',
          '[aria-label*="Promoted"]',
          '.ad',
          '.ads',
          '.advertisement',
          '.promoted',
          '[href*="/ads"]',
          '[href*="/advertisement"]',
          '[href*="/promoted"]',
          '[href*="/sponsored"]',
          '[href*="/sponsor"]',
          '[href*="/partnership"]',
          '[href*="/collaboration"]',
          '[href*="/endorsement"]',
          '[href*="/endorse"]',
          '[href*="/support"]',
          '[href*="/backing"]',
          '[href*="/funding"]',
          '[href*="/donation"]',
          '[href*="/donate"]',
          '[href*="/contribute"]',
          '[href*="/contribution"]',
          '[href*="/fundraiser"]',
          '[href*="/fundraising"]',
          '[href*="/campaign"]',
          '[href*="/election"]',
          '[href*="/vote"]',
          '[href*="/voting"]',
          '[href*="/ballot"]',
          '[href*="/candidate"]',
          '[href*="/nominee"]',
          '[href*="/nomination"]',
          '[href*="/primary"]',
          '[href*="/caucus"]',
          '[href*="/convention"]',
          '[href*="/debate"]',
          '[href*="/forum"]',
          '[href*="/townhall"]',
          '[href*="/rally"]',
          '[href*="/march"]',
          '[href*="/protest"]',
          '[href*="/demonstration"]',
          '[href*="/petition"]',
          '[href*="/signature"]',
          '[href*="/sign"]',
          '[href*="/support"]',
          '[href*="/oppose"]',
          '[href*="/opposition"]',
          '[href*="/resistance"]',
          '[href*="/movement"]',
          '[href*="/organization"]',
          '[href*="/group"]',
          '[href*="/coalition"]',
          '[href*="/alliance"]',
          '[href*="/partnership"]',
          '[href*="/collaboration"]',
          '[href*="/cooperation"]',
          '[href*="/unity"]',
          '[href*="/solidarity"]',
          '[href*="/brotherhood"]',
          '[href*="/sisterhood"]',
          '[href*="/community"]',
          '[href*="/society"]',
          '[href*="/association"]',
          '[href*="/union"]',
          '[href*="/guild"]',
          '[href*="/federation"]',
          '[href*="/confederation"]',
          '[href*="/league"]',
          '[href*="/alliance"]',
          '[href*="/partnership"]',
          '[href*="/collaboration"]',
          '[href*="/cooperation"]',
          '[href*="/unity"]',
          '[href*="/solidarity"]',
          '[href*="/brotherhood"]',
          '[href*="/sisterhood"]',
          '[href*="/community"]',
          '[href*="/society"]',
          '[href*="/association"]',
          '[href*="/union"]',
          '[href*="/guild"]',
          '[href*="/federation"]',
          '[href*="/confederation"]',
          '[href*="/league"]'
      ];
      
      adSelectors.forEach(selector => {
          const elements = document.querySelectorAll(selector);
          elements.forEach(el => {
              el.style.display = 'none';
              el.style.visibility = 'hidden';
          });
      });
  }

  blockNotifications() {
      // Block browser notifications
      if ('Notification' in window) {
          const originalRequestPermission = Notification.requestPermission;
          Notification.requestPermission = () => Promise.resolve('denied');
      }
      
      // Block focus events that might trigger notifications
      window.addEventListener('focus', (e) => {
          e.preventDefault();
          e.stopPropagation();
      }, true);
  }
  
  showContinueDialog() {
      const dialog = document.createElement('div');
      dialog.id = 'aura-continue-dialog';
      dialog.innerHTML = `
          <div style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; 
                      background: rgba(0,0,0,0.9); z-index: 10002; display: flex; 
                      align-items: center; justify-content: center; font-family: Arial;">
              <div style="background: white; padding: 30px; border-radius: 15px; 
                          max-width: 400px; text-align: center;">
                  <h2 style="margin: 0 0 20px 0; color: #333;">⏰ Time's Up!</h2>
                  <p style="margin: 0 0 20px 0; color: #666;">
                      Your mindful browsing session has ended. How would you like to proceed?
                  </p>
                  
                  <div style="margin-bottom: 20px;">
                      <label style="display: block; margin-bottom: 10px; color: #666;">
                          Additional time (minutes):
                      </label>
                      <input type="number" id="aura-extra-time" value="10" min="1" max="60"
                             style="width: 100%; padding: 10px; border: 1px solid #ddd; 
                             border-radius: 5px; font-size: 16px;">
                  </div>
                  
                  <div style="display: flex; gap: 10px; justify-content: center;">
                      <button id="aura-continue-btn" style="background: #4CAF50; color: white; 
                              border: none; padding: 12px 24px; border-radius: 8px; 
                              font-size: 16px; cursor: pointer;">
                          Continue
                      </button>
                      <button id="aura-end-btn" style="background: #f44336; color: white; 
                              border: none; padding: 12px 24px; border-radius: 8px; 
                              font-size: 16px; cursor: pointer;">
                          End Session
                      </button>
                  </div>
              </div>
          </div>
      `;
      
      document.body.appendChild(dialog);
      
      // Add event listeners
      document.getElementById('aura-continue-btn').onclick = () => {
          const extraTime = parseInt(document.getElementById('aura-extra-time').value);
          this.continueSession(extraTime);
          dialog.remove();
      };
      
      document.getElementById('aura-end-btn').onclick = () => {
          this.endSession();
          dialog.remove();
      };
  }
  
  async continueSession(extraMinutes) {
      const result = await chrome.storage.local.get(['currentSession']);
      const currentSession = result.currentSession;
      
      if (currentSession) {
          currentSession.timeLimit += extraMinutes;
          await chrome.storage.local.set({ currentSession });
          
          // Remove blur
          if (this.blurOverlay) {
              this.blurOverlay.remove();
              this.blurOverlay = null;
          }
          
          // Set new timer
          this.sessionTimer = setTimeout(() => {
              this.handleSessionExpiry();
          }, extraMinutes * 60 * 1000);
      }
  }
  
  async endSession() {
      const result = await chrome.storage.local.get(['currentSession', 'sessions']);
      const currentSession = result.currentSession;
      const sessions = result.sessions || [];
      
      if (currentSession) {
          // Save completed session with enhanced data
          currentSession.endTime = Date.now();
          currentSession.duration = currentSession.endTime - currentSession.startTime;
          currentSession.website = this.getCurrentWebsite();
          currentSession.timeSpentMinutes = Math.round(currentSession.duration / (1000 * 60));
          currentSession.timeLimitMinutes = currentSession.timeLimit;
          currentSession.timeSavedMinutes = Math.max(0, currentSession.timeSpentMinutes - currentSession.timeLimitMinutes);
          currentSession.completed = true;
          currentSession.date = new Date(currentSession.startTime).toISOString().split('T')[0];
          
          sessions.push(currentSession);
          
          // Update analytics
          await this.updateAnalytics(currentSession);
          
          await chrome.storage.local.set({ sessions });
          await chrome.storage.local.remove(['currentSession']);
      }
      
      // Clean up
      this.isSessionActive = false;
      if (this.sessionTimer) {
          clearTimeout(this.sessionTimer);
          this.sessionTimer = null;
      }
      
      if (this.blurOverlay) {
          this.blurOverlay.remove();
          this.blurOverlay = null;
      }
      
      // Remove blocking
      this.removeBlocking();
      
      // Show time spent popup
      if (this.isTimeTracked) {
          this.showTimeSpentPopup();
      }
      
      console.log('Session ended');
  }
  
  getCurrentWebsite() {
      const url = window.location.href;
      if (url.includes('instagram.com')) return 'Instagram';
      if (url.includes('tiktok.com')) return 'TikTok';
      if (url.includes('x.com') || url.includes('twitter.com')) return 'X (Twitter)';
      if (url.includes('facebook.com')) return 'Facebook';
      if (url.includes('linkedin.com')) return 'LinkedIn';
      if (url.includes('youtube.com')) return 'YouTube';
      return 'Unknown';
  }

  setupTimeTracking() {
      // Only track time for X.com and Instagram
      if (this.currentSite === 'X (Twitter)' || this.currentSite === 'Instagram') {
          this.isTimeTracked = true;
          console.log(`Starting time tracking for ${this.currentSite}`);
          
          // Set up visibility change tracking
          document.addEventListener('visibilitychange', () => {
              if (document.hidden) {
                  this.pauseTimeTracking();
              } else {
                  this.resumeTimeTracking();
              }
          });
          
          // Set up beforeunload event to save time when closing tab
          window.addEventListener('beforeunload', () => {
              this.saveTimeSpent();
          });
          
          // Set up pagehide event to show popup when tab becomes inactive
          window.addEventListener('pagehide', () => {
              this.saveTimeSpent();
              // Show popup when tab becomes inactive
              setTimeout(() => {
                  this.showTimeSpentPopup();
              }, 100);
          });
          
          // Set up page unload event as backup
          window.addEventListener('unload', () => {
              this.saveTimeSpent();
          });
          
          // Add keyboard shortcut to show time popup (Ctrl+Shift+T)
          document.addEventListener('keydown', (e) => {
              if (e.ctrlKey && e.shiftKey && e.key === 'T') {
                  e.preventDefault();
                  this.showTimeSpentPopup();
              }
          });
          
          // Start periodic time saving (every 30 seconds)
          this.timeSaveInterval = setInterval(() => {
              this.saveTimeSpent();
          }, 30000);
          
          // Add visual time indicator
          this.addTimeIndicator();
      }
  }

  pauseTimeTracking() {
      if (this.isTimeTracked && this.startTime) {
          const timeSpent = Date.now() - this.startTime;
          this.saveTimeSpent(timeSpent);
          this.startTime = null;
          console.log(`Paused time tracking for ${this.currentSite}`);
      }
  }

  resumeTimeTracking() {
      if (this.isTimeTracked && !this.startTime) {
          this.startTime = Date.now();
          console.log(`Resumed time tracking for ${this.currentSite}`);
      }
  }

  async saveTimeSpent(overrideTime = null) {
      if (!this.isTimeTracked) return;
      
      const timeSpent = overrideTime || (this.startTime ? Date.now() - this.startTime : 0);
      
      if (timeSpent > 0) {
          try {
              // Get existing time data
              const result = await chrome.storage.local.get(['timeTracking']);
              const timeData = result.timeTracking || {};
              
              // Get today's date
              const today = new Date().toISOString().split('T')[0];
              
              // Initialize today's data if it doesn't exist
              if (!timeData[today]) {
                  timeData[today] = {};
              }
              
              // Add time to current site
              if (!timeData[today][this.currentSite]) {
                  timeData[today][this.currentSite] = 0;
              }
              
              timeData[today][this.currentSite] += timeSpent;
              
              // Save updated data
              await chrome.storage.local.set({ timeTracking: timeData });
              
              console.log(`Saved ${Math.round(timeSpent / 1000)}s to ${this.currentSite} for ${today}`);
              
              // Reset start time for next session
              if (!overrideTime) {
                  this.startTime = Date.now();
              }
              
          } catch (error) {
              console.error('Error saving time data:', error);
          }
      }
  }

  async showTimeSpentPopup() {
      try {
          // Get today's time data
          const result = await chrome.storage.local.get(['timeTracking']);
          const timeData = result.timeTracking || {};
          const today = new Date().toISOString().split('T')[0];
          const todayData = timeData[today] || {};
          
          // Calculate total time for current site
          const totalTime = todayData[this.currentSite] || 0;
          const hours = Math.floor(totalTime / (1000 * 60 * 60));
          const minutes = Math.floor((totalTime % (1000 * 60 * 60)) / (1000 * 60));
          const seconds = Math.floor((totalTime % (1000 * 60)) / 1000);
          
          // Format time string
          let timeString = '';
          if (hours > 0) {
              timeString += `${hours}h `;
          }
          if (minutes > 0 || hours > 0) {
              timeString += `${minutes}m `;
          }
          timeString += `${seconds}s`;
          
          // Create popup
          const popup = document.createElement('div');
          popup.id = 'aura-time-popup';
          popup.innerHTML = `
              <div style="position: fixed; top: 20px; right: 20px; z-index: 10000; 
                          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                          color: white; border-radius: 15px; padding: 20px; 
                          box-shadow: 0 10px 30px rgba(0,0,0,0.3); font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                          max-width: 300px; animation: slideIn 0.5s ease-out;">
                  <div style="display: flex; align-items: center; margin-bottom: 15px;">
                      <div style="font-size: 24px; margin-right: 10px;">⏱️</div>
                      <h3 style="margin: 0; font-size: 18px; font-weight: 600;">Time Spent Today</h3>
                  </div>
                  <div style="text-align: center; margin-bottom: 15px;">
                      <div style="font-size: 32px; font-weight: 700; margin-bottom: 5px;">${timeString}</div>
                      <div style="font-size: 14px; opacity: 0.9;">on ${this.currentSite}</div>
                  </div>
                  <div style="text-align: center; font-size: 12px; opacity: 0.8; margin-bottom: 15px;">
                      ${this.getTimeSpentMessage(totalTime)}
                  </div>
                  <div style="display: flex; gap: 10px; justify-content: center;">
                      <button id="aura-time-close" style="background: rgba(255,255,255,0.2); color: white; 
                              border: 1px solid rgba(255,255,255,0.3); padding: 8px 16px; border-radius: 8px; 
                              cursor: pointer; font-size: 14px; transition: all 0.3s ease;">
                          Close
                      </button>
                      <button id="aura-time-settings" style="background: rgba(255,255,255,0.9); color: #333; 
                              border: none; padding: 8px 16px; border-radius: 8px; 
                              cursor: pointer; font-size: 14px; font-weight: 600; transition: all 0.3s ease;">
                          Settings
                      </button>
                  </div>
              </div>
              <style>
                  @keyframes slideIn {
                      from { transform: translateX(100%); opacity: 0; }
                      to { transform: translateX(0); opacity: 1; }
                  }
                  #aura-time-popup button:hover {
                      transform: translateY(-2px);
                      box-shadow: 0 4px 12px rgba(0,0,0,0.2);
                  }
              </style>
          `;
          
          document.body.appendChild(popup);
          
          // Add event listeners
          document.getElementById('aura-time-close').onclick = () => {
              popup.remove();
          };
          
          document.getElementById('aura-time-settings').onclick = () => {
              chrome.runtime.sendMessage({ action: 'openOptions' });
              popup.remove();
          };
          
          // Auto-close after 10 seconds
          setTimeout(() => {
              if (popup.parentNode) {
                  popup.remove();
              }
          }, 10000);
          
      } catch (error) {
          console.error('Error showing time popup:', error);
      }
  }

  getTimeSpentMessage(totalTime) {
      const hours = Math.floor(totalTime / (1000 * 60 * 60));
      const minutes = Math.floor((totalTime % (1000 * 60 * 60)) / (1000 * 60));
      
      if (hours >= 2) {
          return "⚠️ You've spent quite a bit of time here today. Consider taking a break!";
      } else if (hours >= 1) {
          return "💡 You've been here for a while. How about some mindful browsing?";
      } else if (minutes >= 30) {
          return "✨ Good job managing your time! Keep up the mindful browsing.";
      } else {
          return "🌟 Great! You're being mindful with your time.";
      }
  }

  addTimeIndicator() {
      if (!this.isTimeTracked) return;
      
      // Create floating time indicator
      const indicator = document.createElement('div');
      indicator.id = 'aura-time-indicator';
      indicator.innerHTML = `
          <div style="position: fixed; top: 20px; left: 20px; z-index: 9999; 
                      background: rgba(0, 0, 0, 0.8); color: white; 
                      padding: 10px 15px; border-radius: 25px; 
                      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                      font-size: 14px; font-weight: 600; cursor: pointer;
                      backdrop-filter: blur(10px); border: 1px solid rgba(255, 255, 255, 0.2);
                      transition: all 0.3s ease; box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);">
              <span id="aura-time-display">⏱️ 0m 0s</span>
          </div>
      `;
      
      document.body.appendChild(indicator);
      
      // Add click event to show detailed popup
      indicator.addEventListener('click', () => {
          this.showTimeSpentPopup();
      });
      
      // Update time display every second
      this.timeUpdateInterval = setInterval(() => {
          this.updateTimeDisplay();
      }, 1000);
      
      // Initial update
      this.updateTimeDisplay();
  }

  updateTimeDisplay() {
      if (!this.isTimeTracked) return;
      
      const timeDisplay = document.getElementById('aura-time-display');
      if (!timeDisplay) return;
      
      const currentTime = this.startTime ? Date.now() - this.startTime : 0;
      const minutes = Math.floor(currentTime / (1000 * 60));
      const seconds = Math.floor((currentTime % (1000 * 60)) / 1000);
      
      timeDisplay.textContent = `⏱️ ${minutes}m ${seconds}s`;
      
      // Change color based on time spent
      const indicator = document.getElementById('aura-time-indicator');
      if (indicator) {
          if (minutes >= 60) {
              indicator.style.background = 'rgba(255, 107, 0, 0.9)';
          } else if (minutes >= 30) {
              indicator.style.background = 'rgba(255, 193, 7, 0.9)';
          } else {
              indicator.style.background = 'rgba(0, 0, 0, 0.8)';
          }
      }
  }
  
  async updateAnalytics(session) {
      // Get current analytics data
      const result = await chrome.storage.local.get(['analytics']);
      const analytics = result.analytics || {
          totalTimeSaved: 0,
          totalSessions: 0,
          averageSessionLength: 0,
          websiteStats: {},
          dailyStats: {}
      };
      
      // Update totals
      analytics.totalTimeSaved += session.timeSavedMinutes;
      analytics.totalSessions += 1;
      analytics.averageSessionLength = Math.round(
          (analytics.averageSessionLength * (analytics.totalSessions - 1) + session.timeSpentMinutes) / analytics.totalSessions
      );
      
      // Update website stats
      if (!analytics.websiteStats[session.website]) {
          analytics.websiteStats[session.website] = {
              sessions: 0,
              totalTime: 0,
              timeSaved: 0
          };
      }
      analytics.websiteStats[session.website].sessions += 1;
      analytics.websiteStats[session.website].totalTime += session.timeSpentMinutes;
      analytics.websiteStats[session.website].timeSaved += session.timeSavedMinutes;
      
      // Update daily stats
      const today = session.date;
      if (!analytics.dailyStats[today]) {
          analytics.dailyStats[today] = {
              sessions: 0,
              totalTime: 0,
              timeSaved: 0
          };
      }
      analytics.dailyStats[today].sessions += 1;
      analytics.dailyStats[today].totalTime += session.timeSpentMinutes;
      analytics.dailyStats[today].timeSaved += session.timeSavedMinutes;
      
      await chrome.storage.local.set({ analytics });
  }
  
  removeBlocking() {
      // Remove scroll blocking
      this.scrollBlocked = false;
      
      // Re-enable notifications
      if ('Notification' in window) {
          // Restore original notification behavior
          delete Notification.requestPermission;
      }
      
      // Remove focus blocking
      window.removeEventListener('focus', this.blockFocus, true);
      
      // Clean up time tracking
      this.cleanupTimeTracking();
  }

  cleanupTimeTracking() {
      if (this.timeSaveInterval) {
          clearInterval(this.timeSaveInterval);
          this.timeSaveInterval = null;
      }
      
      if (this.timeUpdateInterval) {
          clearInterval(this.timeUpdateInterval);
          this.timeUpdateInterval = null;
      }
      
      // Remove time indicator
      const indicator = document.getElementById('aura-time-indicator');
      if (indicator) {
          indicator.remove();
      }
      
      // Save final time before cleanup
      if (this.isTimeTracked) {
          this.saveTimeSpent();
      }
  }
  
  async checkExistingSession() {
      const result = await chrome.storage.local.get(['currentSession']);
      const currentSession = result.currentSession;
      
      if (currentSession && currentSession.startTime) {
          const elapsed = Date.now() - currentSession.startTime;
          const remaining = Math.max(0, (currentSession.timeLimit * 60 * 1000) - elapsed);
          
          if (remaining > 0) {
              this.isSessionActive = true;
              this.sessionTimer = setTimeout(() => {
                  this.handleSessionExpiry();
              }, remaining);
          } else {
              // Session already expired
              this.handleSessionExpiry();
          }
      }
  }
  
  async loadUserTriggerWords() {
      try {
          const result = await chrome.storage.sync.get(['triggerWords']);
          this.userTriggerWords = result.triggerWords || [];
          console.log('Loaded user trigger words:', this.userTriggerWords);
      } catch (error) {
          console.error('Error loading user trigger words:', error);
          this.userTriggerWords = [];
      }
  }

  async loadSentimentWords() {
      try {
          // Load sentiment words from the sentiment.js file
          const response = await fetch(chrome.runtime.getURL('lib/sentiment.js'));
          const sentimentCode = await response.text();
          
          // Extract positive and negative words from the sentiment code
          const positiveMatch = sentimentCode.match(/const POSITIVE_WORDS = \[([\s\S]*?)\];/);
          const negativeMatch = sentimentCode.match(/const NEGATIVE_WORDS = \[([\s\S]*?)\];/);
          
          let positiveWords = [];
          let negativeWords = [];
          
          if (positiveMatch) {
              const wordsString = positiveMatch[1];
              positiveWords = wordsString
                  .split(',')
                  .map(word => word.trim().replace(/['"]/g, ''))
                  .filter(word => word.length > 0);
          }
          
          if (negativeMatch) {
              const wordsString = negativeMatch[1];
              negativeWords = wordsString
                  .split(',')
                  .map(word => word.trim().replace(/['"]/g, ''))
                  .filter(word => word.length > 0);
          }
          
          this.sentimentWords = {
              positive: positiveWords,
              negative: negativeWords
          };
          
          console.log('Loaded sentiment words:', this.sentimentWords);
      } catch (error) {
          console.error('Error loading sentiment words:', error);
          this.sentimentWords = { positive: [], negative: [] };
      }
  }

  async loadComparisonPhrases() {
      try {
          const response = await fetch(chrome.runtime.getURL('data/comparison-phrases.json'));
          const data = await response.json();
          
          this.comparisonPhrases = data.mindful_responses || [];
          console.log('Loaded comparison phrases:', this.comparisonPhrases);
      } catch (error) {
          console.error('Error loading comparison phrases:', error);
          this.comparisonPhrases = [];
      }
  }

  updateWordSet() {
      // Combine all word sources
      const allWords = [
          ...this.hatefulWords, 
          ...this.userTriggerWords,
          ...(this.sentimentWords?.negative || []),
          ...(this.sentimentWords?.positive || [])
      ];
      
      // Add comparison-related words from phrases
      const comparisonWords = [];
      if (this.comparisonPhrases) {
          this.comparisonPhrases.forEach(phrase => {
              // Extract key words from comparison phrases
              const words = phrase.toLowerCase()
                  .replace(/[^\w\s]/g, ' ')
                  .split(/\s+/)
                  .filter(word => word.length > 3);
              comparisonWords.push(...words);
          });
      }
      
      // Add comparison words and other trigger words
      allWords.push(...comparisonWords);
      
      // Add some additional comparison-related words
      const additionalComparisonWords = [
          'better than', 'worse than', 'richer than', 'poorer than', 'smarter than',
          'more successful', 'more attractive', 'more popular', 'more talented',
          'comparison', 'comparing', 'jealous', 'envy', 'envious', 'insecure',
          'inferior', 'superior', 'worthless', 'worth more', 'worth less'
      ];
      
      allWords.push(...additionalComparisonWords);
      
      this.hatefulWordsSet = new Set(allWords.map(word => word.toLowerCase()));
      console.log('Updated word set with', this.hatefulWordsSet.size, 'words from all sources');
      console.log('Sources: hardcoded, user-defined, sentiment, comparison phrases');
  }

  setupMessageListener() {
      chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
          switch (request.action) {
              case 'ping':
                  sendResponse({ status: 'ok' });
                  break;
              case 'startMindfulSession':
                  this.createSessionDialog();
                  sendResponse({ status: 'dialog_shown' });
                  break;
              case 'endSession':
                  this.endSession();
                  sendResponse({ status: 'session_ended' });
                  break;
              case 'updateTriggerWords':
                  Promise.all([
                      this.loadUserTriggerWords(),
                      this.loadSentimentWords(),
                      this.loadComparisonPhrases()
                  ]).then(() => {
                      this.updateWordSet();
                      sendResponse({ status: 'updated' });
                  });
                  return true; // Keep message channel open for async response
              default:
                  sendResponse({ status: 'unknown_action' });
          }
      });
  }
  
  setupSimpleBlocking() {
      console.log('Setting up word-level blocking with words:', this.hatefulWordsSet);
      
      // Add initial styles
      this.ensureBlurStyles();
      
      // Initial scan with requestAnimationFrame
      requestAnimationFrame(() => this.scanAndBlurPosts());
      
      // Use MutationObserver for dynamic content
      this.observer = new MutationObserver((mutations) => {
          const hasAddedText = mutations.some(mutation => {
              if (mutation.addedNodes.length === 0) return false;
              for (const node of mutation.addedNodes) {
                  if (node.nodeType === Node.TEXT_NODE && node.nodeValue.trim()) {
                      return true;
                  }
                  if (node.nodeType === Node.ELEMENT_NODE && node.textContent.trim()) {
                      return true;
                  }
              }
              return false;
          });
          
          if (hasAddedText) {
              this.throttledScan();
          }
      });
      
      // Throttle scans
      this.throttledScan = this.throttle(() => {
          requestAnimationFrame(() => this.scanAndBlurPosts());
      }, 1000);
      
      // Start observing
      this.observer.observe(document.body, {
          childList: true,
          subtree: true,
          characterData: true
      });
  }
  
  throttle(func, limit) {
      let inThrottle;
      return function() {
          const args = arguments;
          const context = this;
          if (!inThrottle) {
              func.apply(context, args);
              inThrottle = true;
              setTimeout(() => inThrottle = false, limit);
          }
      };
  }
  
  scanAndBlurPosts() {
      // Get all text nodes in the document
      const walker = document.createTreeWalker(
          document.body,
          NodeFilter.SHOW_TEXT,
          null,
          false
      );
      
      // Process in chunks to avoid blocking
      const chunkSize = 5;
      let processedCount = 0;
      const textNodes = [];
      
      // First collect all text nodes
      while (walker.nextNode()) {
          const node = walker.currentNode;
          // Skip if node is empty or in a script/style tag
          if (node.nodeValue.trim() && 
              !(node.parentNode.tagName === 'SCRIPT' || 
                node.parentNode.tagName === 'STYLE' ||
                node.parentNode.tagName === 'NOSCRIPT')) {
              textNodes.push(node);
          }
      }
      
      const processChunk = () => {
          const chunk = textNodes.slice(processedCount, processedCount + chunkSize);
          processedCount += chunkSize;
          
          chunk.forEach(textNode => {
              const parent = textNode.parentNode;
              if (!parent || parent.classList.contains('aura-processed')) {
                  return;
              }
              
              // Mark as processed
              parent.classList.add('aura-processed');
              
              requestIdleCallback(() => {
                  const text = textNode.nodeValue;
                  const words = text.split(/(\s+)/);
                  let hasHatefulContent = false;
                  
                  // Check each word
                  const processedWords = words.map(word => {
                      const lowerWord = word.toLowerCase();
                      let shouldBlur = false;
                      
                      // Skip if the word contains 'sharma' or 'tanay mitra'
                      if (lowerWord.includes('sharma') || lowerWord.includes('tanay mitra')) {
                          return word; // Skip this word in the map function
                      }
                      
                      // Check if any hateful word is in this word
                      for (const badWord of this.hatefulWordsSet) {
                          if (lowerWord.includes(badWord)) {
                              shouldBlur = true;
                              hasHatefulContent = true;
                              break;
                          }
                      }
                      
                      return shouldBlur 
                          ? `<span class="aura-blurred-word">${word}</span>`
                          : word;
                  });
                  
                  if (hasHatefulContent) {
                      const span = document.createElement('span');
                      span.innerHTML = processedWords.join('');
                      parent.replaceChild(span, textNode);
                  }
              }, { timeout: 50 });
          });
          
          if (processedCount < textNodes.length) {
              requestAnimationFrame(processChunk);
          } else {
              // Add styles if needed
              this.ensureBlurStyles();
          }
      };
      
      requestAnimationFrame(processChunk);
  }
  
  ensureBlurStyles() {
      if (!document.getElementById('aura-word-blur-styles')) {
          const style = document.createElement('style');
          style.id = 'aura-word-blur-styles';
          style.textContent = `
              .aura-blurred-word {
                  background: rgba(0, 0, 0, 0.7);
                  color: transparent;
                  text-shadow: 0 0 8px #000;
                  border-radius: 3px;
                  padding: 0 2px;
                  cursor: pointer;
                  transition: all 0.2s ease;
              }
              .aura-blurred-word:hover {
                  background: rgba(0, 0, 0, 0.5);
                  text-shadow: 0 0 4px #000;
              }
              .aura-blurred-word::selection {
                  background: rgba(0, 0, 0, 0.3);
              }
          `;
          document.head.appendChild(style);
      }
  }
  
  findPostContainers() {
      const containers = [];
      
      // Common selectors for social media posts
      const selectors = [
          'article',
          '[data-testid*="post"]',
          '[data-testid*="tweet"]',
          '[data-testid*="status"]',
          '[role="article"]',
          '.post',
          '.tweet',
          '.status',
          '.story',
          '.reel',
          '.video',
          '.card',
          '.item',
          '.entry',
          '.content',
          '.feed-item',
          '.timeline-item',
          // Instagram specific
          '[data-testid="post-container"]',
          // Twitter specific
          '[data-testid="tweet"]',
          // Facebook specific
          '[data-pagelet*="FeedUnit"]',
          // Generic divs that might be posts
          'div[style*="border"]',
          'div[style*="padding"]'
      ];
      
      selectors.forEach(selector => {
          try {
              const elements = document.querySelectorAll(selector);
              elements.forEach(el => {
                  if (el.textContent.trim().length > 20 && !el.querySelector('.aura-blur-overlay')) {
                      containers.push(el);
                  }
              });
          } catch (e) {
              // Ignore invalid selectors
          }
      });
      
      // Also check for any div with substantial text content
      const allDivs = document.querySelectorAll('div');
      allDivs.forEach(div => {
          if (div.textContent.trim().length > 50 && 
              div.textContent.trim().length < 2000 && 
              !div.querySelector('.aura-blur-overlay') &&
              !containers.includes(div)) {
              // Check if it looks like a post (has some structure)
              const hasStructure = div.querySelector('img, video, a, span, p') || 
                                 div.style.display === 'block' ||
                                 div.className.includes('post') ||
                                 div.className.includes('tweet') ||
                                 div.className.includes('item');
              if (hasStructure) {
                  containers.push(div);
              }
          }
      });
      
      console.log('Found', containers.length, 'potential post containers');
      return containers;
  }
  
  // This method is no longer needed as we're blurring individual words
  blurPost() {}
  
  isPostContainer(element) {
      if (!element) return false;
      const className = element.className.toLowerCase();
      const id = element.id.toLowerCase();
      
      const postPatterns = ['post', 'tweet', 'status', 'story', 'reel', 'video', 'card', 'item', 'entry', 'content', 'feed', 'timeline'];
      
      return postPatterns.some(pattern => 
          className.includes(pattern) || id.includes(pattern)
      ) || element.tagName === 'ARTICLE';
  }
}

// Make functions globally available
window.createSessionDialog = function() {
  if (window.auraScript) {
      window.auraScript.createSessionDialog();
  }
};

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
      window.auraScript = new AuraContentScript();
  });
} else {
  window.auraScript = new AuraContentScript();
}