# Agent Guide

Instructions for AI coding agents (Claude Code, Codex, Cursor, etc.) working in this project.

This project is built on [Velocity](https://github.com/southwellmedia/velocity). Read and follow @.agents/velocity.md before changing code. Velocity upgrades keep that file current, so put your own rules here instead.

Step-by-step skills for common tasks are in `.agents/skills/`: `velocity-start-site` (set up or rebuild the whole site from a brief), `velocity-add-page`, `velocity-add-component`, `velocity-add-content`, `velocity-add-locale`, `velocity-connect-forms` and `velocity-rebrand`. If your tool doesn't load skills automatically, read the matching `SKILL.md` before starting the task.

## Project notes

<!-- This file is yours. Upgrades won't change it. Add project-specific rules here. -->

### Site version

The site version is `version` in `package.json`. The footer shows it as written, with no "v" in front (for example "6.0.1"). Change the version in each change that goes live, and change `package-lock.json` to match. Use this guide (Harry, 6 December 2026). The examples are a guide, not strict rules:

- **Letter suffix** (`6.0.0a`, then `6.0.0b`, `6.0.0c` ...): very small changes that visitors almost cannot see, for example a word in the footer or a small fix. Each new number starts without a letter.
- **Last number** (`6.0.1`, `6.0.2` ...): small changes, for example new content on a page (such as a photography collection), colour adjustments, or a change to a policy. Remove the letter.
- **Middle number** (`6.1.0`, `6.2.0` ...): large changes that change the site a lot, for example a new page. Set the last number to 0 and remove the letter.

Tell Harry which version you suggest, and why, before he commits. npm 10.9.2 accepts the letter suffix in `npm install` and `npm ci`. Do not use `npm version`, because it does not accept the letter.
