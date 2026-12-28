# Publishing from `live`

`live` is a normal branch in your project. It holds the commit that your host should publish. You
never work in it. You merge into `main`, as before.

## What moves it

The publish job runs after the check passed, on your main branch, after a push or when you start the
run by hand.

| Where `live` is | What the job does |
| --- | --- |
| It does not exist yet | Creates it at the commit that passed |
| It is behind that commit | Moves it forward to that commit |
| It already holds that commit | Leaves it alone |
| It holds a newer commit, because an older run ended later | Leaves it alone and says so |
| It holds work that is not in that commit | Leaves it alone and the job fails |

It never moves `live` backwards and never forces it.

Each commit it publishes gets a mark on GitHub, "Release Check: published". That is how the next run
can tell whether `live` was moved by hand.

## Nothing was published

Look at these in order:

1. **Did a run start?** Open **Actions** on GitHub. If there is no run for your commit, start one:
   choose "Release Check", then **Run workflow** on `main`. With GitHub's command line it is
   `gh workflow run release-check.yml --ref main`. Two known causes: the commit message holds
   [a word that skips runs](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/skip-workflow-runs),
   such as `[skip ci]`, or a workflow pushed the commit with GitHub's own token, and
   [such a push starts no new run](https://docs.github.com/en/actions/concepts/security/github_token#when-github_token-triggers-workflow-runs).
2. **Did the check pass?** If not, [read the result](results.md).
3. **Did "Move live forward" succeed?** Its message says what happened and what to do.
4. **Did `live` move, but the site did not change?** Then look at your host: does it watch `live`, and
   did its build succeed?

## Publish by hand in an emergency

Use this when something has to go out now and the check stands in the way. You need write access.

**What you publish this way has not passed.** From then on, its problems count as "already there" and no
longer stop later changes. Write down what you skipped, and fix it.

Publish what is in `main` now:

```bash
git fetch origin
git push origin origin/main:refs/heads/live
```

Publish one exact commit of `main`:

```bash
git fetch origin
git push origin <full commit>:refs/heads/live
```

If git answers that the push is rejected because it is not a fast-forward, `live` holds something
your commit does not. Do not force it. Look at the difference first:

```bash
git log --oneline origin/main..origin/live
```

The next run says that `live` held a commit that was not put there by Release Check. That is a notice,
not an error.

### `live` holds work that is not in `main`

This happens when someone pushed a fix straight to `live`. The publish job then fails until `main` has
that work too. Bring it over:

```bash
git fetch origin
git switch -c bring-live-back origin/main
git merge origin/live
git push -u origin bring-live-back
```

Open a pull request and merge it with a **merge commit**. Do not squash or rebase it, because that
makes new commits and `live` would still hold a different one.

## Changes to workflow files

GitHub guards the files in `.github/workflows`. To edit them, a GitHub app needs
[a permission called "Workflows"](https://docs.github.com/en/apps/creating-github-apps/registering-a-github-app/choosing-permissions-for-a-github-app#choosing-permissions-for-git-access),
and that one is not in
[the list of permissions a job can ask for](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax#permissions).

In our trial in December 2026, GitHub did let the job move `live` to a commit that changed a workflow
file, when that commit was already in `main`. We cannot promise that it always will. If GitHub
refuses, the job fails and gives you one command, with the commit filled in:

```bash
git push origin <full commit>:refs/heads/live
```

That commit did pass the check, so you skip nothing by running it.

## Go back to an older version

`live` does not go backwards. There are two ways, and you often want both:

**1. Fast: go back on your host.** This changes your site and leaves GitHub as it is.

- [Cloudflare Pages: rollbacks](https://developers.cloudflare.com/pages/configuration/rollbacks/)
- [Coolify: rollbacks](https://coolify.io/docs/applications/deployments/rollbacks). Coolify says that this
  does not undo changes to a database.

The next time `live` moves, your host publishes the new commit. So do the second step before the next
merge.

**2. Lasting: take the change back in `main`.**

```bash
git switch main
git pull
git switch -c take-it-back
git revert <commit>
git push -u origin take-it-back
```

For a merge commit, use `git revert -m 1 <commit>`. Open a pull request and merge it. After a pass,
`live` moves forward to a commit with the older code.

This can be stopped as well. If the older code used a package with a serious hole, and `live` holds the
fixed one, the hole is new again.

## If you deploy from GitHub Actions

A branch that is moved with GitHub's own token
[does not start other workflows](https://docs.github.com/en/actions/concepts/security/github_token#when-github_token-triggers-workflow-runs).
So a workflow with `on: push` for `live` does not start when the publish job moves it. Put your
deployment in the same workflow file instead, as a job with `needs: check` and the same `if` as the
publish job.

## Undo the whole set-up

Do it in this order, so that your site never waits for a branch that no longer moves:

1. On your host, set the production branch back to `main`. Move your deploy hooks back too, and turn
   previews back on if you want them.
2. Merge a small change and see that it goes live from `main`.
3. If you required "Release Check" before merging, remove it from the branch rule.
4. Delete `.github/workflows/release-check.yml` and, if you have it, `.nincol/accepted.json`.
5. Delete the branch:

```bash
git push origin --delete live
```

The marks on old commits stay. They do nothing.
