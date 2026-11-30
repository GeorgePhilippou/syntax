import {useEffect, useState} from 'react';

// Hash routes, so every view can be bookmarked and the back button works:
//   #/                   the tasks index (home)
//   #/tasks/plotting     one task, in the language last picked
//   #/tasks/plotting/c   one task, in one language ("all" for every language)
//   #/python             a language
//   #/python/slicing     a language, scrolled to one card
//   #/compare            the compare grid
//   #/compare/for        the compare grid, scrolled to one concept
//   #/saved              favourites and notes
export type Route =
  | {view: 'tasks'; task?: string; language?: string}
  | {view: 'language'; language?: string; card?: string}
  | {view: 'compare'; concept?: string}
  | {view: 'saved'};

export function parseRoute(hash: string): Route {
  const [first, second, third] = hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
  if (!first || first === 'tasks') return {view: 'tasks', task: second || undefined, language: third || undefined};
  if (first === 'compare') return {view: 'compare', concept: second || undefined};
  if (first === 'saved') return {view: 'saved'};
  return {view: 'language', language: first || undefined, card: second || undefined};
}

export function routeHref(route: Route): string {
  if (route.view === 'tasks') return route.task ? `#/tasks/${route.task}${route.language ? `/${route.language}` : ''}` : '#/';
  if (route.view === 'compare') return route.concept ? `#/compare/${route.concept}` : '#/compare';
  if (route.view === 'saved') return '#/saved';
  return `#/${route.language ?? ''}${route.card ? `/${route.card}` : ''}`;
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseRoute(location.hash));
  useEffect(() => {
    const update = () => setRoute(parseRoute(location.hash));
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  return route;
}

export function navigate(route: Route) {
  location.hash = routeHref(route);
}
