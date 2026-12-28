# All rules

The name in the first column is what you write as `rule` in
[`.nincol/accepted.json`](accepting.md).

- **Stops** means that a new problem of this kind stops the change.
- **Warns** means that it is listed, and the change goes on.
- A problem that is already in `live` never stops a change.

## Passwords and keys

| Rule | What it finds | Result | How to fix it |
| --- | --- | --- | --- |
| `password-private-key` | A private key | Stops | Replace it at its provider first. Then keep the new one outside the code |
| `password-aws-access-token` | An AWS access key | Stops | Replace it at its provider first. Then keep the new one outside the code |
| `password-stripe-access-token` | A live payment key | Stops | Replace it at its provider first. Then keep the new one outside the code |
| `password-github-pat`, `password-github-fine-grained-pat`, `password-github-oauth`, `password-github-app-token`, `password-github-refresh-token` | A GitHub token | Stops | Replace it at its provider first. Then keep the new one outside the code |
| `password-gitlab-pat`, `password-gitlab-pat-routable`, `password-gitlab-deploy-token`, `password-gitlab-runner-authentication-token`, `password-gitlab-runner-authentication-token-routable` | A GitLab token | Stops | Replace it at its provider first. Then keep the new one outside the code |
| `password-openai-api-key` | An OpenAI key | Stops | Replace it at its provider first. Then keep the new one outside the code |
| `password-anthropic-api-key`, `password-anthropic-admin-api-key` | An Anthropic key | Stops | Replace it at its provider first. Then keep the new one outside the code |
| `password-huggingface-access-token` | A Hugging Face token | Stops | Replace it at its provider first. Then keep the new one outside the code |
| `password-perplexity-api-key` | A Perplexity key | Stops | Replace it at its provider first. Then keep the new one outside the code |
| `password-npm-access-token` | An npm token | Stops | Replace it at its provider first. Then keep the new one outside the code |
| `password-pypi-upload-token` | A PyPI token | Stops | Replace it at its provider first. Then keep the new one outside the code |
| `password-rubygems-api-token` | A RubyGems token | Stops | Replace it at its provider first. Then keep the new one outside the code |
| `password-slack-bot-token`, `password-slack-user-token`, `password-slack-app-token` | A Slack token | Stops | Replace it at its provider first. Then keep the new one outside the code |
| `password-slack-webhook-url` | A Slack webhook address | Stops | Replace it at its provider first. Then keep the new one outside the code |
| `password-sendgrid-api-token` | A SendGrid key | Stops | Replace it at its provider first. Then keep the new one outside the code |
| `password-sendinblue-api-token` | A Brevo key | Stops | Replace it at its provider first. Then keep the new one outside the code |
| `password-shopify-access-token`, `password-shopify-custom-access-token`, `password-shopify-private-app-access-token` | A Shopify token | Stops | Replace it at its provider first. Then keep the new one outside the code |
| `password-shopify-shared-secret` | A Shopify secret | Stops | Replace it at its provider first. Then keep the new one outside the code |
| `password-digitalocean-access-token`, `password-digitalocean-pat`, `password-digitalocean-refresh-token` | A DigitalOcean token | Stops | Replace it at its provider first. Then keep the new one outside the code |
| `password-azure-ad-client-secret` | An Azure client secret | Stops | Replace it at its provider first. Then keep the new one outside the code |
| `password-cloudflare-origin-ca-key` | A Cloudflare key | Stops | Replace it at its provider first. Then keep the new one outside the code |
| `password-heroku-api-key-v2` | A Heroku key | Stops | Replace it at its provider first. Then keep the new one outside the code |
| `password-flyio-access-token` | A Fly.io token | Stops | Replace it at its provider first. Then keep the new one outside the code |
| `password-databricks-api-token` | A Databricks token | Stops | Replace it at its provider first. Then keep the new one outside the code |
| `password-doppler-api-token` | A Doppler token | Stops | Replace it at its provider first. Then keep the new one outside the code |
| `password-hashicorp-tf-api-token` | A Terraform token | Stops | Replace it at its provider first. Then keep the new one outside the code |
| `password-pulumi-api-token` | A Pulumi token | Stops | Replace it at its provider first. Then keep the new one outside the code |
| `password-planetscale-api-token`, `password-planetscale-oauth-token` | A PlanetScale token | Stops | Replace it at its provider first. Then keep the new one outside the code |
| `password-planetscale-password` | A PlanetScale password | Stops | Replace it at its provider first. Then keep the new one outside the code |
| `password-grafana-service-account-token` | A Grafana token | Stops | Replace it at its provider first. Then keep the new one outside the code |
| `password-sentry-org-token`, `password-sentry-user-token` | A Sentry token | Stops | Replace it at its provider first. Then keep the new one outside the code |
| `password-postman-api-token` | A Postman key | Stops | Replace it at its provider first. Then keep the new one outside the code |
| `password-linear-api-key` | A Linear key | Stops | Replace it at its provider first. Then keep the new one outside the code |
| `password-notion-api-token` | A Notion token | Stops | Replace it at its provider first. Then keep the new one outside the code |
| `password-airtable-personnal-access-token` | An Airtable token | Stops | Replace it at its provider first. Then keep the new one outside the code |
| `password-1password-service-account-token` | A 1Password token | Stops | Replace it at its provider first. Then keep the new one outside the code |
| `password-age-secret-key` | An age private key | Stops | Replace it at its provider first. Then keep the new one outside the code |
| `password-database-address` | A password inside the address of a database, such as `postgres://` | Warns | If it is real, replace it. Then keep the address outside the code |
| `password-generic-api-key` | Text that looks like a password or key | Warns | If it is real, replace it. Then keep it outside the code |
| `password-` and another name | Any other text that looks like a password or key of one service | Warns | If it is real, replace it. Then keep it outside the code |

