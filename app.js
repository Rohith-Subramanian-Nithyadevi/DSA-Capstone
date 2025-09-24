// Trie Implementation for Search Engine Optimization
class TrieNode {
    constructor() {
        this.children = new Array(26).fill(null);
        this.isEndWord = false;
        this.count = 0;
    }
}

class Trie {
    constructor() {
        this.root = new TrieNode();
        this.totalWords = 0;
    }

    // Convert character to index (a=0, b=1, ..., z=25)
    charToIndex(char) {
        return char.charCodeAt(0) - 'a'.charCodeAt(0);
    }

    // Add word to trie
    addWord(word) {
        if (!word || word.length === 0) return;
        
        word = word.toLowerCase();
        let current = this.root;
        
        // Check if word contains only valid characters
        for (let char of word) {
            const index = this.charToIndex(char);
            if (index < 0 || index >= 26) {
                console.warn(`Skipping word with invalid character: ${word}`);
                return;
            }
        }
        
        // Traverse/create path for word
        for (let char of word) {
            const index = this.charToIndex(char);
            
            if (!current.children[index]) {
                current.children[index] = new TrieNode();
            }
            current = current.children[index];
        }
        
        if (!current.isEndWord) {
            this.totalWords++;
        }
        current.isEndWord = true;
        current.count++;
    }

    // Find node for given prefix
    findPrefixNode(prefix) {
        if (!prefix) return null;
        
        prefix = prefix.toLowerCase();
        let current = this.root;
        
        for (let char of prefix) {
            const index = this.charToIndex(char);
            if (index < 0 || index >= 26 || !current.children[index]) {
                return null;
            }
            current = current.children[index];
        }
        
        return current;
    }

    // Collect all words with given prefix
    collectWordsWithPrefix(prefix) {
        const prefixNode = this.findPrefixNode(prefix);
        if (!prefixNode) return [];
        
        const results = [];
        const normalizedPrefix = prefix.toLowerCase();
        
        // If prefix itself is a complete word, add it
        if (prefixNode.isEndWord) {
            results.push({
                word: normalizedPrefix,
                count: prefixNode.count
            });
        }
        
        // Collect all words that extend this prefix
        this.dfsCollect(prefixNode, normalizedPrefix, results);
        
        // Sort by frequency (descending), then alphabetically
        results.sort((a, b) => {
            if (b.count !== a.count) {
                return b.count - a.count;
            }
            return a.word.localeCompare(b.word);
        });
        
        return results;
    }

    // DFS to collect words
    dfsCollect(node, currentWord, results) {
        for (let i = 0; i < 26; i++) {
            if (node.children[i]) {
                const newWord = currentWord + String.fromCharCode('a'.charCodeAt(0) + i);
                
                if (node.children[i].isEndWord) {
                    results.push({
                        word: newWord,
                        count: node.children[i].count
                    });
                }
                
                this.dfsCollect(node.children[i], newWord, results);
            }
        }
    }

    // Get suggestions for prefix
    getSuggestions(prefix, maxResults = 50) {
        if (!prefix || prefix.trim() === '') {
            return [];
        }
        
        const results = this.collectWordsWithPrefix(prefix.trim());
        return results.slice(0, maxResults);
    }
}

