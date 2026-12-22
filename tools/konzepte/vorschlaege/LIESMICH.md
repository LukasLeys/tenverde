# Vorschläge für die Konzeptbilder 2, 4 und 5

Je drei Entwürfe zur Auswahl: `ersatz-*` (Ersatzteil), `zug-*` (Nachtzug), `web-*` (Website, ersetzt den Sonnenstrom). Noch nicht in der Galerie.

- 3D-Bilder: Blender als Python-Paket (`pip install bpy==5.2.6`, Python 3.13). Aus einem Arbeitsordner mit Unterordner `out`: `python muehle.py a|b|c 100`, `python zug.py l 70` (Ausblick, zuerst), dann `python zug.py a|b|c 100`. Die letzte Zahl ist die Auflösung in Prozent.
- `bild/` enthält die Vorschau in kleinerer Auflösung. Für die Galerie die gewählten Bilder in 100 Prozent rechnen.
- Die HTML-Dateien legen die Oberfläche darüber und werden wie die anderen Konzepte mit `tools/konzept-bilder.mjs` aufgenommen.
