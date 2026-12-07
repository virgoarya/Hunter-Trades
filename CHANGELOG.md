# Changelog
All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed
- **Dashboard Overhaul**: Fully implemented TraderWaves-style layout with asymmetric 12-column grid.
- **Analytics Performance**: Summary rail moved to the right for better visual hierarchy on wide screens.
- **Demo Mode**: Refined demo trading data generator with 500 deterministic trades, realistic win streaks, and balanced KPIs ($15k+ Net P&L).
- **UI Polish**:
    - Removed redundant unit selector from toolbar to simplify focus on USD performance.
    - Added integrated demo banner directly in the toolbar.
    - Fixed breakeven calculation logic using average win/loss ratio.
    - Enhanced typography and color contrast for accessibility (WCAG focus).
- **Architecture**: Fixed `sessionFor` UTC alignment in data processing.
