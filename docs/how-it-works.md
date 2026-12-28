# How it works, and what it protects

This page is for people who want to know exactly what runs in their project before they add it.

## One run, step by step

1. GitHub starts the workflow in your project, on a computer of GitHub, called a runner.
2. The checkout step puts your code on that runner. It stays there.
3. The starter from this repository asks GitHub for a signed note. The note says which project is running.
   It works only for Nincol, and only for a few minutes.
4. The starter shows the note to `api.nincol.com`. Nincol checks the signature of GitHub and sends the
   checker of the version you chose.
5. The starter compares that file with the checksum in [`checker.json`](../checker.json). If one letter is
   different, it does not start it, and the result is "could not check".
6. The checker looks at your code on the runner, and writes the result in GitHub.
7. If it passed on your main branch, a second job moves `live` forward.

Your workflow names this action by its full commit. That commit holds the checksum. So the commit decides
exactly which checker runs, and neither we nor anybody else can change it for you later.

## What Nincol gets

| We receive | Why |
| --- | --- |
| The name and the number of the project, and whether it is public | GitHub's note says so. We count how many projects use the check |
| The number of the run and the version of the check | We count each run once, and see which versions are in use |

GitHub's note also holds the name of the branch, the commit and the account that started the run.
[What GitHub puts in it](https://docs.github.com/en/actions/reference/security/oidc). We read only what is in the
table, and we keep nothing else from it.

We never receive your code, your file names, your result or your passwords. The runs are deleted after 90
days, and a project that has not used the check for 400 days is deleted too.
[Our privacy notice](https://nincol.com/privacy).

## What it protects you from

| What could happen | What stands in the way |
| --- | --- |
| A colleague commits a password by mistake | The check fails, and `live` does not move |
| A package you add has a serious known hole | The same |
| Somebody changes the checker on its way to you, or at Nincol | The checksum does not match, and it is not started |
| A tag of this action is moved to other code | You use a full commit, and a commit cannot be changed |
| Code in a pull request tries to use the check to change your project | The job that checks may only read. The check never runs your code |
| A pull request writes "this is fine" for its own problem | An entry in `.nincol/accepted.json` is a visible change that a person reviews |

## What it does not protect you from

- Somebody with write access who wants to get around it. They can move `live` by hand or remove the workflow.
- A mistake that the checks do not know. A pass is not a promise that the code has no problems.
- A problem on your server or in the settings of your host.
- A day on which GitHub or Nincol cannot be reached. The result is then "could not check", and nothing new
  goes live. You can [publish by hand](publishing.md#publish-by-hand-in-an-emergency).

## The rights it asks for

| Right | Which job | Why |
| --- | --- | --- |
| `contents: read` | The check | To read your code and its history |
| `id-token: write` | The check | To get GitHub's signed note. In spite of its name it cannot write anything in your project. [GitHub's explanation](https://docs.github.com/en/actions/reference/security/oidc) |
| `contents: write` | Publishing | To move `live` |
| `statuses: write` | Publishing | To mark the commit that was published |

The two jobs run on separate runners. The one that may write never loads your code.

## What the check connects to

| Address | What for |
| --- | --- |
| `api.nincol.com` | The checker |
| `github.com` and its download addresses | The two programs named in [THIRD-PARTY.md](../THIRD-PARTY.md), each compared with a checksum |
| `api.osv.dev` | Known holes. The names and versions of your packages are sent there |

## Why the checks are not in this repository

Everything that runs with rights in your project, and everything that decides whether `live` moves, is here
to read. The rules themselves are the work of Nincol, and we keep them private so they are not copied and
sold by others. What each rule finds, and whether it stops a change, is written down in
[All rules](rules.md).
