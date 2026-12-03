# Project setup with npm and Vite

## Objectives

- Scaffold a Vite project with npm and start its development server on your own machine (rehearsed in the page's practice terminal, then done for real in the course's browser-client project)
- Explain the roles of package.json, package-lock.json and node\_modules
- Distinguish dependencies from devDependencies and choose npm install or npm ci for a situation

## Teaching

Vite is a development server (a local web server that reloads the page when you save) and a build tool. It needs Node.js 20.19+ or 22.12+. `npm create vite@latest` scaffolds a project: it writes a ready-made starter folder, much as Spring Initializr generated your Spring Boot project. The extra `--` passes options through npm to the scaffolder.

```
npm create vite@latest my-app -- --template vanilla
cd my-app
npm install
npm run dev
```

Each command does one job: create files, enter the folder, install dependencies, start the server. This terminal only rehearses them. On your own machine, if the scaffolder asks “Install with npm and start now?”, answer No and run each step yourself. You will run them for real as the first step of the browser-client project.

Three things are easy to confuse. `package.json` plays the part `pom.xml` played in your Maven projects.

- `package.json` is what you edit: the project's scripts and its dependency version ranges.
- `package-lock.json` is generated: the exact resolved version of every package, including indirect ones. Commit it, so everyone gets the same install.
- `node_modules` holds the installed packages. It is large and reproducible, so it is listed in `.gitignore` and never committed.

`dependencies` are packages your running app needs. `devDependencies` are needed only to develop, build or test: install those with `npm install --save-dev name`.

A production install can skip the second group with `--omit=dev`. Vite itself is a dev dependency, because its output is plain files that no longer need it. A library your own code imports for use at run time stays in `dependencies`.

A reviewer comment such as “this is a build tool, so move it to `devDependencies`” is common on front-end pull requests.

A build server starts from a clean checkout. It has the project files and a lockfile, but no downloaded packages. Its install must be repeatable: it should produce exactly what the lockfile records, and it should stop with an error if `package.json` and the lockfile disagree, rather than quietly changing anything. After that, the build runs through the project scripts.

## Recap

- Scaffold, enter the folder, install, then run: a fresh clone has no `node_modules`, so `npm run dev` fails until you install.
- `package.json` holds scripts and version ranges, `package-lock.json` pins exact versions and is committed, and `node_modules` is reproducible and ignored.
- Packages your running app needs go in `dependencies`; tools that only develop, build or test go in `devDependencies`.
- Use `npm install` to add or change packages, and `npm ci` for an exact, repeatable install that stops when the lockfile and `package.json` disagree.

The Quick reference keeps this syntax handy.

## Cheat sheet

The terminal input, for the first command.

Copy the first line shown on this page. Watch for the double dash before the template option.

Another hint Hint 2 of 2 for Activity 2

The terminal input, after scaffolding.

If `npm run dev` says vite is not found, ask which step puts packages on disk.

Run npm create vite@latest my-app -- --template vanilla, then cd my-app, then npm install, then npm run dev. Install adds node_modules and package-lock.json. The dev server prints a local address such as http://localhost:5173/.

The row about teammates.

Ask which file records exact versions rather than ranges.

- You add a `dev` script here: package.json. Scripts live in `package.json`, and `npm run` reads them there.
- Keeps teammates on identical versions of every package: package-lock.json. The lockfile records the exact resolved tree.
- Deleted safely, because an install recreates it: node_modules. It is derived from the two files, so it is not committed.
- Declares a range such as `^7.0.0`: package.json. Ranges live in `package.json`. The lockfile pins what a range resolved to.

Each row's description.

Ask whether the deployed application still needs this package when a user opens the page.

- `vite`: the dev server and build tool: devDependencies. It produces the output, and is not part of what runs in the browser.
- `vitest`: runs your tests: devDependencies. Tests run during development and CI only.
- `date-fns`: your app imports it to format dates for users: dependencies. Your running code calls it.
- `eslint`: checks code style before you commit: devDependencies. It works on source during development.

The terminal input, for the first command.

Use the command from the reading above that installs exactly what the lockfile lists and stops if the files disagree.

Another hint Hint 2 of 2 for Activity 5

The terminal input, after installing.

A script runs with `npm run` and its name. `cat package.json` lists the scripts.

Run npm ci, which installs exactly what the lockfile lists and stops if the lockfile and package.json disagree, then run npm run build. npm install is not the right command here: it may update the lockfile instead of failing.

Quick reference Close Cheat sheet npm commands from this topic, with generic examples SyntaxWhat it doesExample `npm create vite@latest` name `-- --template vanilla`Scaffolds a new Vite project folder`npm create vite@latest my-app -- --template vanilla` `npm install`Installs from `package.json`; may update the lockfile`npm install` `npm install --save-dev` nameAdds a build or test tool to `devDependencies``npm install --save-dev vitest` `npm ci`Clean install of exactly what the lockfile lists; errors if the files disagree`npm ci` `npm run` scriptRuns a script from `package.json``npm run dev`

## Sources

Retrieved from these live sources on 2026-11-04.

- npm docs: npm ci
- npm docs: npm install
- npm docs: package.json
- Vite: Getting started

## Static interaction alternatives

### predict

Question: you clone a Vite project that has package.json and package-lock.json but no node_modules folder, and run npm run dev straight away. What happens? Options: npm downloads everything automatically, then starts the server; it starts, because package.json contains the code of its dependencies; it fails, because vite is not installed yet; it starts, because Vite is built into Node.js. Answer: it fails, because vite is not installed yet. The dev script calls vite, which lives in node_modules, and that folder is not committed.

### terminal

Run npm create vite@latest my-app -- --template vanilla, then cd my-app, then npm install, then npm run dev. Install adds node_modules and package-lock.json. The dev server prints a local address such as http://localhost:5173/.

### explore

- You add a `dev` script here: package.json. Scripts live in `package.json`, and `npm run` reads them there.
- Keeps teammates on identical versions of every package: package-lock.json. The lockfile records the exact resolved tree.
- Deleted safely, because an install recreates it: node_modules. It is derived from the two files, so it is not committed.
- Declares a range such as `^7.0.0`: package.json. Ranges live in `package.json`. The lockfile pins what a range resolved to.

### explore

- `vite`: the dev server and build tool: devDependencies. It produces the output, and is not part of what runs in the browser.
- `vitest`: runs your tests: devDependencies. Tests run during development and CI only.
- `date-fns`: your app imports it to format dates for users: dependencies. Your running code calls it.
- `eslint`: checks code style before you commit: devDependencies. It works on source during development.

### terminal

Run npm ci, which installs exactly what the lockfile lists and stops if the lockfile and package.json disagree, then run npm run build. npm install is not the right command here: it may update the lockfile instead of failing.
