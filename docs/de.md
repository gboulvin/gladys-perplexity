# Perplexity

Antworten mit integrierter Websuche: Nachrichten, Öffnungszeiten und mehr.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und den Store für externe Integrationen.
2. Suchen Sie **Perplexity** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist.

## Konfiguration

1. Erstellen Sie in Ihrem [Perplexity-Konto](https://docs.perplexity.ai/) einen API-Schlüssel.
2. Öffnen Sie den Tab **Konfiguration** der Integration und fügen Sie den Schlüssel ein.
3. Wählen Sie optional die Modelle (standardmäßig `sonar`, `sonar-pro` für gründlichere Antworten), die Aktualität der Suche und die Temperatur.
4. Wählen Sie in den KI-Einstellungen von Gladys **Perplexity** als KI-Anbieter.

## Verwendung

Nach der Auswahl beantwortet Perplexity jede KI-Anfrage von Gladys (Chat, Intent-Router, Szenen, Wochenübersicht) mit aktuellen Informationen aus dem Web, etwa Nachrichten oder Öffnungszeiten. Die gefundenen Quellen stehen am Ende jeder Antwort.

Grenzen: Die Sonar-Modelle von Perplexity unterstützen keine Tool-Aufrufe. Sie beantworten Fragen, können aber nicht selbstständig Geräte steuern oder Szenen erstellen.

## Datenschutz

Perplexity ist ein Cloud-Dienst: Ihre Nachrichten und die von Gladys angehängten Daten werden an Perplexity gesendet, und die Nutzung Ihres API-Schlüssels wird von Perplexity abgerechnet. Ein KI-Anbieter hat keine Szenen-Auslöser, Szenen-Aktionen oder Widgets.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-perplexity/issues).
