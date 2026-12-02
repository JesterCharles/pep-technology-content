# Installing Postgres and a SQL client

## Objectives

- Identify the parts of a PostgreSQL setup: the database server, a database inside it, and a client such as psql that connects to it
- Connect to a local database with psql and confirm the server version with SELECT version();
- Use the psql meta-commands \\l, \\dt, \\d and \\q to list databases, list tables, describe a table and quit

## Teaching

| Part | What it is |
| --- | --- |
| Server | A program that keeps running in the background. One server manages many databases and listens for connections, usually on port 5432. |
| Database | A named set of tables inside the server, often one per project. |
| Client | A program that connects to one database. `psql practice` connects psql to the database named `practice`. |

The prompt `practice=>` means psql is ready. A statement runs when you end it with a semicolon; without one, psql waits for more and shows `practice->`.

The practice server, its databases and the psql client

psql, the server and its databases At the top, the psql client. An arrow labelled localhost port 5432 goes down to the PostgreSQL server below it. Inside the server are databases, including postgres and practice; the practice database holds one table, courses. psql client localhost port 5432 PostgreSQL server postgres practice table: courses other databases

Commands that start with a backslash belong to psql itself, not to SQL, and need no semicolon.

| Command | What it shows or does |
| --- | --- |
| `\l` | Lists the databases in the server |
| `\dt` | Lists the tables in the database you are connected to |
| `\d` name | Describes one table: its columns, their types, whether each may be empty, and its keys |
| `\q` | Quits psql and returns you to the shell |

Mo is writing a form that saves orders, and asks which fields of the `orders` table can be left blank. The table lives in the database `shop` on the same server.

The practice terminal was a simulation. Once you have a real server, the same commands work there.

### Now on your own computer

Install a real server: open the steps for your system.

macOS: Postgres.app

1. Where: postgresapp.com, linked from the PostgreSQL download page for macOS.
2. What: move Postgres.app into Applications, open it and select Initialize. Then put its tools on your path:
   ```
   sudo mkdir -p /etc/paths.d && echo /Applications/Postgres.app/Contents/Versions/latest/bin | sudo tee /etc/paths.d/postgresapp
   ```
3. Expect: the app shows a running server on port 5432. Your PostgreSQL user is your macOS user name, with no password. If macOS asks whether Terminal may connect, allow it.
4. Done: in a new terminal, the checks below pass.

Windows: the installer

1. Where: the Windows installer linked from the PostgreSQL download page for Windows.
2. What: run it with the default components and port 5432. Choose a password for the superuser `postgres` and keep it. Then add `C:\Program Files\PostgreSQL\18\bin` to your Path environment variable.
3. Expect: the server runs as a Windows service that starts with Windows.
4. Done: in a new terminal, the checks below pass with `-U postgres` added and that password.

Linux: Ubuntu or Debian

1. Where: a terminal. Other distributions: see the PostgreSQL download page for Linux.
2. What: install the server, then create a PostgreSQL user with your name that may create databases:
   ```
   sudo apt install postgresql
   sudo -u postgres createuser --createdb --pwprompt "$USER"
   ```
3. Expect: the server starts after installing; `createuser` asks for your new password twice.
4. Done: the checks below pass with that password.

Check the client, the server and the connection. In a new terminal, run:

```
psql --version
pg_isready -h localhost -p 5432
psql -h localhost -d postgres -c "SELECT version();"
```

`psql (PostgreSQL) 18.x` proves only that the client exists. `accepting connections` proves the server runs. The last command prints one row starting `PostgreSQL 18`: your first real connection.

| You see | What to do |
| --- | --- |
| `Connection refused` or `no response` | The server is not running. Open Postgres.app and select Start; on Windows, start the `postgresql` service in Services; on Linux, run `sudo systemctl start postgresql`. |
| `role "ana" does not exist` or `database "ana" does not exist` | Name a user and database that exist, such as `-U postgres -d postgres`. |
| `password authentication failed` | Retype the password you chose and check the user name. On Linux, `Peer authentication failed` means `-h localhost` is missing. |

## Recap

- The server runs in the background and manages many databases; psql is a client that connects to one of them.
- `psql practice` connects, and `SELECT version();` asks the server which version it runs. SQL runs at the semicolon.
- `\l` lists databases, `\dt` tables, `\d` name describes one table, and `\q` quits.

The Quick reference keeps these commands handy.

## Cheat sheet

Where to act: The input line at the foot of the terminal.

Next step: At the shell prompt, type `psql` and the database name. At the `practice=>` prompt, ask for the version with a statement that ends in a semicolon.

Where to act: The input line after the `practice=>` prompt.

Next step: Run each backslash command from the reading column, one at a time. The one that quits goes last, because after it you are back at the shell.

Where to act: The input line at the foot of the terminal.

Next step: Connect to the database by name, as in activity 2. Then use the backslash command that takes a table name, and read its Nullable column: an empty cell there means the column may be left empty.

Quick reference Close Cheat sheet psql commands from this topic, with generic examples Command or syntaxWhat it doesExample `psql --version`Prints the version of the psql client program`psql --version` `psql` databaseConnects psql to that database`psql inventory` `psql -h` host `-p` port `-U` user `-d` databaseConnects with the host, port and user named`psql -h localhost -U app -d inventory` `SELECT version();`Asks the server you are connected to for its version`SELECT version();` `\l`Lists the databases in the server`\l` `\dt`Lists the tables in the connected database`\dt` `\d` tableDescribes one table: columns, types, Nullable and keys`\d products` `\q`Quits psql`\q` Without a database name, psql tries a database named after your user name.

## Sources

Checked against these live PostgreSQL pages on 2026-12-02.

- PostgreSQL: Downloads
- PostgreSQL: macOS packages (Postgres.app)
- PostgreSQL: Windows installers
- PostgreSQL: Linux downloads (Ubuntu)
- PostgreSQL tutorial: Installation
- PostgreSQL tutorial: Creating a Database
- PostgreSQL tutorial: Accessing a Database
- PostgreSQL reference: psql
- PostgreSQL reference: pg_isready
- PostgreSQL: Starting the Database Server
- PostgreSQL: Authentication Problems

The installer steps (button names, paths, the service and the first-connection prompt) describe the current installers and packages, which can change; their download pages are the reference. The practice terminal is a simulation: its version text copies the PostgreSQL tutorial's example, and its `shop` tables follow psql's output format; your own server prints its own version and platform. The `\l` locale columns depend on how your server was set up.

## Static interaction alternatives

### predict

Question: you want to type SQL. Which part of a PostgreSQL setup do you type it into? Options: into psql, a client that connects to the server; straight into the server program; into the database's files on disk; into the PostgreSQL download page. Answer: into psql. A client connects to the server and sends what you type.

### terminal

Terminal activity: connect with psql practice, then run SELECT version();. Worked result: psql prints psql (18.6) and Type "help" for help., the prompt becomes practice=>, and SELECT version(); prints a one-row table whose value starts PostgreSQL 18.6.

### terminal

Terminal activity, already connected to practice: run \l, \dt, \d courses, then \q. Worked result: \l lists the databases postgres, practice, shop, template0 and template1. \dt lists one table, courses. \d courses shows id integer not null, title text not null and credits integer not null, and the primary key courses_pkey. \q returns to the shell prompt.

### terminal

Terminal activity: connect with psql shop, describe the table with \d orders, then quit with \q. Worked result: \d orders lists id integer not null, customer_id integer not null, total numeric(8,2) not null and note text with an empty Nullable cell, so note is the column that may be left empty; then it lists the primary key orders_pkey and the foreign key orders_customer_id_fkey.