## Packages

| Rule | What it finds | Result | How to fix it |
| --- | --- | --- | --- |
| `package-` and the name of the hole, such as `package-CVE-2021-23337` | A version with a known hole rated high or critical, when a fixed version exists | Stops | Update to the version the result names |
| `package-MAL-` and a number | A version known to be malware | Stops | Remove it, and replace every password the computer or build could read |
| `package-` and the name of the hole | A hole without a fixed version, a less serious one, one with no rating, or one the sources do not agree on | Warns | Read what the result says, and update when a fixed version is out |

## Risky code

In test files a rule that stops only warns, and a rule that warns says nothing.

"Web languages" means JavaScript, TypeScript, Python, PHP, Java, Kotlin, Go, C# and Ruby. The script
parts of Vue, Svelte and Astro files are read as TypeScript.

| Rule | Languages | What it finds | Result | How to fix it |
| --- | --- | --- | --- | --- |
| `code-sql-from-request` | Web languages | What a visitor sends, placed inside the text of a database query | Stops | Write a placeholder and pass the value separately. Choose names of columns from a fixed list |
| `code-shell-from-request` | Web languages | What a visitor sends, placed in a shell command | Stops | Pass a list of arguments and use no shell |
| `code-eval-from-request` | JavaScript, TypeScript, Python, PHP, Ruby | What a visitor sends, run as code | Stops | Read it as JSON, or choose from a fixed list |
| `code-path-from-request` | Web languages | What a visitor sends, used to choose a file | Stops | Keep only the file name, or check that the full path is inside your folder |
| `code-unsafe-load-from-request` | JavaScript, TypeScript, Python, PHP, Java, C#, Ruby | What a visitor sends, read by a loader that can start code, such as `pickle` or `unserialize` | Stops | Use JSON |
| `code-html-from-request` | PHP, Ruby | What a visitor sends, written into the page as it is | Stops | Write it with `htmlspecialchars`, or leave out `html_safe` |
| `code-tls-check-off` | Every language we read | The check of certificates is switched off | Stops | Remove the setting, or trust that one certificate |
| `code-jwt-not-checked` | JavaScript, TypeScript, Python | A login token accepted with the algorithm `none`. In Python also with its signature unchecked | Stops | Check the signature and allow only your own algorithm |
| `code-secret-in-browser` | JavaScript, TypeScript | A secret in a setting that is built into the website or app, such as `VITE_..._SECRET_KEY` | Stops | Replace the secret, and use the new one only on your server |
| `code-address-from-request` | JavaScript, TypeScript, Python, PHP, Java, Go | Your server calls an address the visitor chooses | Warns | Allow only the hosts you expect |
| `code-nosql-from-request` | JavaScript, TypeScript, Python | What a visitor sends, used as a filter for a database such as MongoDB | Warns | Turn it into text first, or write `$eq` |
| `code-plain-http` | JavaScript, TypeScript, Python | A call to another server over `http` or `ws` | Warns | Use `https` or `wss` |
| `code-key-in-address` | JavaScript, TypeScript, Python | A key or token inside the address of a call | Warns | Send it in a header |
| `code-html-from-variable` | JavaScript, TypeScript, Python | A value shown as raw HTML | Warns | Show it as text, or clean it first |
| `code-redirect-from-request` | JavaScript, TypeScript, Python, PHP, Java, Go, C#, Ruby | A redirect to an address the visitor chooses | Warns | Allow only addresses on your list, or paths of your own site |
| `code-weak-password-hash` | JavaScript, TypeScript, Python, PHP, Java, Go | A password stored or compared with a fast hash, such as MD5 or SHA | Warns | Use argon2, scrypt or bcrypt |
| `code-debug-on` | Python, PHP | `DEBUG = True` or `WP_DEBUG_DISPLAY` in the settings of a live site | Warns | Set it to false |
| `code-cors-open` | JavaScript, TypeScript, Python | Every website may call yours with the visitor's sign-in | Warns | List the websites that may |
| `code-secret-in-plain-storage` | JavaScript, TypeScript, Java, Kotlin, Swift, Dart | A mobile app keeps a password or sign-in token in plain storage | Warns | Use the Keychain or Keystore |
| `code-web-view-open` | Java, Kotlin | A web page inside an Android app has its protections switched off | Warns | Remove the setting |
| `code-sql-from-variable` | Swift, Dart | A value written into the text of a query inside a mobile app | Warns | Write a question mark and bind the value |

