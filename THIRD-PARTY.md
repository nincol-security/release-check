# Work by others

Nincol Release Check uses the programs, data and actions below. Thank you to the people who make
them. They have not reviewed or approved this project.

## Programs downloaded when the check runs

The check does not contain these programs. It downloads the files their makers publish on
GitHub, compares each with a stored checksum, and starts it without changing it.

### gitleaks 8.30.1

- Used for: finding passwords and keys
- Source: <https://github.com/gitleaks/gitleaks/tree/v8.30.1>
- Download: <https://github.com/gitleaks/gitleaks/releases/tag/v8.30.1>
- Licence: MIT, <https://github.com/gitleaks/gitleaks/blob/v8.30.1/LICENSE>
- Copyright (c) 2019 Zachary Rice

Our file `rules/passwords.toml` builds on the rules inside this program. Its two rules for payment keys
are adapted from the gitleaks rule `stripe-access-token`, so the licence text is repeated here:

```text
MIT License

Copyright (c) 2019 Zachary Rice

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### opengrep 2.2.0

- Used for: finding risky code. The rules in `rules/code` are ours and are not part of opengrep
- Source: <https://github.com/opengrep/opengrep/tree/v2.2.0>
- Download: <https://github.com/opengrep/opengrep/releases/tag/v2.2.0>
- Licence: GNU Lesser General Public License, version 2.1,
  <https://github.com/opengrep/opengrep/blob/v2.2.0/LICENSE>
- Copyright (C) 2019, 2020, 2021, 2022, 2023, 2024 Semgrep Inc., as written in
  <https://github.com/opengrep/opengrep/blob/v2.2.0/COPYRIGHT>
- Opengrep is a fork of Semgrep v1.100.0, created by Semgrep Inc. Its makers state that Opengrep is not
  affiliated with or endorsed by Semgrep Inc.

## Data

### OSV.dev

The package check asks the public service `api.osv.dev` which known holes a package has.
Short descriptions from its records appear in the results. We keep no copy of the data.

The code of the service is under the Apache License 2.0,
<https://github.com/google/osv.dev/blob/master/LICENSE>. The data comes from many sources, each with its
own licence. The OSV project lists them at <https://google.github.io/osv.dev/data/>. The ones that matter
most, as listed there on 28 December 2026:

| Source | Licence |
| --- | --- |
| [GitHub Advisory Database](https://github.com/github/advisory-database) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [PyPI Advisory Database](https://github.com/pypa/advisory-database) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [Python Software Foundation Database](https://github.com/psf/advisory-database) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [OpenSSF Malicious Packages](https://github.com/ossf/malicious-packages) | [Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0) |

## Actions in the examples

The workflow in our guides uses this action. It is not part of this repository.

### actions/checkout 7.0.1

- Commit: `3d3c42e5aac5ba805825da76410c181273ba90b1`
- Source: <https://github.com/actions/checkout/tree/v7.0.1>
- Licence: MIT, <https://github.com/actions/checkout/blob/v7.0.1/LICENSE>
- Copyright (c) 2018 GitHub, Inc. and contributors
