# Nincol Release Check

Many hosts publish what you push without waiting for your checks. A check on GitHub can fail,
and the leaked password or the unsafe package goes live anyway.

Nincol Release Check looks at each change on GitHub. If the change adds a serious problem, the
check fails. Your host watches a branch called `live`, and that branch only moves forward to a
commit that passed. So a stopped change stays on GitHub and does not reach your site.

It is made for web agencies and software teams who set it up themselves.

## What it looks like

This is the top of a result for a change that added a private key:

> **Stopped: this change adds a serious problem**
>
> Compared with live, at 4557e11.
>
> | Check | Result | Stopping | New warnings | Already there | Accepted |
> | --- | --- | --- | --- | --- | --- |
> | Passwords and keys | Stopped | 1 | 0 | 0 | 0 |
> | Packages | Passed | 0 | 0 | 0 | 0 |
> | Risky code | Passed | 0 | 0 | 0 | 0 |
> | Settings | Passed | 0 | 0 | 0 | 0 |
>
> **A private key is in the code**
>
> **Where:** deploy/server.txt:1
>
> **Why it matters:** Anyone who can read the code can copy it and use it.

Below that comes how to fix it. A password or key is never printed, not even a part of it.

There are three results: passed, stopped and could not check. If a check could not finish, the
result is not a pass. If a check finished but could not read some files, the headline says so and the
result names them. [How to read a result](docs/results.md).

## The four checks

Only a problem that is **new compared with `live`** can stop a change. Old problems do not, so you
can start with an old project and clean it up over time.

| Check | Stops the change | Only warns |
| --- | --- | --- |
| Passwords and keys | A new key or token of a kind we recognise with certainty, such as a private key or a GitHub token | Text that only looks like a password or key |
| Packages of JavaScript, Python, PHP, Ruby, Go, Dart, Java, Kotlin, C# and Rust | A new or changed package that has a known hole rated high or critical, when a fixed version exists. A package that is known malware | Holes without a fix, less serious holes, holes without a rating we can read |
| Risky code in JavaScript, TypeScript, Python, PHP, Java, Kotlin, Go, C#, Ruby, Swift and Dart | A clear mistake, such as text from a visitor placed in a database query | Code that a person has to judge |
| Settings | A committed `.env` file with passwords, a database port opened to every address, a Firebase database everyone may change, an app sent out with debugging on, the key that signs an app | Actions not fixed to a full commit, containers that run as root, mobile apps that may connect without encryption |

