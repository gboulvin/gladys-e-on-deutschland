# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.0] - 2026-12-16

### Added

- E.ON electricity contract device: meter index, average daily consumption, cost and advance-payment balance, computed locally from the tariff and the meter readings (E.ON Deutschland has no public API).
- `record_reading` and `show_summary` actions in the Configuration screen.
- Scene triggers `meter_reading_recorded` and `balance_negative`, scene actions `record_meter_reading` and `get_contract_summary`, and the `contract_status` dashboard widget.
- English, French, German and Spanish texts and documentation; the integration is declared for Germany (`DE`), local transport.

### Changed

- The integration starts from the Gladys JavaScript template; the SDK is already at its latest version (`@gladysassistant/integration-sdk` 0.16.1).

### Removed

- The template's demo devices, Open-Meteo driver, scene trigger, action and widget.

[Unreleased]: https://github.com/gboulvin/gladys-e-on-deutschland/compare/v1.1.0...HEAD
[1.1.0]: https://github.com/gboulvin/gladys-e-on-deutschland/releases/tag/v1.1.0
