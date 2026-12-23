# Memory - Web Engineering 1

Eine browserbasierte Umsetzung des Klassikers **Memory** mit reinem HTML, CSS und JavaScript. Das Projekt entstand als Fallstudie im Modul Web Engineering 1 (MA-TINF26IKI1) an der DHBW Mannheim und läuft komplett ohne externe Frameworks oder Build-Tools.

**Live-Demo:** `https://mikagueven.github.io/memory-game/`

## Features

- **Drei Themenwelten mit steigender Schwierigkeit:**
  - **Tiere** (12 Karten, leicht)
  - **Städte & Wahrzeichen** (16 Karten, mittel)
  - **Weltall & Planeten** (20 Karten, schwer)
- **Eigenes Design pro Thema:** Farbschema und Hintergrundmusik wechseln automatisch je nach gewählter Themenwelt.
- **Audio & Feedback:** Zuschaltbare Hintergrundmusik (startet bewusst auf *Aus*) sowie kurze Soundeffekte bei Treffern und Fehlversuchen.
- **Lokale Bestenliste:** Speichert die Top 5 (sortiert nach Rundenzahl) getrennt pro Schwierigkeitsgrad über `localStorage`.
- **Responsive Layout:** CSS Grid skaliert sauber zwischen Desktop und Smartphone (4x3, 4x4, 5x4 bzw. mobil 4x5).
- **Zentrale Datenbasis:** Sämtliche Kartenmotive, Audiopfade, Urheber und Lizenzen liegen in `data/cards.json`. Die Quellenliste im aufklappbaren Footer wird automatisch daraus erzeugt.
- **Kleines Extra:** Im Spiel steckt ein verstecktes Easter Egg, das beim Suchen der Paare kurz weiterhelfen kann. Wer es finden will, wirft am besten einen Blick in den Quellcode.

## Technologien

- HTML5 (semantisches Markup, Single-Page-Aufbau mit genau einer `index.html`)
- CSS3 (Custom Properties für die Themen, CSS Grid, Flexbox, Media Queries, websichere Systemschriften)
- Vanilla JavaScript (ES6, `fetch()`, Fisher-Yates-Shuffle, `localStorage`, Audio API, sichere DOM-Ausgabe über `textContent`)

## Projektstruktur

```text
memory-game/
├── index.html          # Einzige HTML-Datei (Start, Spielfeld, Spielende, Footer)
├── css/
│   └── style.css       # Farbthemen, Kartenlayout, Grid und Responsive Design
├── js/
│   └── app.js          # Spiellogik, Audio-Steuerung, Bestenliste
├── data/
│   └── cards.json      # Karten, Musik, Soundeffekte sowie Urheber und Lizenzen
├── images/
│   ├── tiere/          # 6 Tiermotive (400x400 px)
│   ├── staedte/        # 8 Städte- und Wahrzeichenmotive (400x400 px)
│   └── weltall/        # 10 Planeten- und Weltallmotive (400x400 px)
├── audio/              # Hintergrundmusik und Soundeffekte
├── LICENSE             # Lizenz für den eigenen Quellcode
└── README.md           # Projektbeschreibung
```

## Lokal starten

Da `js/app.js` die Datei `data/cards.json` per `fetch()` nachlädt, funktioniert die Anwendung nicht per Doppelklick auf `index.html` (`file://`), weil Browser diesen Abruf blockieren.

Zum lokalen Testen einfach einen beliebigen lokalen Webserver starten, zum Beispiel:
- **VS Code:** Erweiterung *Live Server* installieren, Rechtsklick auf `index.html` -> *Open with Live Server*.
- **Python (Terminal im Projektordner):** `python -m http.server 8000` und im Browser `http://localhost:8000` öffnen.

## Lizenz & Quellen

- **Quellcode (`index.html`, `css/`, `js/`):** Veröffentlicht unter der [MIT-Lizenz](LICENSE).
- **Bilder & Audiodateien (`images/`, `audio/`):** Die MIT-Lizenz gilt **nicht** für die eingebundenen Mediendateien Dritter. Die verwendeten Bilder (auf 400x400 px zugeschnitten) und Audiodateien stammen von Wikimedia Commons und Flickr und stehen überwiegend unter Public Domain. Zwei Dateien stehen unter Creative Commons:
  - *Eiffelturm* (NonOmnisMoriar): CC BY-SA 3.0 Unported
  - *Inception* (Terminus Void): CC BY 3.0 Unported

Alle vollständigen Urheber-, Lizenz- und Quellenlinks stehen in `data/cards.json` sowie in der Anwendung selbst unten im aufklappbaren Bereich **Quellen & Lizenzen**.

## Autor

Mika Güven (DHBW Mannheim, MA-TINF26IKI1, Web Engineering 1)