The package check needs a list of exact versions, such as `package-lock.json`, `yarn.lock`,
`composer.lock` or `requirements.txt`. [All lists it can read](docs/results.md#packages). Without one
the headline says "Passed for what could be read: some parts were not looked at". That does not stop a
change, and `live` still moves.

## Quick start

Add one file to your project, on a new branch.

The lines that start with `uses: nincol-security/release-check` are the address of this project. Each time the
check runs, GitHub downloads this action from <https://github.com/nincol-security/release-check>, at the exact
version in those lines. The action then gets the checks from Nincol, and starts them only if they match the
checksum stored here.
[Every step](docs/how-it-works.md).

File name:

```text
.github/workflows/release-check.yml
```

File content:

```yaml
name: Release Check

on:
  pull_request:
  push:
    branches: ['main']
  schedule:
    - cron: '23 6 * * 1'
  workflow_dispatch:

permissions:
  contents: read
  id-token: write

jobs:
  check:
    name: Release Check
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          fetch-depth: 0
          persist-credentials: false
      - uses: nincol-security/release-check@58be3b838857ed5d2d39e27d62f2e99aee203e6a # v1.0.0

  publish:
    name: Move live forward
    needs: check
    if: github.ref == 'refs/heads/main' && (github.event_name == 'push' || github.event_name == 'workflow_dispatch')
    runs-on: ubuntu-latest
    timeout-minutes: 5
    permissions:
      contents: write
      statuses: write
    steps:
      - uses: nincol-security/release-check/publish@58be3b838857ed5d2d39e27d62f2e99aee203e6a # v1.0.0
```

The file is ready to use: the long number is the exact version, already filled in. Is your main branch not
called `main`? [Type its name here and copy the finished file](https://nincol.com/release-check/set-up).
You need no account and no key.

**Then set your host to publish from `live`.** Without that step the check only warns, because
your host keeps publishing `main`. [The set-up guide](docs/set-up.md) has all four steps, with
Cloudflare Pages and Coolify.

### Settings

| Where | Name | Default | What it does |
| --- | --- | --- | --- |
| Check | `stop` | `'true'` | With `'false'` it only reports and never fails the job |
| Check | `compare-with` | `live` | The branch that holds what is published |
| Publish | `branch` | `live` | The branch to move. Use the same name as in `compare-with` |
| Publish | `token` | The job's own token | The token that moves the branch |

The check has one output, `result`: `passed`, `stopped` or `unknown`.

**With `stop: 'false'` the job always succeeds, so the publish job runs too, even after a
problem or a check that did not finish.** Use it to look around first, not as the final set-up.

## How publishing is tied to a pass

1. You propose a change. The check runs and shows its result on the pull request.
2. The change goes into `main`. The check runs again, on that exact commit.
3. If it passes, a second job moves `live` forward to that commit.
4. Your host sees `live` move and publishes it.

The job that checks can only read your code. Only the second job may write, and it does not
load your code. No password of your host is stored on GitHub.
[More about `live`](docs/publishing.md), also for emergencies and for removing it all.

Once a week the check also looks for serious holes in your packages that became known in the last 30
days. It publishes nothing. [About the weekly run](docs/results.md#the-weekly-run).

## What it does not promise

- A pass means that these checks found nothing new that has to stop the change. It does not
  mean that the code has no problems.
- It is made to catch accidents. Someone with write access can still move `live` by hand,
  accept a problem or remove the check.
- It does not replace a code review or a penetration test.
- It does not look at your running site or your server.
- It controls `live`, not your host. Preview addresses can still show code that was stopped.
  The set-up guide closes them.

## What leaves GitHub

- Your code is checked on the GitHub runner. It is not sent to Nincol, and neither is the result.
- Nincol receives the name of the project, whether it is public, the number of the run and the version of the
  check. GitHub confirms them, so you need no key. We use them to hand out the checker and to count
  how many projects use it.
- The names and versions of your packages go to [osv.dev](https://osv.dev), a public list of known holes.
  Names of private packages can be among them.
- The check downloads two programs from GitHub, at a fixed version, and compares each with a stored checksum
  before it starts. They run on the same runner. [Credits and licences](THIRD-PARTY.md).

[Every step, every address and every right it asks for](docs/how-it-works.md).

## What is open and what is not

Everything in this repository is open under the [Apache License 2.0](LICENSE): the starter, the publishing
step, the tests and the guides. You can read, change and share it.

The checks themselves are the work of Nincol and are not in this repository. The starter gets them when it
runs, and starts them only if they match the checksum in the version you chose. You may run them free of
charge on the projects you work on. [The exact words](NOTICE).

## Guides

- [Set it up](docs/set-up.md)
- [Read a result and fix a problem](docs/results.md)
- [Accept a problem for a while](docs/accepting.md)
- [Publishing, emergencies and undoing it](docs/publishing.md)
- [Questions](docs/questions.md)
- [All rules](docs/rules.md)
- [How it works, and what it protects](docs/how-it-works.md)

## Help

Is something wrong with the check, or is a result mistaken?
[Open an issue](https://github.com/nincol-security/release-check/issues/new/choose). Never put a real password or
private code in it. To report a security hole in the check itself, follow [SECURITY.md](SECURITY.md).

Do you want to improve something? [CONTRIBUTING.md](CONTRIBUTING.md) says what you can change and how.

Would you rather have it set up for you? [What that costs](https://nincol.com/release-check/price). For anything
else, write to [info@nincol.com](mailto:info@nincol.com).