## Settings

| Rule | Files | What it finds | Result | How to fix it |
| --- | --- | --- | --- | --- |
| `env-file` | `.env`, `.env.*`, `*.env`, `.envrc`. Not example, sample, template or test files | A settings file in git with a real password or key | Stops. Warns for files named for development, in test or example folders, or without a real secret | Remove it from git, add it to `.gitignore`, and replace every password and key in it |
| `database-port-open` | Compose files, and the files they include | A database port published on every address of the server | Stops in files named for production, staging, live or deploy, and in the default file when no production file stands beside it or one folder up. Warns in other files | Remove the `ports` entry, or write `127.0.0.1:5432:5432`. That is right on a developer's computer too |
| `action-not-pinned` | `.github/workflows/*.yml` and `.yaml`, `action.yml`, `action.yaml` | An action or image not fixed to a full commit or digest | Warns | Write the full 40-character commit after the `@`, or the `sha256` digest for an image |
| `container-runs-as-root` | `Dockerfile`, `Dockerfile.*`, `*.Dockerfile`, `Containerfile` | A last stage that runs, or may run, as root | Warns | Add a `USER` line with an ordinary user near the end, for example `USER 1000` |
| `app-debug-on` | `AndroidManifest.xml`, except in debug builds | The app is sent out with debugging switched on | Stops | Remove `android:debuggable` |
| `signing-key-file` | `*.jks`, `*.keystore`, `*.p12`, `*.pfx`. Not the debug key or lists of trusted certificates | The file that signs an app | Stops. Warns in test and example folders | Take it out of git and ask the app store for a new upload key |
| `signing-password` | Gradle files, `key.properties` and similar | The password of a signing key, written out | Stops. Warns in test and example folders | Read it from the secret store of your build service, and change it |
| `database-open-to-everyone` | Rules of Firestore, Firebase Storage and the Firebase Realtime Database | Everyone may write, without signing in | Stops. Warns in test and example folders | Say who may write |
| `app-plain-connections` | `AndroidManifest.xml`, `res/xml/*.xml`, `Info.plist` | The app may connect anywhere without encryption | Warns | Use `https`, with an exception for one address if you must |
| `app-trusts-added-certificates` | `res/xml/*.xml` | The app trusts certificates that were added to the phone | Warns | Move it into `debug-overrides` |
