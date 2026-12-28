# Report a security hole

Did you find a hole in Nincol Release Check? For example, a way to make it pass a change it should
stop, to print a password, or to run code from the project it checks? Please tell us in private first.

**Do not open a public issue for it.**

## How to report it

Choose one:

- **On GitHub:** open the **Security** part of this repository and choose **Report a vulnerability**. If
  you do not see that button, use email.
  [GitHub's guide](https://docs.github.com/en/code-security/how-tos/report-and-fix-vulnerabilities/report-privately).
- **By email:** write to [info@nincol.com](mailto:info@nincol.com) with "Release Check" in the subject.

Please include:

- the full commit of the version you use
- what happens, and what you expected
- the smallest example that shows it, with made-up passwords only.

Never send a real password, a key or the private code of a customer.

## What happens next

1. We read your report and try to repeat it.
2. We tell you what we found, and ask if something is unclear.
3. If it is a hole, we fix it and publish a new version. The change log says what was wrong and which
   versions have it.
4. We name you in the notes if you want that.

We do not promise fixed times and we do not pay rewards. Please give us a fair chance to fix it before
you write about it in public.

## Which versions get fixes

Only the newest release. Your project keeps using the exact commit in your workflow file, so a fix
reaches you when you change that commit.

## What is not a hole

- The check missed a mistake in your code, or gave a false alarm. Open a normal issue, without private
  code.
- Someone with write access can move `live` or remove the check. That is known, and described in the
  [README](README.md#what-it-does-not-promise).

A hole in one of the programs or lists we use belongs with its own makers. They are named in
[THIRD-PARTY.md](THIRD-PARTY.md). Tell us as well if it affects this check.
