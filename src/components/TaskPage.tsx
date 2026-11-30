import type {CSSProperties} from 'react';
import {renderInline, renderMarkdown} from '../content/parse.ts';
import type {TaskSection} from '../content/tasks.ts';
import {findCard, languageById, tasks, type Task} from '../content/index.ts';
import {routeHref} from '../lib/route.ts';
import {CodeBlock} from './CodeBlock.tsx';

type Props = {task: Task; selected: string; showNotes: boolean; onStatus: (message: string) => void};

// One task in one language (or all of them): each code block sits beside a
// plain-language breakdown of how it works.
export function TaskPage({task, selected, showNotes, onStatus}: Props) {
  const sections = selected === 'all' ? task.sections : task.sections.filter(s => s.language === selected);
  return (
    <>
      <header className="page-head">
        <p className="eyebrow">Task</p>
        <h1>{task.title}</h1>
        {task.description && <p className="page-description">{task.description}</p>}
        {task.sections.length > 1 && (
          <nav className="task-tabs" aria-label="Language">
            {task.sections.map(section => {
              const language = languageById.get(section.language)!;
              return (
                <a
                  key={section.language}
                  href={routeHref({view: 'tasks', task: task.id, language: section.language})}
                  aria-current={selected === section.language ? 'page' : undefined}
                  style={{'--lang': language.color} as CSSProperties}
                  data-on={language.onPage}
                >
                  {language.name}
                </a>
              );
            })}
            <a href={routeHref({view: 'tasks', task: task.id, language: 'all'})} aria-current={selected === 'all' ? 'page' : undefined}>
              All
            </a>
          </nav>
        )}
      </header>
      {sections.map(section => (
        <TaskSectionView key={section.language} task={task} section={section} showLanguage={selected === 'all' || task.sections.length === 1} showNotes={showNotes} onStatus={onStatus} />
      ))}
    </>
  );
}

function TaskSectionView({task, section, showLanguage, showNotes, onStatus}: {task: Task; section: TaskSection; showLanguage: boolean; showNotes: boolean; onStatus: (message: string) => void}) {
  const language = languageById.get(section.language)!;
  const see = section.see.map(ref => ({ref, card: findCard(ref.language, ref.card)})).filter(s => s.card);
  return (
    <section id={`task-${task.id}-${section.language}`} className="task-section" style={{'--lang': language.color} as CSSProperties}>
      {showLanguage && <h2 className="task-language">{language.name}</h2>}
      {section.intro && <div className="task-intro" dangerouslySetInnerHTML={{__html: renderMarkdown(section.intro)}} />}
      {section.steps.map((step, i) => (
        <div key={i} className={`task-step${showNotes && step.explain ? '' : ' code-only'}`}>
          <CodeBlock block={{kind: 'code', lang: step.lang, caption: step.caption, code: step.code}} language={section.glossary} onCopied={onStatus} />
          {showNotes && step.explain && (
            <div className="task-explain">
              <p className="task-explain-label">How it works</p>
              <div className="notes" dangerouslySetInnerHTML={{__html: renderMarkdown(step.explain)}} />
            </div>
          )}
        </div>
      ))}
      {section.notes.map((note, i) => <p key={i} className="task-note" dangerouslySetInnerHTML={{__html: renderInline(note)}} />)}
      {see.length > 0 && (
        <p className="task-see">
          More in {language.name}:{' '}
          {see.map(({ref, card}, i) => (
            <span key={i}>
              {i > 0 && ' · '}
              <a href={routeHref({view: 'language', language: ref.language, card: ref.card})}>
                {ref.language !== section.language && `${languageById.get(ref.language)?.name} › `}{card!.title}
              </a>
            </span>
          ))}
        </p>
      )}
    </section>
  );
}

// Home: every task, with a shortcut straight to each language.
export function TasksIndex() {
  return (
    <>
      <header className="page-head">
        <p className="eyebrow">Quick reference</p>
        <h1>What do you need to do?</h1>
        <p className="page-description">Pick a task to see the code in each language and how it works. Press / to search everything.</p>
      </header>
      <div className="task-grid">
        {tasks.map(task => (
          <article key={task.id} className="task-tile">
            <h2><a href={routeHref({view: 'tasks', task: task.id})}>{task.title}</a></h2>
            {task.description && <p>{task.description}</p>}
            <nav aria-label={`${task.title} in`}>
              {task.sections.map(section => {
                const language = languageById.get(section.language)!;
                return (
                  <a key={section.language} href={routeHref({view: 'tasks', task: task.id, language: section.language})} style={{'--lang': language.color} as CSSProperties}>
                    {language.name}
                  </a>
                );
              })}
            </nav>
          </article>
        ))}
      </div>
    </>
  );
}
