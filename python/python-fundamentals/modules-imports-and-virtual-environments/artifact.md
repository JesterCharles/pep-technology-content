# Modules, imports and virtual environments

## Objectives

- Import from the standard library and from your own module with import and from ... import, and explain how Python finds the module
- Create and activate a virtual environment with python -m venv on macOS, Linux and Windows, and install a pinned package into it with python -m pip
- Record and reinstall dependencies with a requirements file, and explain why the virtual environment folder is git-ignored rather than committed

## Teaching

The module name is the file name without `.py`.

| Write | Does | Then use |
| --- | --- | --- |
| `import json` | Loads the whole module | `json.dumps(…)` |
| `from pricing import total` | Pulls one name out of the module | `total(…)` |

Python searches the entries in `sys.path` in order. The entries can change with settings such as `PYTHONPATH`. In the normal script case shown here, the script folder, standard-library locations and the running Python's `site-packages`, the folder where pip installs packages for that Python, are among those entries. If no entry has the module, you get `ModuleNotFoundError`.

A virtual environment's Python has its own `site-packages`, so a package installed there is found only when that Python runs.

A `.venv` folder holds one machine's Python and the packages installed into it, with paths that only work on that machine; it can be deleted and rebuilt at any time.

A pin file such as `requirements.txt` lists one `name==version` line per package, and pip can read it to install exactly those versions into any environment.

pip installs into whichever Python runs it. On many Linux systems the system Python refuses installs (`externally-managed-environment`), so work inside an environment: activate it, or call its Python by path.

| Command | What it does |
| --- | --- |
| `python -m pip --version` | Shows which Python's pip runs, and where |
| `python -m pip freeze >` file | Writes every installed package to file as `name==version` |
| `python -m pip install -r` file | Installs every pin listed in file |
| `source` dir`/bin/activate` | Makes dir's Python the one that runs; the prompt shows its name. Windows: dir`\Scripts\Activate.ps1` in PowerShell |
| `deactivate` | Returns to the system Python |
| `python3 -m venv` dir | Creates an environment in dir. Windows: `py -m venv` dir |

`.venv/` belongs in `.gitignore`; the pin file is committed.

## Model

Where the running Python looks, in order (normal script case; settings such as `PYTHONPATH` can change the entries)

|  |  |  |
| --- | --- | --- |
| 1 | /home/sam/shop | the script's folder |
| 2 | /usr/lib/python3.14 | standard library |
| 3 | /usr/lib/python3/dist-packages | site-packages of the system python3 |

Sam's project folder, updated after each command

```
shop/
├── .gitignore
├── app.py
├── pricing.py
└── requirements.txt
```

- .gitignore
- app.py
- pricing.py
- requirements.txt

- **Active environment**: none: system python3
- **Installed in .venv**: no .venv yet
- **requirements.txt**: pytest==9.1.1

## Recap

- A module is a `.py` file; import it by name without `.py`.
- Python searches `sys.path` in order; settings such as `PYTHONPATH` can change its entries.
- One venv per project: create, activate, then `python -m pip install` pinned versions.
- Commit `requirements.txt`; ignore `.venv/`.

The Quick reference keeps this syntax handy.

## Cheat sheet

Where to act: The Run app.py with choice and the import buttons.

Next step: One item depends on which Python runs: `pytest` is installed in only one of them. Another needs a module that no folder on the path has.

Quick reference Close Cheat sheet Python import and virtual-environment commands from this topic, with generic examples Command or syntaxWhat it doesExample `import` moduleLoads a module (the file name without `.py`)`import json` `from` module `import` namePulls one name out of a module`from pathlib import Path` `python3 -m venv` dirCreates an environment (Windows: `py -m venv` dir)`python3 -m venv tools` `source` dir`/bin/activate`Activates it in bash or zsh`source tools/bin/activate` dir`\Scripts\Activate.ps1`Activates it in PowerShell (cmd.exe: dir`\Scripts\activate.bat`)`tools\Scripts\Activate.ps1` `Set-ExecutionPolicy`If PowerShell says running scripts is disabled, allow them for your account once`Set-ExecutionPolicy` `-ExecutionPolicy RemoteSigned` `-Scope CurrentUser` `python -m pip install -r` fileInstalls every pin in a file`python -m pip install -r pins.txt` `python -m pip freeze >` fileRecords installed packages as `name==version``python -m pip freeze > pins.txt` `python -m pip --version`Shows which Python's pip runs`python -m pip --version` `deactivate`Leaves the environment`deactivate`

## Sources

Checked against these live official pages on 2026-10-13. The practice terminal simulates bash on Linux; its pip output is shortened from a real run of python -m pip install -r requirements.txt with pytest==9.1.1, then pip freeze and a reinstall, on CPython 3.14 and pip 26.1.2 on 2026-10-15. Dependency versions are what pip resolved that day; a later install may resolve newer ones, which is why freeze records them.

- Python tutorial: Modules
- Python tutorial: Virtual environments and packages
- venv: Creation of virtual environments
- Language reference: The import system
- Python Packaging User Guide: Install packages in a virtual environment using pip and venv
- pip documentation: pip freeze

## Static interaction alternatives

### predict

Question: pricing.py defines total(prices); app.py in the same folder calls total([2, 3]). Which import line works? Options: from pricing import total; import pricing.py; import total from pricing; #include "pricing.py". Answer: from pricing import total. The module name is the file name without .py. import pricing.py fails with ModuleNotFoundError: No module named 'pricing.py'; 'pricing' is not a package. import total from pricing is JavaScript order and a SyntaxError in Python, and # starts a comment.

### explore

Import activity for /home/sam/shop/app.py. Python searches sys.path in order: the script's folder (/home/sam/shop), the standard library, then the site-packages of the running Python. import json is found in the standard library with either Python. from pricing import total is found in /home/sam/shop as pricing.py. import pytest is found in /home/sam/shop/.venv/lib/python3.14/site-packages when the venv's Python runs, and fails with ModuleNotFoundError: No module named 'pytest' under the system python3, which has no pytest installed. import requests fails with ModuleNotFoundError: No module named 'requests' under both, because it was never installed.

### mcq

Question: what should the repository contain so a teammate can run the project? Options: the .venv folder; requirements.txt with pins, and .venv/ listed in .gitignore; nothing about packages; a zip of Sam's site-packages folder. Answer: requirements.txt with pins, and .venv/ listed in .gitignore.

### mcq

Retry question: the teammate has cloned the repository. What rebuilds Sam's environment on their machine? Options: a fresh environment of their own, with the pins from requirements.txt installed into it; recording the pins again with pip freeze; copying Sam's .venv folder; running requirements.txt as a Python script. Answer: a fresh environment with the pins installed into it.

### terminal

Terminal activity: a simulated bash on Linux in /home/sam/shop, which holds app.py, pricing.py, .gitignore and requirements.txt; the file starts with one pin, pytest==9.1.1. The system Python on this Debian-style system refuses installs with error: externally-managed-environment, so packages go into a virtual environment in the project folder. Once that environment is active, the prompt starts with (.venv) and pip reports its location inside .venv/lib/python3.14/site-packages. Installing the pin brings in pytest 9.1.1 and the four dependencies pip resolved on 2026-10-15: iniconfig 2.3.1, packaging 26.3, pluggy 1.7.0 and Pygments 2.21.0 (a later install may resolve newer versions). A successful record writes all five as name==version lines into requirements.txt, and reinstalling from that file reports each one as Requirement already satisfied, because the environment already has exactly those versions.
