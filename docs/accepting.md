# Accept a problem for a while

Sometimes you cannot fix a problem today, or the check is mistaken. You can then accept that problem
until a date you choose, at most 90 days away. It stays visible in every result, with your reason.

## Write it down

Create `.nincol/accepted.json` in your project and commit it. The file is a list:

```json
[
  {
    "rule": "database-port-open",
    "file": "docker-compose.yml",
    "reason": "The firewall of our hosting provider lets only our office reach this port. Tested from outside.",
    "until": "2027-02-28"
  }
]
```

| Field | What to write |
| --- | --- |
| `rule` | The rule, exactly as the result shows it after "Rule:" |
| `file` | The path of the file, exactly as in the result, without the line number |
| `reason` | Why it is fine for now. Someone else should understand it |
| `until` | The last day it counts, as year-month-day. At most 90 days from today. Days follow UTC |

All four fields are needed, as text. No other fields are allowed.

Put the entry in the same pull request as the change that was stopped. The check reads the file from
the change itself, so it works at once.

## What an entry covers

**An entry covers every problem of that rule in that file.** That includes one that is added later,
while the entry still counts. So accept as little as you can, and choose a near date.

It covers no other file and no other rule. If the file is renamed, the entry no longer fits.

You cannot switch off a rule or a whole check.

## When an entry is refused

A mistake in the file never lets a problem through. The entry does not count, and the result tells
you why under **Your list of accepted problems**.

| What is wrong | What happens |
| --- | --- |
| The date has passed | That entry does not count |
| The date is more than 90 days away | That entry does not count |
| A field is missing, empty or not text | That entry does not count |
| There is a field we do not know | That entry does not count |
| The file is not valid JSON, or not a list | No entry counts |

## When the date has passed

The problem is listed again. What happens next depends on where it is:

- **It was never published:** it stops the change again.
- **It is already in `live`:** it is listed as "already there". It does not stop later changes, so
  nothing forces you to fix it. Put the date in your own calendar too.
- **It is a serious hole in a package that became known in the last 30 days:** the
  [weekly run](results.md#the-weekly-run) fails until you fix it or accept it again.

To accept it for longer, look at it again, then write a new date.

## Who may accept

Anyone who can change your project can add an entry. So treat a change to `.nincol/accepted.json` as
a decision: a second person should read the reason before it is merged.

Do not write a password in the reason. It is shown in the results.
