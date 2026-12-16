# E.ON Deutschland

Verfolgen Sie Ihren E.ON-Stromvertrag in Gladys: Zählerstände, Verbrauch, Kosten und Abschlagssaldo.

## Wichtig: keine öffentliche E.ON-API

E.ON Deutschland bietet Kunden keine öffentliche API an. Die Integration führt daher **keinen Cloud-Aufruf** aus: Sie tragen Tarif und Zählerstände ein, alles Weitere wird lokal in Gladys berechnet. Nichts verlässt Ihr Heimnetz.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **E.ON Deutschland** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist: Die Integration erscheint in der Liste.

## Konfiguration

Öffnen Sie den Tab **Konfiguration** und tragen Sie Ihren Tarif laut Vertrag ein: Arbeitspreis pro kWh, Grundpreis pro Monat und monatlicher Abschlag, jeweils inklusive Steuern. Die Vertragsnummer ist optional. Nutzen Sie bei jeder Ablesung die Schaltfläche **Zählerstand erfassen** und **Vertragsübersicht anzeigen** für die Zahlen.

## Nutzung

Das Gerät **E.ON electricity contract** hat vier Sensoren: Zählerstand (kWh), durchschnittlicher Tagesverbrauch (kWh), Kosten seit dem ersten Stand (EUR) und Abschlagssaldo (EUR, negativ bei wahrscheinlicher Nachzahlung). Fügen Sie es Ihren Dashboards hinzu. Für Verbrauch, Kosten und Saldo sind mindestens zwei Zählerstände nötig.

## Szenen und Dashboards

**Auslöser**: _Zählerstand erfasst_ (Filter nach Tendenz: über oder unter Ihrem Durchschnitt) und _Abschläge decken die Kosten nicht mehr_ (einmalig, wenn der Saldo unter null fällt). **Aktionen**: _Zählerstand erfassen_ und _Vertragsübersicht abrufen_, mit den Zahlen als Ausgaben. Eine Szenenaktion löst nie die Auslöser aus, um Schleifen zu vermeiden. **Widget**: _E.ON-Vertrag_ zeigt Zählerstand, Saldo, letzten Stand, Tagesverbrauch und Kosten, mit Aktualisieren-Schaltfläche.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-e-on-deutschland/issues).