// Application Class
class TrieSearchApp {
    constructor() {
        this.trie = new Trie();
        this.debounceTimer = null;
        this.isHelpVisible = false;
        
        // Wait for DOM to be fully loaded before initializing
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.init());
        } else {
            this.init();
        }
    }

    init() {
        // Get DOM elements
        this.searchInput = document.getElementById('searchInput');
        this.resultsContainer = document.getElementById('resultsContainer');
        this.searchStats = document.getElementById('searchStats');
        this.clearBtn = document.getElementById('clearBtn');
        this.helpToggle = document.getElementById('helpToggle');
        this.helpContent = document.getElementById('helpContent');
        this.helpToggleText = document.getElementById('helpToggleText');
        this.totalWordsSpan = document.getElementById('totalWords');
        
        // Verify all elements exist
        if (!this.searchInput || !this.resultsContainer || !this.searchStats) {
            console.error('Required DOM elements not found');
            return;
        }
        
        this.loadWordList();
        this.bindEvents();
        this.updateStats('Ready to search! Enter a prefix to begin.');
        this.totalWordsSpan.textContent = this.trie.totalWords;
        
        // Focus the search input
        setTimeout(() => {
            this.searchInput.focus();
        }, 100);
    }

    loadWordList() {
        const wordList = [
            "algorithm", "artificial", "intelligence", "machine", "learning", "data", "structure",
            "database", "software", "hardware", "computer", "programming", "coding", "development",
            "application", "website", "internet", "network", "security", "encryption",
            "search", "engine", "optimization", "google", "query", "results", "ranking",
            "keywords", "indexing", "crawling", "spider", "bot", "seo", "sem",
            "amazon", "flipkart", "shopping", "cart", "product", "price", "discount",
            "delivery", "payment", "order", "customer", "service", "review", "rating",
            "apple", "approach", "analysis", "available", "automatic",
            "banana", "beautiful", "business", "browser", "background", "battery",
            "cat", "creative", "content", "communication", "cloud",
            "dog", "digital", "design", "download",
            "elephant", "email", "education", "enterprise", "experience", "efficient",
            "facebook", "framework", "function", "feature", "fast", "file",
            "graphics", "game", "generate", "global", "gateway",
            "house", "home", "health", "help", "hosting",
            "information", "interface", "image", "implementation", "integration", "innovative",
            "java", "javascript", "json", "journey", "join", "job",
            "keyboard", "knowledge", "key", "kind", "kernel", "keep",
            "laptop", "language", "library", "link", "login",
            "mobile", "memory", "management", "marketing", "model", "modern",
            "natural", "notification", "navigation", "news", "number",
            "online", "operating", "object", "organization", "output",
            "platform", "processing", "performance", "project", "protocol",
            "quality", "question", "quick", "queue", "quantum",
            "research", "recommendation", "resource", "runtime", "repository",
            "system", "server", "storage",
            "technology", "testing", "training", "template", "tools", "tracking",
            "user", "update", "upload", "utility", "unique", "universal",
            "version", "video", "virtual", "visualization", "validation", "value",
            "window", "wireless", "workflow", "web", "widget",
            "xml", "xpath", "xcode", "xerox", "xray", "xenon",
            "youtube", "year", "yellow", "young", "yoga", "yahoo",
            "zoom", "zone", "zero", "zip", "zulu", "zenith"
        ];

        // Add each word multiple times to simulate frequency
        wordList.forEach(word => {
            // Simulate different frequencies for different words
            let frequency = 1;
            if (word.length <= 3) frequency = 3;
            else if (word.includes('search') || word.includes('data') || word.includes('computer')) frequency = 5;
            else if (word.startsWith('app') || word.startsWith('web')) frequency = 4;
            else if (word.length > 8) frequency = 2;
            
            for (let i = 0; i < frequency; i++) {
                this.trie.addWord(word);
            }
        });
    }

    bindEvents() {
        // Real-time search with proper event handling
        this.searchInput.addEventListener('input', (e) => {
            clearTimeout(this.debounceTimer);
            this.debounceTimer = setTimeout(() => {
                this.handleSearch(e.target.value);
            }, 150);
        });

        // Ensure input field is always editable
        this.searchInput.addEventListener('keydown', (e) => {
            // Allow all normal keyboard operations
            const allowedKeys = [
                'Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown',
                'Home', 'End', 'Tab', 'Escape', 'Enter'
            ];
            
            if (allowedKeys.includes(e.key) || e.ctrlKey || e.metaKey) {
                // Allow these keys through
                if (e.key === 'Enter') {
                    e.preventDefault();
                    this.handleSearch(e.target.value);
                }
                return;
            }
            
            // For character input, only allow letters
            if (e.key.length === 1 && !/[a-zA-Z]/.test(e.key)) {
                e.preventDefault();
                this.showInputError('Only alphabetic characters (a-z) are allowed');
            }
        });

        // Clear button - fix the functionality
        if (this.clearBtn) {
            this.clearBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.clearSearch();
            });
        }

        // Help toggle
        if (this.helpToggle) {
            this.helpToggle.addEventListener('click', (e) => {
                e.preventDefault();
                this.toggleHelp();
            });
        }

        // Example search buttons
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('example-tag')) {
                e.preventDefault();
                const example = e.target.dataset.example;
                this.searchInput.value = example;
                this.handleSearch(example);
                this.searchInput.focus();
            }
        });

        // Global keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            // Focus search input when user starts typing (if not already focused)
            if (e.key.length === 1 && /[a-zA-Z]/.test(e.key) && 
                document.activeElement !== this.searchInput && 
                !e.ctrlKey && !e.altKey && !e.metaKey) {
                this.searchInput.focus();
            }
            
            // Clear search with Escape key
            if (e.key === 'Escape' && this.searchInput.value) {
                this.clearSearch();
            }
        });
    }

    handleSearch(query) {
        const trimmedQuery = query.trim();
        
        if (trimmedQuery === '') {
            this.showWelcomeMessage();
            this.updateStats('Ready to search! Enter a prefix to begin.');
            return;
        }

        // Validate input
        if (!/^[a-zA-Z]+$/.test(trimmedQuery)) {
            this.showInputError('Please use only alphabetic characters (a-z)');
            return;
        }

        const suggestions = this.trie.getSuggestions(trimmedQuery);
        this.displayResults(suggestions, trimmedQuery);
        
        if (suggestions.length > 0) {
            this.updateStats(`Found ${suggestions.length} suggestion${suggestions.length === 1 ? '' : 's'} for "${trimmedQuery}"`);
        } else {
            this.updateStats(`No matches found for "${trimmedQuery}"`);
        }
    }

    displayResults(results, query) {
        if (results.length === 0) {
            this.showNoResults(query);
            return;
        }

        const resultsHTML = results.map((result, index) => {
            const highlightedWord = this.highlightPrefix(result.word, query);
            return `
                <div class="result-item" style="--i: ${index}">
                    <span class="result-word">${highlightedWord}</span>
                    <span class="result-frequency">frequency: ${result.count}</span>
                </div>
            `;
        }).join('');

        this.resultsContainer.innerHTML = `
            <div class="results-list">
                ${resultsHTML}
            </div>
        `;
    }

    highlightPrefix(word, prefix) {
        const normalizedWord = word.toLowerCase();
        const normalizedPrefix = prefix.toLowerCase();
        
        if (!normalizedWord.startsWith(normalizedPrefix)) {
            return word;
        }
        
        const prefixPart = word.substring(0, prefix.length);
        const restPart = word.substring(prefix.length);
        
        return `<span class="prefix-highlight">${prefixPart}</span>${restPart}`;
    }

    showWelcomeMessage() {
        this.resultsContainer.innerHTML = `
            <div class="welcome-message">
                <h3>Welcome to the Trie Search Engine!</h3>
                <p>Start typing a prefix to see word suggestions with their frequencies.</p>
                <p class="feature-list">
                    <span class="status status--info">Fast prefix-based search</span>
                    <span class="status status--success">Case-insensitive</span>
                    <span class="status status--warning">Frequency ranking</span>
                </p>
            </div>
        `;
    }

    showNoResults(query) {
        this.resultsContainer.innerHTML = `
            <div class="no-results">
                <h3>No matches found</h3>
                <p>No words found starting with "<strong>${query}</strong>"</p>
                <p>Try a different prefix or check the spelling.</p>
            </div>
        `;
    }

    showInputError(message) {
        this.updateStats(message);
        this.searchStats.style.background = 'rgba(var(--color-error-rgb), 0.1)';
        this.searchStats.style.color = 'var(--color-error)';
        this.searchStats.style.borderColor = 'rgba(var(--color-error-rgb), 0.3)';
        
        setTimeout(() => {
            this.searchStats.style.background = '';
            this.searchStats.style.color = '';
            this.searchStats.style.borderColor = '';
        }, 3000);
    }

    updateStats(message) {
        if (this.searchStats) {
            this.searchStats.textContent = message;
            this.searchStats.classList.toggle('active', message.includes('Found'));
        }
    }

    clearSearch() {
        this.searchInput.value = '';
        this.showWelcomeMessage();
        this.updateStats('Ready to search! Enter a prefix to begin.');
        this.searchInput.focus();
    }

    toggleHelp() {
        this.isHelpVisible = !this.isHelpVisible;
        
        if (this.isHelpVisible) {
            this.helpContent.classList.remove('hidden');
            this.helpToggleText.textContent = 'Hide Help';
        } else {
            this.helpContent.classList.add('hidden');
            this.helpToggleText.textContent = 'Show Help';
        }
    }
}

// Initialize application
new TrieSearchApp();