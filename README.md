# Search autocomplete with a trie

Type the start of a word and see every matching word. Built as a Data Structures and Algorithms capstone in plain JavaScript.

## Run it

Open `index.html` in a browser. There is nothing to install.

## How it works

A trie stores words as paths of letters, so words with the same beginning share the same nodes. A search has two steps:

1. Walk down the trie one letter at a time to the node for the prefix.
2. Collect every word below that node with a depth-first search.

| Operation | Time |
|---|---|
| Add a word of length L | O(L) |
| Find the node for a prefix of length P | O(P) |
| Collect the matches | O(nodes below the prefix) |

Finding the prefix takes the same time however many words are stored.

## Structure

| File | Contents |
|---|---|
| `app.js` | `TrieNode`, `Trie`, the built-in word list and the page behaviour |
| `index.html`, `style.css` | The page |

To add words, extend the list in `loadWordList()` in `app.js`. Words can only contain the letters a to z.
