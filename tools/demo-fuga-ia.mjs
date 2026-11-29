// Reproduce el patrón getLastSearchTerm() propuesto por la IA (Tarea 5).
// Ejecutar: node tools/demo-fuga-ia.mjs
import { Subject, of } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, takeUntil } from 'rxjs/operators';

const searchSubject = new Subject();
const destroy$ = new Subject();
const packages = ['LTK-A7K2-ES', 'LTK-B3M9-ES', 'LTK-C5P1-ES'];
let extraSubscriptions = 0;

function getLastSearchTerm() {            // copiado de la respuesta de la IA
  let lastTerm = '';
  extraSubscriptions++;
  searchSubject.pipe(takeUntil(destroy$)).subscribe((term) => (lastTerm = term));
  return lastTerm;                         // un Subject no reemite: siempre ''
}

searchSubject
  .pipe(debounceTime(10), distinctUntilChanged(), switchMap(() => of(packages)), takeUntil(destroy$))
  .subscribe((list) => {
    const term = getLastSearchTerm();
    const filtered = list.filter((c) => c.toLowerCase().includes(term.toLowerCase()));
    console.log(`término usado: "${term}" -> ${filtered.length} resultados | suscripciones extra vivas: ${extraSubscriptions}`);
  });

const terms = ['L', 'LT', 'LTK-A', 'LTK-A7', 'LTK-A7K2'];
for (const [i, t] of terms.entries()) {
  await new Promise((r) => setTimeout(r, 30));
  console.log(`> usuario escribe "${t}"`);
  searchSubject.next(t);
}
await new Promise((r) => setTimeout(r, 50));
console.log(`\nObservadores activos sobre searchSubject: ${searchSubject.observers.length} (esperado: 1)`);
destroy$.next();
console.log(`Tras destroy$: ${searchSubject.observers.length}`);
