# Questions

## Is my code sent anywhere?

Not to Nincol. The check runs on the runner of your own GitHub project. We receive the name of the
project, whether it is public, the number of the run and the version of the check, and not the result.
[Everything we receive](how-it-works.md#what-nincol-gets).

The names and versions of your packages go to [osv.dev](https://osv.dev), a public list of known holes. Names
of private packages can be among them.

## Do I need an account or a key?

No. GitHub confirms which project is running, with a signed note that works for a few minutes. That is
what `id-token: write` in the workflow file is for.

## What happens when Nincol cannot be reached?

The starter tries three times. After that the result is "could not check", so nothing new goes live and your
site stays as it is. If something urgent has to go out, you can
[publish by hand](publishing.md#publish-by-hand-in-an-emergency).

## Can other people see my results?

Whoever can see the runs of your project can see the results. In a public repository that is everyone,
so a problem that was found there is public too. Passwords and keys are never printed.

## Does it replace a code review or a penetration test?

No. It finds known kinds of mistakes in files. A reviewer understands what your program is meant to do.
A penetration test tries to get into the running system. This check does neither.

## Does a pass mean my site is secure?

No. It means these four checks found nothing new that has to stop the change. Old problems, and
everything the checks do not look for, can still be there.

## Does it work in a private repository? What does it cost at GitHub?

It works in both kinds. The standard runners of GitHub are free in public repositories. In a private
one, each run uses part of the amount that is included in your GitHub plan, and GitHub can charge for
use above it. A merge starts two jobs, and every pull request and weekly run starts one.
[GitHub Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions)

## Does it work with my host?

It should work with a host that publishes when a branch you choose moves. Set that branch to `live`.
Then check three more things: previews of other branches, deploy hooks, and anything else that can
start a deployment.

We have tried Cloudflare Pages. We have not tried Coolify yet. For every other host, follow
["See it work"](set-up.md#see-it-work) before you rely on it.

Do you deploy from GitHub Actions? Read
[this part first](publishing.md#if-you-deploy-from-github-actions).

## Does it work with GitLab or Bitbucket?

No, only with GitHub.

## Does it work in a monorepo?

The check looks at the whole repository each time, in every folder. It cannot be limited to one part.
There is one `live` for the repository, so a serious problem in one project holds back all of them.

Your host can still decide which project to build:
[Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/monorepos/) and
[Coolify](https://coolify.io/docs/applications/deployments/automatic-deployments) both have settings
for it.

## My project has many old problems. Can I start?

Yes. What is already in `live` does not stop a change. Old problems with passwords, packages and settings
are listed in each result, so you can work through them. Risky code is listed only for the files a change
touches. To see it for the whole project, open the result of the first run on `main`, or of a weekly run. Start with passwords, because those can be in use by someone else today.

## Can I look at it first, without stopping anything?

Yes. Do steps 1 and 2 of the [set-up](set-up.md) and leave your host on `main`. To keep the job green as
well, set `stop` to `'false'`:

```yaml
      - uses: nincol-security/release-check@58be3b838857ed5d2d39e27d62f2e99aee203e6a # v1.0.0
        with:
          stop: 'false'
```

The publish job then runs after every push, whatever was found. Take the setting out again before
you point your host at `live`.

## Can someone get around it?

Yes. Someone with write access can move `live` by hand, accept a problem or change the workflow file.
The check catches accidents. It does not stop a colleague who wants to get past it.

## What happens with a pull request from a fork?

It gets the result "could not check". GitHub gives such a run
[a token that can only read](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#workflows-in-forked-repositories),
so it cannot show which project it belongs to, and we do not hand out the checker without that.

`live` is still protected: after you merge, the check runs on your main branch, and `live` moves only if it
passes. If you want to see the result first, look at the change, push it to a branch of your own project
and open a pull request from there.

## Does it run the code of my project?

No. It reads the files and the git history. It does not install your packages and does not start your
tests or your build.

## Which runner do I need?

An Ubuntu runner of GitHub, `ubuntu-latest`. We do not support other systems.

## How do I get a newer version?

Open [the set-up page](https://nincol.com/release-check/set-up#update) and copy the file again. It always holds the
newest version. A run also says so when a newer version is ready, and you can get an email about it.

Change the file in a pull request, so you see the first result before you publish with it. A new version can
find things the old one did not. What it finds in `live` as well counts as "already there".

## Can I help to improve it?

Yes. [CONTRIBUTING.md](../CONTRIBUTING.md) says what you can change, and how to report a false alarm.

## Who made this?

Nincol, a cyber security company. Write to [info@nincol.com](mailto:info@nincol.com).
