# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

Commit convention: [Conventional Commits](https://www.conventionalcommits.org/) (`feat`, `fix`, `style`, `refactor`, `chore`, etc.).

## [Unreleased]

### Added
- Dashboard: widget catalogue modal, board/widget management (`useBoardManager`), and dashboard widget set (KPI, PnL curve, calendar, recent trades, radar/Pro widgets). (`0664f93`)
- Dashboard: account selector wired to journal data (`buildAccountsFromJournals`, `/api/journals`). (`0664f93`)
- Workspace: launcher shell with data-driven app matrix and command palette. (`89d9058`)
- Auth: redirect `/` to `/workspace` after login with consistent redirect target. (`d234b83`)
- Dashboard: prop-firm dashboard layout (redesign + layout CSS). (`1cec103`, `8aad5c7`)
- Journal app with landing redesign (initial app). (`f0eaf09`)

### Changed
- Dashboard: restructure and polish dashboard/global page layouts. (`fe4ed95`)
- Dashboard: modernize prop-firm dashboard UI. (`107597e`)

### Fixed
- Dashboard: `computeDrawdownStats`/`computeExecutionStats` crash (`toNum` undefined → use `num`) that blanked `/dashboard`; wire account selector and widget catalogue end-to-end. (`0664f93`)
- Workspace: make inline SVG icons visible. (`4d613eb`)
- Dashboard: clear loading state after journals fetch. (`78648d2`)
- Payment: persist order plan and fix webhook plan lookup. (`391e459`)
- Subscription: use real plan cost and activation date in `/status`. (`1c8feb0`)
- Auth/risk: resolve auth slot bug, risk stats, and user context wiring. (`40f5def`)

## [0.0.0] - 2026-12-05

### Added
- Initial commit. (`809530d`)
