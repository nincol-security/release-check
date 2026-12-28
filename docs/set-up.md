# Set it up

There are four steps. Each one ends with something you can see, so you know it worked before you
go on.

**Until step 3 is done, the check only warns.** Your host still publishes `main`.

You need:

- a project on GitHub with a main branch. This guide calls it `main`. If yours has another name,
  change it in the file below in both places
- the right to change the project's files, and access to your host
- GitHub Actions allowed to use this action. If your organisation only allows chosen actions,
  add `nincol-security/release-check`.
  [Where that setting is](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository)

## Step 1: add the file

Create `.github/workflows/release-check.yml` on a new branch:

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

The file is ready to use. If your main branch is not called `main`, change that name in the two places
where it stands. Or open [nincol.com/release-check/set-up](https://nincol.com/release-check/set-up), type the
name of your branch, and copy the finished file.

The long number after the `@` is the exact version. It is already filled in, so leave it as it is.
You need no account with Nincol and no key.

What the parts do:

| Part | Why it is there |
| --- | --- |
| `pull_request` | Shows the result before a change goes in |
| `push` to `main` | Checks the exact commit that would be published |
| `schedule` | Looks once a week, here on Monday at 06:23 UTC, for package holes that became known in the last 30 days |
| `workflow_dispatch` | Lets you start the check by hand. On `main`, a pass then also moves `live` |
| `id-token: write` | Lets GitHub confirm to Nincol which project is running. It cannot change anything in your project |
| `fetch-depth: 0` | Gets the whole history. Without it the result is "could not check" |
| `persist-credentials: false` | Does not leave GitHub's token behind in the project folder |
| `contents: write` | Lets the second job move `live` |
| `statuses: write` | Lets the second job mark the commit as published by Release Check |

Commit the file, push the branch and open a pull request.

**What you see:** a check named "Release Check" on the pull request. Click it, then open
**Summary** to read the result. "Move live forward" is skipped, because nothing is published from
a pull request.

## Step 2: read the first result

There is no `live` yet, so your change is compared with the branch it goes into. Problems that
were already in the project are listed, but they do not stop it.

- **Passed:** merge the change. If the headline says that some parts were not looked at, read that
  list first.
- **Stopped:** the change adds a serious problem. [Fix it](results.md#what-to-do-when-a-change-is-stopped),
  or [accept it for a while](accepting.md) if you have a good reason.
- **Could not check:** the result gives the reason.
  [The causes and what to do](results.md#could-not-check).

After the merge, the check runs on `main`. With no `live` to compare with, everything it finds
there counts as old. If it passes, the second job creates `live`.

**What you see:** a run on `main` where both jobs are green, and a new branch called `live`. This
shows that both hold the same commit:

```bash
git fetch origin
git rev-parse origin/main origin/live
```

You should see the same commit twice. Do not go on until you do.

Take the old problems seriously, passwords first. `live` starts with them inside, so they will
not stop later changes.

## Step 3: publish from `live`

Now tell your host to watch `live` instead of `main`. Do one site at a time and look at it after
each change.

| Host | Have we tried it? |
| --- | --- |
| Cloudflare Pages | Yes, in December 2026. A move of `live` was published, and a stopped change left the site as it was |
| Coolify | Not yet. The steps below follow Coolify's own documentation |

Another host? See [other hosts](questions.md#does-it-work-with-my-host).

### Cloudflare Pages

**1. Change the production branch.** In the Cloudflare dashboard, open **Workers & Pages** and
your project. Go to **Settings > Build > Branch control**, set **Production branch** to `live` and
save. Automatic production deployments stay on.
Source: [GitHub integration, custom branches](https://developers.cloudflare.com/pages/configuration/git-integration/github-integration/#custom-branches).

**2. Close the previews.** Cloudflare Pages also builds the other branches of your project, and
those preview addresses are public unless you change that. A preview does not wait for the check.
In our trial, a fake password that the check had stopped could still be read at the preview
address of `main`. Choose one:

- **Put them behind a sign-in.** Go to **Settings > General** and turn on the access policy for
  previews. Cloudflare's guide calls the button **Enable access policy**. In December 2026 we saw
  it in the dashboard as **Preview access > Restrict previews**.
  Source: [customize preview deployments access](https://developers.cloudflare.com/pages/configuration/preview-deployments/#customize-preview-deployments-access).
- **Turn them off.** Under **Settings > Build > Branch control**, set the preview branches to
  **None**. This stops new previews. Previews that already exist stay reachable until they are
  deleted.
  Source: [preview branch control](https://developers.cloudflare.com/pages/configuration/branch-build-controls/#preview-branch-control).

Open an old preview address in a private browser window to see that it is closed.

**3. Move your deploy hooks.** A deploy hook builds the branch that was chosen when it was made. If
you have one, for example for a content system, add a new one under **Settings > Build > Add deploy
hook** with `live` as the branch. Put its address where the old one was used, then delete the old
hook. The address works like a password, so do not put it in your code or in a chat.
Source: [deploy hooks](https://developers.cloudflare.com/pages/configuration/deploy-hooks/).

### Coolify

We have not tried this host yet. Menu names can differ between versions.

**1. Change the branch.** Open your application, go to its **Git Source** settings and set the
branch to `live`. Save.
Source: [application settings](https://coolify.io/docs/applications/configuration/overview).

**2. Keep automatic deployments on.** Under **Advanced > Deployment**, **Auto deploy** should be
**Deploy on push (webhooks)**. Coolify then deploys after a push to the branch you chose, and a push
to another branch does not update the production application.
Source: [automatic deployments](https://coolify.io/docs/applications/deployments/automatic-deployments).

**3. Look at preview deployments.** They run the code of a pull request on your server, without
waiting for the check. If you do not need them, turn off **Enable preview deployments** under
**Preview Deployments**. If you do, keep **PR deployment access** on **Repository members only** and
give previews their own passwords. A preview address is not behind a sign-in just because
Coolify made it.
Source: [preview deployments](https://coolify.io/docs/applications/deployments/preview-deployments).

**4. Look for other ways to deploy.** If something calls the application's
[deploy webhook](https://coolify.io/docs/core/automation/deploy-webhooks), or a script sets a
branch or a commit, make sure it uses `live` as well.

### See it work

Make a small change you can recognise on the site, such as one word. Merge it into `main`.

**What you see:** the check runs first. When it passes, `live` moves. Only then does your host start
a new deployment, and it names the branch `live`.

If the host starts when `main` moves, it still watches `main`. Go back to the first item.

## Step 4: see it stop something

Now add a fake secret and see the check refuse it. We use a new private key that opens nothing.
Never use a real one.

```bash
git switch main
git pull
git switch -c release-check-test
ssh-keygen -q -t ed25519 -N "" -C "test" -f release-check-test.txt
git add -f release-check-test.txt
git commit -m "Test the release check"
git push -u origin release-check-test
```

In the older Windows PowerShell, an empty `""` can get lost. Use Git Bash there.

Open a pull request from this branch. **Do not merge it.**

**What you see:** the result "Stopped: this change adds a serious problem", with "A private key is
in the code" and the name of the file. "Move live forward" is skipped and `live` stays where it is.

Then clean up. Close the pull request and run:

```bash
git switch main
git push origin --delete release-check-test
git branch -D release-check-test
rm -f release-check-test.txt release-check-test.txt.pub
```

### If GitHub refuses the push

GitHub has its own protection, called push protection. It blocks known kinds of tokens before they
reach the repository. That is why we do not use a fake token of a well-known service here. Private
keys are only blocked when a project has turned on
[generic patterns](https://docs.github.com/en/code-security/concepts/secret-security/about-push-protection#generic-patterns).

If your push is refused, that protection works, and nothing reached GitHub. The message has a link.
Open it with the same account and choose **It's used in tests** if you want to go on with this
test. You may need permission from an administrator.
[GitHub's guide to a blocked push](https://docs.github.com/en/code-security/how-tos/secure-your-secrets/work-with-leak-prevention/push-protection-on-the-command-line#bypassing-push-protection).

## Two things worth doing next

- **Require the check before merging.** A stopped change can still be merged unless you add a rule.
  It will not go live, but it blocks everything after it until it is fixed. In
  [a branch protection rule](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)
  for `main`, require the status check "Release Check". For private repositories
  [this depends on your GitHub plan](https://docs.github.com/en/get-started/learning-about-github/githubs-plans).
- **Tell your team** where the emergency commands are:
  [publishing by hand](publishing.md#publish-by-hand-in-an-emergency).
