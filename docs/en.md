# E.ON Deutschland

Track your E.ON Deutschland electricity contract in Gladys: meter readings, consumption, cost and advance-payment balance.

## Important: no public E.ON API

E.ON Deutschland offers no public API for customers. The integration therefore makes **no cloud call**: you enter your tariff and your meter readings, and everything else is computed locally in Gladys. Nothing leaves your home network.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **E.ON Deutschland** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

Open the **Configuration** tab and fill in your tariff, as printed on your contract: price per kWh, base price per month and monthly advance payment (Abschlag), all taxes included. The contract number is optional. Then use the **Record a meter reading** button each time you read your meter, and **Show the contract summary** to see the figures.

## Usage

The **E.ON electricity contract** device carries four sensors: meter index (kWh), average daily consumption (kWh), cost since the first reading (EUR) and advance-payment balance (EUR, negative when a top-up is likely). Add it to your dashboards. At least two readings are needed for consumption, cost and balance.

## Scenes and dashboards

**Triggers**: _Meter reading recorded_ (filter by trend: higher or lower than your average) and _Advance payments no longer cover the cost_ (fires once, when the balance goes below zero). **Actions**: _Record a meter reading_ and _Get the contract summary_, with the figures as outputs. A scene action never fires the triggers, to avoid loops. **Widget**: _E.ON contract_ shows the index, the balance, the last reading, daily use and cost, with a refresh button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-e-on-deutschland/issues).
