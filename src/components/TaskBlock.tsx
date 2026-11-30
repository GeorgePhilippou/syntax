import {renderInline, renderMarkdown} from '../content/parse.ts';
import type {TaskSection} from '../content/tasks.ts';
import {findCard, languageById, taskPrefix, type Task} from '../content/index.ts';
import {routeHref} from '../lib/route.ts';
import {CodeBlock} from './CodeBlock.tsx';

type Props = {task: Task; section: TaskSection; highlighted?: boolean; showNotes: boolean; onStatus: (message: string) => void};

// One of "my tasks" on a language page: each code block sits beside a
// plain-language breakdown of how it works.
export function TaskBlock({task, section, highlighted, showNotes, onStatus}: Props) {
  const see = section.see.map(ref => ({ref, card: findCard(ref.language, ref.card)})).filter(s => s.card);
  return (
    <article id={`card-${section.language}-${taskPrefix}${task.id}`} className={`task-section${highlighted ? ' highlighted' : ''}`}>
      <header className="task-head">
        <h3><a href={routeHref({view: 'language', language: section.language, card: taskPrefix + task.id})}>{task.title}</a></h3>
        {task.description && <p>{task.description}</p>}
      </header>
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
          More:{' '}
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
    </article>
  );
}
