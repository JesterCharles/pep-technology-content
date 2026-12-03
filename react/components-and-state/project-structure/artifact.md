# Project structure

## Objectives

- State the role of index.html, src/main.jsx, src/App.jsx and package.json in a starter React project created with Vite
- Move components into their own modules with default and named exports and import them correctly
- Distinguish npm run dev from npm run build by what each one produces

## Teaching

`npm create vite@latest my-app -- --template react` scaffolds a starter React project. These files matter first (other files trimmed):

```
my-app/
├── index.html
├── package.json
└── src/
    ├── main.jsx
    └── App.jsx
```

- my-app (folder)
    - index.html
    - package.json
    - src (folder)
          - main.jsx
          - App.jsx

| File | Job |
| --- | --- |
| `index.html` | The page; holds the empty root div |
| `src/main.jsx` | Entry script; renders the root component into that div |
| `src/App.jsx` | The root component, where your own UI starts |
| `package.json` | Dependencies and npm scripts; runs no page code |

A file can have one default export and many named exports, and each import must match. A default import takes no braces and any local name. A named import takes braces and the exported name, or renames it with `as`. A path to one of your own files starts with `./`.

```
export default function Gallery() {}
export function Profile() {}
import Gallery from './Gallery.jsx';
import { Profile } from './Gallery.jsx';
```

`npm run dev` starts a development server with hot module replacement: it serves your source while you work. `npm run build` writes production files to `dist/` and finishes; those are what you deploy. `npm run preview` serves the files already in `dist/` so you can check a build locally. None of these commands deploys anything.

Everything ties together at start-up: the browser loads `index.html`, its script runs `src/main.jsx`, that renders `App` into the root div, and `App` uses components imported from other modules. If the screen is blank, follow that chain from the top.

## Recap

- The browser loads `index.html`; its script runs `src/main.jsx`, which renders `App` into the root div; `package.json` lists dependencies and scripts.
- An import matches its export: default takes no braces and any local name; named takes braces and the exported name; own files start with `./`.
- `npm run dev` serves your source while you work; `npm run build` writes production files to `dist/`.

The Quick reference keeps these commands and forms handy.

## Cheat sheet

Work on the two import lines under the TODOs; leave `src/Header.jsx` as it is.

Look at the export keyword in front of each function: `default` decides whether braces belong.

// --- src/Header.jsx --- export default function Header() { return <h1>Shop</h1>; } export function Nav() { return <nav>Menu</nav>; } // --- src/App.jsx --- // TODO: Import Header the way it is exported. import { Header } from './Header.jsx'; // TODO: Import Nav as exported, from your own file. import Nav from 'Header.jsx'; export default function App() { return ( <> <Header /> <Nav /> </> ); }

Start with `index.html` above the editor, then follow the chain down the three files.

Compare the id in `index.html` with the one `main.jsx` looks up, then compare `App`'s import of `Card` with what `Card.jsx` exports.

```
<body>
  <div id="root"></div>
  <script type="module"
    src="/src/main.jsx"></script>
</body>
```

// --- src/main.jsx --- import { createRoot } from 'react-dom/client'; import App from './App.jsx'; const el = // TODO: Render into the page's root div. document.getElementById('app'); createRoot(el).render(<App />); // --- src/App.jsx --- import Card from './Card.jsx'; export default function App() { return <Card />; } // --- src/Card.jsx --- // TODO: Export Card so App's import finds it. function Card() { return <p>Mug</p>; }

Quick reference Close Cheat sheet Project commands and module syntax from this topic, with generic examples Command or syntaxWhat it doesExample `npm create vite@latest` app `-- --template react`Scaffolds a React project— `npm run dev`Starts the development server`Local: http://localhost:5173/` `npm run build`Writes production files`dist/index.html` `export default function` XThe file's one default export`export default function Gallery() {}` `import` X `from './`x`.jsx'`Default import, any local name`import Gallery from './Gallery.jsx';` `import {` X `} from './`x`.jsx'`Named import, exported name`import { Profile } from './Gallery.jsx';` `createRoot(`el`).render(<App />)`Renders the root component into a page element`createRoot(container).render(<App />);`

## Sources

Official sources checked on 2 December 2026.

- vite.dev: Getting started (scaffolding a project, `index.html` and the project root, the command line interface)
- vite.dev: Deploying a static site (build output in `dist`, `vite preview` serves the build locally)
- react.dev: Importing and exporting components (the root component file, default and named exports)
- react.dev: createRoot (rendering an app into the root div)
- react.dev: Build a React app from scratch (installing a build tool)
- MDN: JavaScript modules (default exports versus named exports)
- npm registry: vite (current version)

## Static interaction alternatives

### predict

Question: src/Logo.jsx has export function Logo, a named export, and src/App.jsx has import Logo from './Logo.jsx', with no braces. What happens when the app is built? Options: it fails because Logo.jsx has no default export; it works because the names match; it works but Logo renders nothing; it fails because .jsx files cannot be imported. Answer: it fails. Without braces, an import asks for the default export, and Logo.jsx does not have one.

### mcq

Question: a browser opens the app's local URL. In which order do the starter files take part in drawing the first screen? Options: src/App.jsx, then src/main.jsx, then index.html; index.html, then src/main.jsx, then src/App.jsx; src/main.jsx, then index.html, then src/App.jsx; package.json, then index.html, then src/App.jsx. Work it out from the job of each file in the table.

### terminal

Practice editor holding two files. src/Header.jsx has export default function Header and export function Nav. src/App.jsx starts with two import lines under TODO comments: one imports Header in braces from './Header.jsx', and one imports Nav without braces from 'Header.jsx'; App then renders Header and Nav. Task: fix the two imports so each matches its export, from your own file. Use the default and named import rules in the reading.

### mcq

Question: while you edit components, which command gives you a local URL that shows each change as you save? Options: npm run build; npm run preview; npm run dev; npm install. Work it out from what each command does in the reading.

### terminal

Practice editor holding three files. src/main.jsx imports createRoot and App, looks up the element with id app and renders App into it. src/App.jsx imports Card without braces from './Card.jsx' and renders it. src/Card.jsx defines function Card with no export. The read-only index.html above holds a div with id root. Task: make main.jsx render into the page's root div, and export Card the way App imports it.
