import {tasksFor, taskPrefix, type Card, type Language} from '../content/index.ts';
import {CardView, type CardActions} from './CardView.tsx';
import {TaskBlock} from './TaskBlock.tsx';

type Props = {
  language: Language;
  focusCard?: string;
  actionsFor: (card: Card) => CardActions;
  showNotes: boolean;
  onStatus: (message: string) => void;
};

const MY_TASKS = 'My tasks';

export function LanguagePage({language, focusCard, actionsFor, showNotes, onStatus}: Props) {
  const sheet = language.layout === 'sheet';
  const myTasks = tasksFor(language.id);
  const jump = (category: string) =>
    document.getElementById(`section-${category}`)?.scrollIntoView({behavior: 'smooth', block: 'start'});

  return (
    <>
      <header className="page-head">
        <p className="eyebrow">{language.version}</p>
        <h1>{language.name}</h1>
        <p className="page-description">{language.description} · {language.cards.length} sections · click any code to copy</p>
        <nav className="jump" aria-label={`${language.name} sections`}>
          {[...(myTasks.length ? [MY_TASKS] : []), ...language.categories].map(category => (
            <button key={category} onClick={() => jump(category)}>{category}</button>
          ))}
        </nav>
      </header>
      {myTasks.length > 0 && (
        <section id={`section-${MY_TASKS}`} className="section" aria-label={MY_TASKS}>
          <h2>{MY_TASKS}</h2>
          <div className="task-list">
            {myTasks.map(({task, section}) => (
              <TaskBlock key={task.id} task={task} section={section} highlighted={focusCard === taskPrefix + task.id} showNotes={showNotes} onStatus={onStatus} />
            ))}
          </div>
        </section>
      )}
      {language.categories.map(category => (
        <section key={category} id={`section-${category}`} className="section" aria-label={category}>
          <h2>{category}</h2>
          <div className={sheet ? `sheet-grid${language.columns === 1 ? ' single' : ''}` : 'cards'}>
            {language.cards.filter(c => c.category === category).map(card => (
              <CardView key={card.id} card={card} highlighted={card.id === focusCard} {...actionsFor(card)} />
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
