# Read a result

Open the run on GitHub and choose **Summary**. The full result is there. The log has a short
version, and up to ten problems that stop the change are also shown beside the changed files.

## The three results

| Result | What it means | The job | `live` |
| --- | --- | --- | --- |
| **Passed** | All four checks finished and found nothing new that has to stop the change. Some files may not have been read, see below | Green | Moves forward, on `main` |
| **Stopped** | The change adds at least one serious problem | Red | Stays |
| **Could not check** | At least one check did not finish, so this is not a pass | Red | Stays |

If one check finds a serious problem and another cannot finish, the result is "Stopped". The table
in the result then shows both.

With `stop: 'false'` the job is always green and the publish job runs, whatever the result says.

Under the headline you see what your change was compared with. Then comes a table with one line
for each check:

| Column | What it counts |
| --- | --- |
| Stopping | New serious problems. One is enough to stop the change |
| New warnings | New problems that do not stop the change |
| Already there | Problems that are already in `live` |
| Accepted | Problems someone accepted for a while, with a reason |

For risky code, only files that differ from `live` are searched. So an old mistake in a file you did not
touch is not listed there.

### Passed, but not everything was read

If a check finished but could not read some files, the headline is "Passed for what could be read: some
parts were not looked at". The row of that check says "Passed in part", and **Not looked at** names what
was left out.

This does not stop the change, and `live` still moves. The check found nothing in what it read, and says
nothing about the rest. Read that list and decide whether you can live with it. A project with a list of
packages we cannot read gets this headline every time.

