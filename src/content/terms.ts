// Hover explanations for code. Each content/terms/<language>.md file has one
// term per line ("term :: short explanation"); lines starting with # are notes.
// Kept free of imports so the Node test script can load it directly.

export type Glossary = Map<string, string>;

export function parseTerms(source: string): Glossary {
  const terms: Glossary = new Map();
  for (const raw of source.split('\n')) {
    const line = raw.trim();
    if (!line || line.startsWith('# ')) continue;
    const match = line.match(/^(.+?) :: (.+)$/);
    if (!match) throw new Error(`Bad glossary line: ${line}`);
    if (terms.has(match[1])) throw new Error(`Duplicate glossary term: ${match[1]}`);
    terms.set(match[1], match[2]);
  }
  return terms;
}

function escapeAttribute(text: string) {
  return text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function unescape(text: string) {
  return text.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
}
function escapeRegExp(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const isWord = (term: string) => /^-{0,2}[A-Za-z_][\w-]*$/.test(term);
const patterns = new WeakMap<Glossary, RegExp | null>();

function wordPattern(terms: Glossary): RegExp | null {
  if (!patterns.has(terms)) {
    const words = [...terms.keys()].filter(isWord).sort((a, b) => b.length - a.length);
    // Not preceded by a word character, & (HTML entities) or -; not followed by a word character or -.
    patterns.set(terms, words.length ? new RegExp(`(?<![\\w&-])(${words.map(escapeRegExp).join('|')})(?![\\w-])`, 'g') : null);
  }
  return patterns.get(terms)!;
}

function wrap(term: string, shown: string, terms: Glossary) {
  return `<span class="term" data-term="${escapeAttribute(term)}" data-tip="${escapeAttribute(terms.get(term)!)}">${shown}</span>`;
}

// Symbols written between spaces in plain text, such as Python's a @ b, which
// Prism leaves untokenised.
const symbolPatterns = new WeakMap<Glossary, RegExp | null>();
function symbolPattern(terms: Glossary): RegExp | null {
  if (!symbolPatterns.has(terms)) {
    const symbols = [...terms.keys()].filter(t => !isWord(t) && !/^@[a-z]/.test(t) && !/\s/.test(t)).sort((a, b) => b.length - a.length);
    symbolPatterns.set(terms, symbols.length ? new RegExp(`(?<=^|\\s)(${symbols.map(s => escapeRegExp(escapeAttribute(s))).join('|')})(?=\\s|$)`, 'g') : null);
  }
  return symbolPatterns.get(terms)!;
}

const quiet = new Set(['string', 'comment', 'char', 'template-string', 'regex']);

// Marks known terms in Prism's HTML output. Text inside strings and comments
// is left alone; operators are matched only when they are a whole token.
// A term written "@class" explains a whole Prism token of that class, e.g.
// "@format-spec" for the .3f in Python's f"{x:.3f}".
export function annotate(html: string, terms: Glossary | undefined): string {
  if (!terms || terms.size === 0) return html;
  const pattern = wordPattern(terms);
  const symbols = symbolPattern(terms);
  const stack: {skip: boolean; wrapped: boolean}[] = [];
  return html.split(/(<[^>]+>)/).map(part => {
    if (part.startsWith('</')) return stack.pop()?.wrapped ? `${part}</span>` : part;
    if (part.startsWith('<')) {
      const classes = (part.match(/class="([^"]*)"/)?.[1] ?? '').split(/\s+/);
      const classTerm = classes.map(c => `@${c}`).find(c => terms.has(c));
      stack.push({skip: classes.some(c => quiet.has(c)), wrapped: !!classTerm});
      return classTerm ? `<span class="term" data-term="${escapeAttribute(describe(classTerm))}" data-tip="${escapeAttribute(terms.get(classTerm)!)}">${part}` : part;
    }
    // Only the innermost token decides, so code nested inside a string (a
    // Python f-string's {x}, Bash's "$(date)") is still explained.
    if (!part || stack.at(-1)?.skip) return part;
    const plain = unescape(part).trim();
    if (!isWord(plain) && terms.has(plain)) return wrap(plain, part, terms);
    const words = (text: string) => (pattern ? text.replace(pattern, word => wrap(word, word, terms)) : text);
    if (!symbols) return words(part);
    // Odd pieces are the symbols matched by the capture group.
    return part.split(symbols).map((piece, i) => (i % 2 ? wrap(unescape(piece), piece, terms) : words(piece))).join('');
  }).join('');
}

// The heading shown in the tooltip for a token-class term.
const classNames: Record<string, string> = {'@string-interpolation': 'f-string', '@format-spec': 'format code'};
function describe(classTerm: string): string {
  return classNames[classTerm] ?? classTerm.slice(1).replace(/-/g, ' ');
}
