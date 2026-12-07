# bash-lens : rendre le panneau plus lisible

Une carte ouverte écrit chaque commande trois fois : dans le bloc de code (`register.tsx:309`), en tête de chaque étape de « Steps » (`:225`), puis en tête de chaque ligne de Haiku (`:318`). S'y ajoutent une ligne de liaison entre chaque étape (`↓ only if that succeeded (&&)`) alors que `&&` et `|` ouvrent déjà la ligne du code, et la sortie qui arrive tout en bas. Repliée, une commande prend deux lignes sans rien d'aligné.

Maquettes et comparaison des approches : https://claude.ai/artifact/WQ6F7AYaPAaXkSiDVfkDhs

Ordre retenu : **C** (liste repliée), puis **A + D** (code annoté, hiérarchie), puis **B** (Haiku à la place du glossaire). **E** (le résultat d'abord) seulement si le besoin se confirme à l'usage. Une PR par phase, chacune testable seule.

Ce que l'API des panneaux permet, vérifié dans les types : `Box` prend `width`, `flexGrow`, `paddingLeft`, `flexDirection="row"` ; `Code` prend `wrap="truncate-end"` ; `Text` prend `maxLines` ; un `Button` qui contient une `Box` devient une « carte », et il lui faut alors un `label`, car VS Code et le mobile n'affichent que lui.

---

## Phase 1 : liste repliée en colonnes (C)

Branche `bash-lens-folded-rows` · version `0.1.1`

### `hooks/shell.ts`

- `export const danger = (steps: Step[]): string | null` : parcourt les étapes, `nested` compris, et renvoie le premier mot en capitales trouvé dans `explain` (`/\b(DELETE|FORCE|REWRITE|DISCARD|MERGE)\b/`). Le glossaire marque déjà `rm`, `find -delete`, `git clean`, `rsync --delete`, `kubectl delete`, `push -f/--force`, `commit --amend`, `reset --hard`, `branch -D`, `gh pr merge`.

### `hooks/register.tsx`

- **Cache d'analyse** : `const parsed = new Map<string, { steps: Step[]; danger: string | null }>()`, variable du module indexée par `call.id`, calculée au premier rendu. Elle évite de réanalyser 40 commandes à chaque tick d'une seconde. On la purge des ids absents de `calls`. Elle repart à vide après un rechargement, ce qui ne pose pas de problème. La forme de `calls` ne change pas.
- **`header(call)` réécrit**, partagé par la carte ouverte et la carte repliée : `<Button key plain label={…}>` contenant une `<Box flexDirection="row" gap={1}>` avec, dans l'ordre :
  1. l'icône de statut, colorée selon `TONE` ;
  2. la durée dans `<Box width={6} justifyContent="flex-end">`, en atténué ; la largeur fixe tient aussi sur desktop, où les chiffres n'ont pas tous la même largeur ;
  3. si c'est un sous-agent, `⑂ {type}` en couleur `suggestion` ; le type se lit dans `labels[agentId].split(': ')[0]`, et la description complète de l'agent reste dans la carte ouverte ;
  4. la description dans `<Box flexGrow={1} flexShrink={1}>`, `wrap="truncate-end"`, titre en gras ;
  5. à droite, `exit N` en rouge si le code de sortie n'est pas nul ;
  6. puis `▲ DELETE` (le mot renvoyé par `danger`) en rouge et en gras.
  - `label` = `"{description} · {durée}"` pour VS Code et le mobile.
- **Carte repliée** : supprimer la ligne `$ commande` (`:300`). Sans description, l'en-tête affiche déjà la première ligne de la commande. Ajouter `paddingLeft={1}` pour aligner les icônes sur celle de la carte ouverte (bordure + `paddingX={1}`).

### Tests (`tests/pane.test.tsx`)

- `rm -rf dist` replié affiche `▲ DELETE`.
- Un échec replié affiche `exit 2`.
- Une commande de sous-agent repliée affiche `⑂ Explore` sans la description de l'agent.
- Plus aucun Text ne commence par `$ `.
- Le test existant `/^\s*0\.0s$/` passe toujours.

### README

Paragraphe « Only the newest command is open… » : une ligne par commande, repère pour les commandes destructives.

---

## Phase 2 : code annoté et hiérarchie (A + D)

Branche `bash-lens-annotated` · version `0.2.0`

### `hooks/glossary.ts`

- Extraire `export const describeParts = (values) => ({ what: string, flags: string[] })` du corps de `describeSimple`. `describeSimple` devient `what` suivi de `(flags joints par « ; »)`, même sortie qu'aujourd'hui : les tests existants ne bougent pas.

### `hooks/shell.ts`

- `Step` gagne `what: string` (ce que fait la commande, préfixes des mots-clés `if`/`while` compris) et `flags: string[]`. `explain` reste, calculé à partir d'eux.
  - Les endroits qui réécrivent `explain` mettent aussi `what` à jour : wrappers, `bash -c`, `xargs`, `find -exec` (« on each match »), `markSub` (« used in place of $(…) »), `for`, groupes `( )` et `{ }`.
- `export type Row = { code: string; step: Step | null }` et `export const annotate = (src: string): Row[] | null`. Principe : partir de `pretty(src).split('\n')` et faire avancer en parallèle les étapes de premier niveau de `explainScript(src)`.
  - **Lignes sans étape** (`step: null`) : mots-clés seuls (`do`, `then`, `else`, `fi`, `done`, `esac`, `{`, `}`) ; commentaires `#…` ; corps d'un heredoc (repérer `<<-?\s*['"]?(\w+)` puis aller jusqu'à la ligne de fin).
  - **Autres lignes** : retirer l'opérateur de tête (`&&`, `||`, `|`) et un mot-clé de tête (`if`, `elif`, `while`, `until`, `!`), puis attribuer l'étape suivante si son premier mot brut est identique à celui de la ligne.
  - **Renvoie `null`** si un mot ne correspond pas ou s'il reste des étapes à la fin : c'est le cas de `a & b` sur une ligne et de `( cd x; ls )`, que `pretty` coupe mal. L'appelant garde alors l'affichage actuel : jamais d'explication en face de la mauvaise ligne.
- `export const details = (s: Step): string` : options et redirections jointes par ` · `, le `: ` remplacé par une espace (`-r in folders, recursively · 2>/dev/null discard errors`).

### `hooks/register.tsx`

- Le cache de la phase 1 garde aussi `rows: Row[] | null`.
- Nouveau `annotated(rows, width)` :
  - **Large** (`bodyColumns >= 100`) : une `Box` en ligne par `Row`. À gauche `<Box width={codeWidth} flexShrink={0}><Code source={row.code} language="bash" wrap="truncate-end"/></Box>`, avec `codeWidth` = min(ligne la plus longue + 2, 55 % de la largeur). À droite une colonne `flexGrow={1}` : `what` en `Text` normal, `details` en atténué, `truncate-end`.
  - **Étroit** : le `Code` de la ligne, puis `<Box paddingLeft={5} flexDirection="column">` avec `what` et `details`. Le `paddingLeft` donne le retrait des lignes qui débordent, qui manque aujourd'hui.
  - Les lignes `step: null` consécutives sont regroupées dans un seul `Code`, pour garder la coloration d'un corps de heredoc.
  - **Liaisons** : supprimer les lignes de `JOIN_TEXT`. Garder un préfixe court seulement là où l'opérateur n'est pas évident : `or` → `if that failed: `, `background` → `in the background, at once: `.
  - **Imbriqués** : sous leur ligne, `paddingLeft` = retrait du code + 2, `↳ ` + texte de l'étape en `suggestion`, puis `what`, puis `details`, récursivement.
- `card()` : si `rows !== null`, l'affichage annoté remplace `<Code>` et la section `── Steps` ; sinon on garde le chemin actuel (`steps()`, `JOIN_TEXT`) comme repli.
- **Hiérarchie (D)** : les filets `── X` deviennent des titres atténués `Output · 3 lines` précédés d'une `Box marginTop={1}` ; `Errors · N lines` reste rouge ; les boutons du bas restent en ligne avec `gap={2}`.

### Tests

`tests/shell.test.ts` :
- `annotate('cd /a && grep -rn x src 2>/dev/null | head -20')` : trois lignes, chacune avec la bonne étape.
- Boucle `for` : `do` et `done` à `null`.
- `if … then … fi`.
- Corps de heredoc à `null`.
- Ligne de commentaire à `null`.
- `( cd x; ls )` et `a & b` renvoient `null`.
- `what` et `flags` de `grep -rn`.
- `details` avec une redirection.

`tests/pane.test.tsx` :
- Le premier test cherchait `its output is piped into` : il vérifie désormais `git ls-files: list tracked files` et l'absence de `Steps`.
- À `bodyColumns: 120`, le code et l'explication s'affichent.
- `( cd x; ls )` affiche toujours « run these in a subshell » grâce au repli.

### README

Les points « The command, laid out to read » et « Steps » fusionnent en un seul.

---

## Phase 3 : Haiku remplace au lieu d'ajouter (B)

Branche `bash-lens-haiku-inline` · version `0.3.0`

### Nouveau `hooks/explain.ts`

Sort `EXPLAIN_SYSTEM` de `register.tsx` et contient :
- `prompt(description, command)` : lignes de `pretty()` numérotées à partir de 1, 40 au maximum ;
- `EXPLAIN_SYSTEM` réécrit : « Answer one line per numbered line that does something, as `N: <what it does and why it matters here>`, at most 14 words. Do not repeat the command. Skip lines that are only keywords. Cover a nested script in its line's answer. Name anything destructive or that writes outside the project. Plain text. » ;
- `parse(text, lineCount): Record<number, string>` : lit `/^\s*(\d+)\s*[:.)]\s*(.+)$/`, passe en index 0-based, ignore ce qui sort des bornes et les lignes non numérotées.

### Types et état

- `types/index.d.ts` : `ai: string | null` devient `ai: Record<number, string> | null`.
- `register.tsx` : tag de forme `shape: 'calls-2'`. Après un rechargement, la liste repart à vide, comme le prévoit le commentaire existant.

### `hooks/register.tsx`

- **`tool.call`** : appeler `parse` ; si le résultat est vide, ne rien écrire (le glossaire reste). La règle de déclenchement (`isComplex`) ne change pas.
- **Rendu annoté** : si `ai[i]` existe, il remplace `what` à la même place, suivi d'un ` ✦` atténué. `details` reste (faits du glossaire), les imbriqués aussi.
- **Rendu de repli** (`rows === null`) : une section « Explained by Haiku » au format `ligne de code — explication`, comme aujourd'hui.

### Tests

- Unitaire : `parse('1: a\nbruit\n3) c\n9: hors bornes', 3)` donne `{0:'a', 2:'c'}`.
- `tests/pane.test.tsx` : avec `model.complete` simulé qui renvoie `1: enter the folder\n2: list each TODO`, la carte affiche `enter the folder` et plus `cd: change folder`. Avec `explain: 'off'`, le modèle n'est pas appelé.

### README

Point « Explained by Haiku » : l'explication arrive à la place, ligne par ligne.

---

## Phase 4, optionnelle : le résultat d'abord (E)

Seulement si, à l'usage, on ouvre surtout les échecs.

- Carte `error` : stderr avant la sortie standard (`register.tsx:282-284`).
- Elle reste ouverte par défaut tant qu'on ne l'a pas repliée : `isOpen = (newest || error) !== flipped`.
- `outputLines` à 8 par défaut : `plugin.json`, repli à `register.tsx:58`, README.

---

## Commun à chaque phase

- **Vérifications** :
  - `claude plugin validate plugins/bash-lens`
  - `claude plugin test plugins/bash-lens`
  - à la main avec `claude --plugin-dir plugins/bash-lens`, panneau à 80 puis 120 colonnes, sur 5 commandes types : pipeline, `for`, heredoc, `bash -c`, `rm -rf` dans un dossier temporaire.
- **Risques à vérifier dès la phase 2** :
  - le rendu d'un `Code` d'une seule ligne dans une `Box` en ligne (marge ou fond éventuels) ; si ça rend mal, coloration minimale avec des `Text` (commande, chaîne, opérateur) ;
  - le taux de repli de `annotate` sur de vraies commandes : ajouter aux tests une dizaine de commandes tirées de transcripts.
- Commits et PR sans mention de Claude.
