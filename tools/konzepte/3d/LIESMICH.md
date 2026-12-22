# 3D-Bilder der Konzepte

Blender als Python-Paket: `pip install bpy==5.2.6` (Python 3.13). Aus einem Arbeitsordner mit Unterordner `out` aufrufen, die letzte Zahl ist die Auflösung in Prozent:

- Kaffeemühle: `python muehle.py a|b|c 100`
- Nachtzug: `python zug.py b|c 100`. Für das Abteil zuerst den Ausblick rechnen: `python zug.py l 70`, dann `python zug.py a 100`

Danach als JPG nach `tools/konzepte/bild/` legen. In der Galerie sind `muehle-a` und `zug-c`.