A list called **Your list of accepted problems** appears when something in `.nincol/accepted.json` is
[not right](accepting.md#when-an-entry-is-refused).

A pass is not a promise that the code has no problems. It means that these checks found nothing new
that has to stop it.

## What to do when a change is stopped

1. Read **Where**, **Why it matters** and **How to fix it** for each problem.
2. If it is a password or key that reached GitHub, replace it at its provider **first**. Everything
   else can wait.
3. Fix the problem on the same branch and push again. The check starts again by itself.
4. If you have a good reason to leave it for now, [accept it for a while](accepting.md).
5. If the result is mistaken, accept it and open an issue in this repository, so we can correct the
   rule. Leave out real passwords and private code.

Was the change already merged into `main`? Then `live` stays at the last commit that passed, and your
site stays as it is. Later changes are stopped as well, because `main` still holds the problem. Fix
it in `main`, or take the change back with `git revert`. For a password, read the next part.

## Passwords and keys

A new key or token of a kind we recognise with certainty stops the change. Examples are private keys
and tokens of well-known services. Text that only looks like a password gives a warning, because
only a person can tell.

**The check also reads the history.** If a password was added in one commit and removed in the
next, everyone who can read the project can still find it. So it still stops the change.

To fix it:

1. **Replace the password or key at its provider**, and make sure the old one no longer works. Treat
   it as leaked from the moment it reached GitHub, also in a private project.
2. Keep the new one outside the code, in the settings of your host or in GitHub's secrets.
3. Then get past the check in one of these ways:
   - **It is only in your own branch.** Remove it from the commit that added it and push the branch
     again. GitHub shows [the commands for this](https://docs.github.com/en/code-security/how-tos/secure-your-secrets/work-with-leak-prevention/push-protection-on-the-command-line#resolving-a-blocked-push).
     The push then needs `--force-with-lease`. Agree on it first with anyone who works on that branch.
   - **It is already in `main`, or you do not want to change the history.** Remove it from the files. It
     stays in the history, so [accept it](accepting.md) once the old one no longer works, and write that
     in the reason. After the next publish it counts as "already there" and the entry can go.

GitHub's guide has more:
[remediating a leaked secret](https://docs.github.com/en/code-security/tutorials/remediate-leaked-secrets/remediating-a-leaked-secret).

A file saved as UTF-16 is not searched. It is named under **Not looked at**. Save it as UTF-8.

What it does not find:

- An ordinary password usually only gives a warning, and a short or simple one can be missed.
- Pictures, PDF and Office files, other binary files, archives and commit messages are not searched.
- Lock files, `node_modules`, some `vendor` folders, and scripts whose names start with `bootstrap`,
  `jquery`, `angular`, `plotly` or `swagger-ui` are skipped without a note.

## Packages

The check reads exact versions from these files and looks them up in a public list of known holes.

| Language | Files |
| --- | --- |
| JavaScript | `package-lock.json`, `npm-shrinkwrap.json`, `yarn.lock`, `pnpm-lock.yaml`, `bun.lock` |
| Python | `poetry.lock`, `uv.lock`, `Pipfile.lock`, `requirements.txt` |
| PHP | `composer.lock` |
| Ruby | `Gemfile.lock` |
| Go | `go.mod` |
| Dart and Flutter | `pubspec.lock` |
| Java and Kotlin | `gradle.lockfile` |
| C# | `packages.lock.json` |
| Rust | `Cargo.lock` |

| What it finds | Result, when it is new |
| --- | --- |
| A version known to hold harmful code (malware) | Stops, also without a fixed version |
| A hole rated high or critical, with a fixed version | Stops |
| A hole rated high or critical, without a fixed version | Warns |
| A less serious hole | Warns |
| A hole without a rating we can read | Warns, and says that it is unknown how serious it is |
| A hole where the public sources do not agree that your version has it | Warns, and says so |

The rating comes from the public list. Some holes are only rated by the newest scoring system, CVSS 4,
which we do not read yet. Those count as unknown, so look at them yourself.

Good to know:

- **Packages used only for development count too.** They run on your computers and in your builds. The
  result says when a list marks a package that way.
- **The same version in another folder is new.** If you add a package with a serious hole to a second
  project in the repository, that stops the change, even if the first project already has it in `live`.
- **A private package can be mistaken for a public one.** If yours has the same name and version as a
  package in the public registry, it gets the holes of the public one.

**To fix a hole,** update the package to the version in the result, or a later one. Then commit the new
list as well. If another package brings it in, update that other package.

**If it is malware,** removing it is not enough. Replace every password and key on each computer that
installed it.

### Packages that are not checked

These are named under **Not looked at**. The change is not stopped for them.

| What | What you can do |
| --- | --- |
| `pom.xml`, `bun.lockb`, `pdm.lock`, `pylock.toml`, `mix.lock`, and packages of Swift | Check these packages in another way |
| A project without a list of exact versions | Commit the list, such as `package-lock.json` or `composer.lock`. The first such project of each language is named |
| A package in `requirements.txt` without an exact version | Write one, such as `==1.2.3` |
| A package that comes from git, from a file or from another web address | Follow its changes yourself |
| Installed packages that are committed, such as `node_modules` or `venv` | Take the folder out of git. The list is checked, but not whether the code in the folder is the same |
| An old list that was already damaged in `live` | Make the list again and commit it |

A list that your change adds or edits, and that cannot be read, is different: the result is then "could
not check".

## Risky code

This check reads JavaScript, TypeScript, Python, PHP, Java, Kotlin, Go, C#, Ruby, Swift and Dart, and the
script parts of Vue, Svelte and Astro files. It stops clear mistakes, such as text from a visitor that is
put straight into a database query. It warns about code that can be fine or not, depending on the rest of
the program.

In test files, a mistake that would stop a change only warns, and warnings are left out.

It looks for known patterns. It does not understand what your program is meant to do, so it cannot
tell whether a user may see another user's data, for example.

What it does not find:

- **Mistakes spread over several files.** It follows what a visitor sends inside one file only.
- **Some ways to receive data:** NestJS decorators, server actions and page properties in Next.js, body
  models in FastAPI and address parameters in Django.
- **Weak tests of a value.** If your code tests a value first, or passes it through a function the check
  does not know, the check takes it as clean.
- **The page parts of templates,** such as Blade, ERB and Razor files and the HTML in Vue and Svelte files.
- **Other languages.** Files in C, C++, Rust, Scala, Elixir and a few more are named under **Not looked
  at**, never called safe.

Files that a program has packed together, and code of installed packages, are not searched. They are
named under **Not looked at** when a change touches them.

To fix a problem, follow the text in the result. For a database query, that is to give the values
separately from the text of the query, so that the database never reads them as a command.

[All rules](rules.md)

## Settings

| What it finds | Result, when it is new | How to fix it |
| --- | --- | --- |
| A committed `.env` file with passwords or keys | Stops | Take the file out of git, add it to `.gitignore` and replace every password in it |
| A database port opened to every address in a Compose file | Stops when that is certain. Warns when it is not, or when the file is meant for development | Remove the port, or open it on `127.0.0.1` only. See below |
| An action that is not fixed to a full commit | Warns | Replace its version name with the full commit |
| A container that runs as root | Warns | Add a user to the Dockerfile and switch to it with `USER` |
| An Android app with debugging switched on | Stops | Remove `android:debuggable` |
| The file or the password that signs an app | Stops | Take it out of git, change it, and keep the new one in the secret store of your build service |
| A Firebase database that everyone may change | Stops | Say who may write |
| A mobile app that may connect anywhere without encryption | Warns | Use `https` |
| A mobile app that trusts certificates added to the phone | Warns | Move that line into the debug part |

### Take a `.env` file out of git

This keeps the file on your computer:

```bash
git rm --cached .env
echo ".env" >> .gitignore
git add .gitignore
git commit -m "Take the settings file out of git"
```

The file stays in the history. That is why the passwords in it have to be replaced.

### Database ports in Compose files

`"5432:5432"` opens the database on every address of the computer it runs on. Docker often does this past
the firewall of the server. This is the same port, for that computer only:

```yaml
services:
  database:
    image: postgres:17
    ports:
      - "127.0.0.1:5432:5432"
```

Programs on the same computer still reach it, so this is right for a developer's computer as well. Other
services in the same Compose file do not need the `ports` entry at all.

Good to know:

- **A plain `docker-compose.yml` stops the change,** also if you only use it on your own computer. The
  check cannot know where a file is used.
- **It only warns when a production file, such as `docker-compose.prod.yml`, stands beside it.** If you
  start your server with both files together, read that warning: the port is open on the server.
- **A file named for development only warns,** such as `docker-compose.dev.yml` or
  `docker-compose.override.yml`. The name of a folder counts as well.
- **Each file is read by itself.** If you start Compose with several files, using `-f` more than once, the
  check does not combine them.
- **A firewall is not seen.** If one in front of the server closes the port, you can
  [accept the problem](accepting.md). Test it from outside first.

## Could not check

The result names the check and gives the reason. `live` stays where it is.

| The reason says | What to do |
| --- | --- |
| GitHub did not let this run show which project it belongs to | Add `id-token: write` under `permissions`, as in [the set-up file](set-up.md#step-1-add-the-file). A pull request from a fork [never gets this right](questions.md#what-happens-with-a-pull-request-from-a-fork) |
| GitHub or Nincol could not be reached after 3 tries | Wait a few minutes and run it again. Your code is not the cause |
| Nincol could not confirm the project with GitHub | Run it again |
| Nincol does not have this version of the check | Copy [the newest set-up file](https://nincol.com/release-check/set-up) |
| This project has asked for the check too often | Wait an hour. More than 300 runs in an hour is above the limit |
| The check that arrived is not the one this version expects | Do not work around this. Write to [info@nincol.com](mailto:info@nincol.com) |
| Only part of the history is here | Add `fetch-depth: 0` to the checkout step |
| There is no commit to check | Put the checkout step before Release Check |
| The public list of known holes did not give a usable answer after 3 tries | Wait and run it again. Your code is not the cause |
| A program this check needs could not be downloaded | Run it again. If you use your own runner, make sure it can reach GitHub's downloads |
| A program this check needs is not the file we expect, so it was not started | Do not work around this. Run it again once. If it returns, write to [info@nincol.com](mailto:info@nincol.com) |
| This check does not run on your platform | Use `runs-on: ubuntu-latest` |
| A list of packages could not be read | Make the list again with your package manager and commit it |
| The history could not be searched, or only part of it, or an answer could not be read | Run it again. If it returns, open an issue with that line of the log |
| The project lists more than 50000 packages | That is more than this check can look up. Write to us |
| Something went wrong inside the check | That is a mistake of ours. Open an issue with that line of the log |

To run it again, open the run and choose **Re-run jobs > Re-run failed jobs**.
[GitHub's guide](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/re-run-workflows-and-jobs).

If it lasts and something urgent has to go out, you can
[publish by hand](publishing.md#publish-by-hand-in-an-emergency).

## The weekly run

Holes are found in packages long after you added them. Once a week the check looks at your main branch
again. It publishes nothing and stops no change.

The run fails when:

- a serious hole with a fixed version, or malware, became known in the last 30 days in a package you use,
  and you have not accepted it. It does not matter how new your last commit is
- a check could not finish.

The same hole makes the run fail each week until you fix it, accept it, or it has been known for more than
30 days. After that it is only listed as "already there". So act on the first message.

A failed run is how you get told: GitHub can send an email. It goes to the person who created the
schedule or last changed its time, if email notifications for Actions are turned on for that
person. [GitHub's rules](https://docs.github.com/en/actions/concepts/workflows-and-actions/notifications-for-workflow-runs).

Know these limits:

- Only packages can make the weekly run fail for something found. The rest is listed.
- Packages that are [not checked](#packages-that-are-not-checked) are not checked in the weekly run either.
- In a public repository, GitHub turns off the schedule after 60 days without activity. You have to
  turn it on again. [GitHub's page on schedules](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule).
- GitHub can start a scheduled run late, and sometimes drops one when it is busy.
