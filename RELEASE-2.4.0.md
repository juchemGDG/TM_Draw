# TM-Draw 2.4.0

Übernimmt die Neuerungen aus TM-Draw 2.1.7–2.1.18 von KN-RBG (https://kn-rbg.github.io/Programm_technische_Mechanik/) in die Oberfläche im PAP-Stil. Gespeicherte Projekte lassen sich weiter öffnen.

Online: https://juchemgdg.github.io/TM_Draw/

## Neu
- Flächenlasten haben Fangpunkte an Ecken, Kantenmitten und Mittelpunkt; Bemaßungen zwischen ihnen zeigen die tatsächlichen Maße statt der verkürzten Schrägprojektion
- Linienlasten haben Fangpunkte an ihren Enden; die Länge gebundener Linienlasten lässt sich im Eigenschaftenfeld ändern
- Freischnitt von Flächenlasten auch ohne Lager
- Formelzeichen und Indizes kursiv, Zahlen in Beschriftungen mit Dezimalkomma
- Maßstabsgetreuer Export für SVG, PNG, PDF und PSTricks: Rasterkästchen in mm auf dem Papier (Standard 5 mm)
- Objektfarbe für alle Zeichnungselemente, zusätzliche Flächenfüllung für Balken, Flächenlasten und Umlenkrollen
- Frei gezeichnete Fachwerkstäbe lassen sich nachträglich drehen, verschieben und in der Länge ändern
- Bezeichnung „Linienlast“ statt „Streckenlast“

## Korrigiert
- Kraftpfeile genau so lang, wie der Kraftmaßstab vorgibt, ohne Überstand über den Angriffspunkt
- SVG- und PNG-Export übernehmen die Textpositionen aus dem Editor
- Flächenlast als Konstruktionshilfe im Freischnitt nur noch als gestrichelter Umriss

## Geprüft
24 automatische Browsertests (Desktop und iPad-Maße mit Touch-Ereignissen), alle grün. Von Hand prüfen: Speichern über den Dateidialog, echtes iPad mit Safari.

## Dateien für den Server
index.html, css/style.css, js/editor.js, js/symbols.js, js/interface.js, js/dialogs.js, TM-Draw_Kurzanleitung.pdf
