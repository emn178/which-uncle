# The Amplify skill, and where it was used

The competition asks for proof that the Amplify skill from the AWS Agent Toolkit was installed and used to build the app. This is that record. The outputs are as the commands printed them, with the home folder shortened to `~`.

## Installed

The skill was installed with the toolkit that ships in the AWS CLI, on the evening of 9 December 2026:

```
$ aws --version
aws-cli/2.43.5 Python/3.14.10 Darwin/24.4.0 exe/arm64
```

The toolkit's own list of installed skills, filtered to this one (the full list has 84 entries):

```
$ aws agent-toolkit list-installed-skills
{
  "skills": [
    {
      "agent": "Universal (Codex, Devin, Gemini CLI, OpenCode, Windsurf)",
      "name": "aws-amplify",
      "path": "~/.agents/skills/aws-amplify/SKILL.md"
    },
    {
      "agent": "Claude Code",
      "name": "aws-amplify",
      "path": "~/.claude/skills/aws-amplify/SKILL.md"
    },
    {
      "agent": "Cursor",
      "name": "aws-amplify",
      "path": "~/.cursor/skills/aws-amplify/SKILL.md"
    }
  ]
}
```

The copy the coding agent (Claude Code) reads, with its install time and version:

```
$ ls -l ~/.claude/skills/aws-amplify/SKILL.md
-rw-r--r--  1  11652  Dec  9 22:33  SKILL.md

$ cat ~/.claude/skills/aws-amplify/.aws-skill-metadata
{"version": "v3"}
```

## The order things happened in

| When (Taiwan time) | What |
|---|---|
| 9 Dec, 19:24 | First commit: the kinship engine, the term data and a static chart page. No AWS in it yet. |
| 9 Dec, 22:33 | Amplify skill installed. |
| 10 Dec, 12:57 | Amplify app created; first deploy to the preview environment. |
| 10 Dec | Production environment deployed. |

Everything that touches AWS came after the skill was installed.

## What the skill was used for

The agent loaded the skill at each Amplify step and followed it, instead of working from what it remembered of older Amplify versions:

- **Choosing Gen 3** and creating the app with `aws amplifygen3 create`, which wrote [`amplify.jsonc`](../amplify.jsonc).
- **The local stack** (`aws amplifygen3 local run`): Postgres, sign-in and a mailbox for the sign-in emails, used for every test of sign-in, saving and the share link before anything was deployed.
- **The migration** in [`migrations/`](../migrations): the table, its row level security policies, and the `security definer` function behind the share link. The skill's rules shaped it: row level security on from the start, no policy that lets everyone read, and an applied migration is never edited.
- **Sign-in settings**: email one-time codes, turned on in `amplify.jsonc`.
- **The build settings**: installing with `npm ci` in two folders so the build service can reproduce it from the lock files.
- **Deploying**: preview first for every change, production only on the owner's say-so.

It also set limits the agent kept to: never deploying to production, deleting anything or resetting the local database without the owner's explicit yes, and never committing the secrets folder.
