# Help improve Release Check

Thank you for wanting to help. This page says what you can change here, how to test it, and what
happens after you send it.

## What is in this repository

| Folder | What it does |
| --- | --- |
| `start/main.mjs` | Runs when the action starts. It gets the checker, compares it and starts it |
| `start/proof.mjs` | Asks GitHub for a signed note that says which project is running |
| `start/checker.mjs` | Gets the checker from Nincol, compares it with `checker.json` and unpacks it |
| `start/publish.mjs` | Moves `live` forward to a commit that passed |
| `publish/` | The settings of the publishing action |
| `checker.json` | The version of the checker and its checksum |
| `docs/` | The guides |
| `test/` | The tests |

The checks and their rules are not here. Nincol keeps them private, and [the README](README.md#what-is-open-and-what-is-not)
says why. You can still change what they do, as described below.

## What you can do

- **Report a false alarm or a missed problem.** Open an issue with the smallest example that shows it.
  This helps most.
- **Ask for a new check.** Use the form "New check". Show code that is wrong and code that is right.
- **Improve a guide.** Is a step unclear, or does your host work differently? Change the guide.
- **Tell us about a host you tried.** Say what you did and what you saw, so we can add it.
- **Improve the starter or the publishing step.**

Never put a real password, a key or private code in an issue or a change. Did you find a security
hole in Release Check itself? Follow [SECURITY.md](SECURITY.md) and do not open an issue.

## Set up

You need git and Node 24 or newer. There is nothing to install.

```bash
git clone https://github.com/nincol-security/release-check.git
cd release-check
npm test
```

The tests take a few seconds and do not use the internet.

## Send a change

1. For anything bigger than a small fix, open an issue first, so you do not do work that we cannot take.
2. Make the change on a branch of your own fork.
3. Add a test that fails without your change. A change to a guide needs no test.
4. Run `npm test`.
5. Open a pull request and say what a user will notice.

Somebody at Nincol reads every change before it goes in. We may ask for something else, or say no with a
reason. We do not promise a fixed time.

## How the code is written

- No packages. The action runs in other people's projects, so each package would be one more thing they
  have to trust.
- No comments in the code. Names and small functions say what happens. What needs an explanation belongs
  in a guide.
- When something goes wrong, the result is "could not check". It is never a pass.
- A message says what happened and what to do next, in plain English.
- Text from outside, such as a file name or an answer from a server, is checked before it is used.

## Licence of your work

Your change becomes part of this project under the [Apache License 2.0](LICENSE), as section 5 of the
licence says. Send only work that you may share.

Be kind to each other. [How we treat each other](CODE_OF_CONDUCT.md).
