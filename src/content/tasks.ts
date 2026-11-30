// Parses one task file from content/tasks/*.md: a job you need to do ("Plot
// data", "Read a CSV"), shown in each language that can do it. Kept free of
// app imports so the Node test script can load it directly.
//
// File shape:
//
//   ---
//   title: Plotting
//   order: 1
//   keywords: plot graph figure chart
//   description: One line under the title.
//   ---
//
//   ## python                    (a language id from content/<id>.md)
//   @see matplotlib/line-plot    (cards to read next: language/card-id …)
//   @check body | top | program | skip   (how the examples are compiled)
//   @setup int n = 3;            (hidden declarations the tests prepend)
//   @glossary recipes            (whose hover explanations to use)
//
//   ```python Caption shown above the code
//   code
//   ```
//
//   - `part` explanation of one piece of the code above
//   - …                          (text after a code block explains it)
//
//   > A tip or gotcha for this language.

import {parseFrontMatter, type CheckMode} from './parse.ts';

export type TaskStep = {lang: string; caption: string; code: string; explain: string};
export type TaskSection = {
  language: string;
  intro: string;      // text before the first code block
  steps: TaskStep[];
  notes: string[];
  see: {language: string; card: string}[];
  check: CheckMode;
  setup: string;
  glossary: string;
};
export type Task = {
  id: string;
  title: string;
  order: number;
  keywords: string;
  description: string;
  sections: TaskSection[];
};

const checkModes: CheckMode[] = ['auto', 'program', 'body', 'top', 'skip'];

export function parseTask(id: string, source: string): Task {
  const lines = source.replace(/\r\n/g, '\n').split('\n');
  const [meta, start] = parseFrontMatter(lines);
  if (!meta.title) throw new Error(`tasks/${id}: missing title`);
  const task: Task = {
    id,
    title: meta.title,
    order: Number(meta.order ?? 99),
    keywords: meta.keywords ?? '',
    description: meta.description ?? '',
    sections: [],
  };

  let section: TaskSection | null = null;
  let text: string[] = [];
  const flushText = () => {
    const joined = text.join('\n').trim();
    text = [];
    if (!joined) return;
    if (!section) throw new Error(`tasks/${id}: text before the first ## language section`);
    const last = section.steps.at(-1);
    if (last) last.explain = last.explain ? `${last.explain}\n\n${joined}` : joined;
    else section.intro = section.intro ? `${section.intro}\n\n${joined}` : joined;
  };
  const finishSection = () => {
    flushText();
    if (!section) return;
    if (!section.steps.length) throw new Error(`tasks/${id}/${section.language}: needs at least one code block`);
    task.sections.push(section);
    section = null;
  };

  for (let i = start; i < lines.length; i++) {
    const line = lines[i];
    const heading = line.match(/^##\s+(\S+)\s*$/);
    if (heading) {
      finishSection();
      if (task.sections.some(s => s.language === heading[1])) throw new Error(`tasks/${id}: duplicate section ${heading[1]}`);
      section = {language: heading[1], intro: '', steps: [], notes: [], see: [], check: 'auto', setup: '', glossary: heading[1]};
      continue;
    }
    if (/^#/.test(line)) throw new Error(`tasks/${id}: only "## language" headings are allowed, found "${line}"`);
    if (!section) {
      if (line.trim()) throw new Error(`tasks/${id}: text before the first ## language section`);
      continue;
    }
    const directive = line.match(/^@(\w+)\s+(.*)$/);
    if (directive) {
      const [, key, value] = directive;
      if (key === 'see') {
        for (const ref of value.trim().split(/\s+/)) {
          const [language, card] = ref.split('/');
          if (!language || !card) throw new Error(`tasks/${id}/${section.language}: @see "${ref}" should be language/card-id`);
          section.see.push({language, card});
        }
      } else if (key === 'check') {
        if (!checkModes.includes(value.trim() as CheckMode)) throw new Error(`tasks/${id}/${section.language}: unknown check "${value}"`);
        section.check = value.trim() as CheckMode;
      } else if (key === 'setup') section.setup += value + '\n';
      else if (key === 'glossary') section.glossary = value.trim();
      else throw new Error(`tasks/${id}/${section.language}: unknown directive @${key}`);
      continue;
    }
    const note = line.match(/^>\s+(.*)$/);
    if (note) {
      flushText();
      section.notes.push(note[1]);
      continue;
    }
    const fence = line.match(/^```(\S*)\s*(.*)$/);
    if (fence) {
      flushText();
      if (!fence[1]) throw new Error(`tasks/${id}/${section.language}: code block needs a language, e.g. \`\`\`python`);
      const code: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) code.push(lines[i++]);
      if (i >= lines.length) throw new Error(`tasks/${id}/${section.language}: unclosed code block`);
      section.steps.push({lang: fence[1], caption: fence[2], code: code.join('\n'), explain: ''});
      continue;
    }
    text.push(line);
  }
  finishSection();
  if (!task.sections.length) throw new Error(`tasks/${id}: no language sections`);
  return task;
}
