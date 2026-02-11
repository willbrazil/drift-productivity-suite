# Drift Productivity Suite

A multi-package repository demonstrating how a single repo can ship multiple Drift packages:

- **`todoist-sync`** — Integration for syncing Todoist tasks
- **`todoist-task`** — Entity type for Todoist tasks (depends on todoist-sync)
- **`focus-mode`** — Plugin that combines Pomodoro-style focus tracking with task blocking

## Repository Structure

```
drift-productivity-suite/
├── README.md
├── packages/
│   ├── todoist-sync/          # Integration package
│   │   ├── drift.manifest.json
│   │   └── components/
│   │       └── NavSection.tsx
│   ├── todoist-task/          # Entity package
│   │   └── drift.manifest.json
│   └── focus-mode/            # Plugin package
│       ├── drift.manifest.json
│       └── components/
│           └── NavSection.tsx
```

## How Multi-Package Repos Work

Each subdirectory under `packages/` is a standalone Drift package with its own `drift.manifest.json`.
When the Drift Store installs from this repo, it installs each sub-package independently into
`$DRIFT_HOME/store/packages/<package-id>/`.

The registry entries for each package all point to the same `repository` field but
the store knows to look in `packages/<id>/` within the cloned repo.
