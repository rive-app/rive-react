# JSDoc style

How we write doc comments for the React runtime's public API. Doc comments ship
in `dist/types/` and show up when someone hovers over a name in their editor, so
write for a reader who sees only the name, the signature and your comment.

It's the same style as the web runtime (`@rive-app/canvas`), whose types the
React runtime re-exports, so the two read alike in one editor.

## What to document

Everything `src/index.ts` exports: the `Rive` component and its props, every
hook, and every exported type. That includes each field of a type, and each
type a public signature uses even if `index.ts` doesn't export it by name, like
`UseResizeCanvasProps` or a hook's result type.

`index.ts` also re-exports everything from `@rive-app/canvas`. Those are
documented in the web runtime, so don't document them again here: link to them.

Non-exported helpers don't need doc comments. If one is tricky, a `//` comment
is enough. But a public field never gets a `//` comment: it doesn't reach the
hover or the `.d.ts`.

## The format

```ts
/**
 * One sentence on what this is or does.
 *
 * Any more detail: when to use it, what to watch out for.
 *
 * @param name - What it means, not what type it is.
 * @returns What comes back, when the type alone doesn't say.
 */
```

1. **Start with a summary.** One sentence, capitalized, ending in a period. Say
   what it is or does, not how it does it.
2. **Use one line when one line is enough:** `/** The name of the artboard. */`
3. **Leave a blank line** between the text and the tags.
4. **Never write `{Type}`.** TypeScript already knows the type, and a copy in
   the comment goes stale. Write `@param name`, not `@param {string} name`.
5. **`@param`: all or none.** If one parameter needs a note, list them all,
   even if some notes are short. Put ` - ` between the name and the note.
   Document an options object's fields on its type, not as `params.name`.
6. **`@returns` only when it adds something:** when it's `null` and why, or
   the shape of an object.
7. **Wrap at 80 columns.** Indent continuation lines of a tag by two spaces.
   A line holding only a URL can go past 80: link the exact section, and keep
   the indent and closing period.
8. **Put code in backticks:** names, values, file types. `src`, `"Idle"`,
   `.riv`.

### Wording

- **Hooks and functions** start with a verb: "Loads a Rive file and ...".
- **Props and fields** are a noun phrase: "The name of the artboard to show."
- **Booleans** start with "Whether": "Whether to resize the canvas to its
  container." Options can start with "When true, ...".
- **Say when it applies.** Most props and parameters are read once, when the
  Rive instance is created, and later changes are ignored. Say so when that's
  the case, and say what does react to changes.
- **Say what's `null` and when.** Hooks return `null` until the Rive instance
  or file has loaded. Say what the reader should wait for.
- **The two `Rive`s.** The default export is the `Rive` component; the web
  runtime's `Rive` class is the Rive instance. Write "the `Rive` component" or
  "the Rive instance" so the reader knows which one you mean.
- Use the names from the Rive editor and the
  [docs](https://rive.app/docs): artboard, state machine, view model, view
  model instance, data binding, Listeners, Rive Events.

## Tags

In this order, each starting on its own line:

| Tag | When |
| --- | --- |
| `@param` | See the format rules above. |
| `@returns` | See the format rules above. |
| `@defaultValue` | On props and option fields that have a default: `@defaultValue true`. Don't write "True by default." in the text. |
| `@example` | On the main entry points only (see below). |
| `@see` | A related API or a docs page, when it's not linked in the text. |
| `@experimental` | On its own, with no text after it. The description says what may change. |
| `@deprecated` | See below. |
| `@internal` | On things that are exported only for the runtime's own use. |

Don't use tags TypeScript makes redundant: `@type`, `@typedef`, `@property`,
`@function`, `@async`, `@private`. Document each field where it's declared
instead of listing them with `@property`.

### Links

- Link other API with `{@link}`: `{@link useRive}`, `{@link RiveState.rive}`.
- Web runtime API links the same way, but a link only resolves if the name
  is in scope in that file: `index.ts` re-exporting it isn't enough. Import
  it there (`import type { Fit } from '@rive-app/canvas'`), or the docs
  generator can't resolve the link. ESLint doesn't count `{@link}` as a use,
  so put an import that only docs use on its own line after
  `// eslint-disable-next-line @typescript-eslint/no-unused-vars`.
- A link can't reach a member of a union type, such as
  `UseRiveParameters.onRiveReady`. Link the type and name the member in
  backticks.
- Parameters can't be linked. Put them in backticks.
- Link docs pages with the full URL: `{@link https://rive.app/docs/...}`.

### Deprecations

Say what is deprecated, what to use instead, and where to read more:

```ts
/**
 * Gets a state machine input from the Rive instance.
 *
 * @deprecated State machine inputs are deprecated and will be removed in a
 *   future major version. Use data binding instead. See
 *   {@link https://rive.app/docs/editor/data-binding/migration-guide#state-machine-inputs}.
 */
```

The same deprecation reads the same everywhere it appears, and the same as in
the web runtime, so copy the wording from an existing comment.

## Examples

Add `@example` to the main entry points only: the `Rive` component, `useRive`,
`useRiveFile` and `useViewModelInstance`. Elsewhere, the summary and the
signature should be enough.

````ts
/**
 * Loads a Rive file once so several components can share it.
 *
 * @example
 * ```tsx
 * const { riveFile, status } = useRiveFile({ src: "/hero.riv" });
 * const { RiveComponent } = useRive(
 *   status === "success" && riveFile ? { riveFile, autoplay: true } : null
 * );
 * ```
 */
````

## Before and after

```ts
// Before
/**
 * Hook for interacting with number properties of a ViewModelInstance.
 *
 * @param params - Parameters for interacting with number properties
 * @param params.path - Path to the number property (e.g. "speed" or "group/speed")
 * @param params.viewModelInstance - The ViewModelInstance containing the number property
 * @returns An object with the number value and a setter function
 */

// After
/**
 * Reads and sets a number property of a view model instance, re-rendering
 * when its value changes.
 *
 * @param path - The property's path, with `/` between nested view models:
 *   `"speed"` or `"car/speed"`.
 * @param viewModelInstance - The instance that holds the property. Can be
 *   `null` while it loads.
 * @returns The value, `null` until the property is found, and a setter.
 */
```
