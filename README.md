<p align="center">
  <a href="https://github.com/Codealuxz/raycast-windows/releases"><img src="docs/readme/hero.svg" alt="RayCast : tout lancer depuis une seule barre. Applications, recherche web et IA, au bout du raccourci Ctrl + Espace." width="100%"></a>
</p>

<p align="center">
  <b>Un lanceur façon Spotlight et Raycast pour Windows : un raccourci, une barre, et l'on ouvre une application, une recherche web ou une question à l'IA.</b><br>
  Tout se fait au clavier. La barre s'affiche au-dessus de tout, puis disparaît dès qu'elle perd le focus.
</p>

<p align="center">
  <code>C#</code>&nbsp;&nbsp;<code>.NET 7</code>&nbsp;&nbsp;<code>WPF</code>&nbsp;&nbsp;<code>Windows Forms</code>&nbsp;&nbsp;<code>Win32</code>&nbsp;&nbsp;<code>API Gemini</code>&nbsp;&nbsp;<code>Inno Setup</code>
</p>

<p align="center">
  Télécharger <a href="https://github.com/Codealuxz/raycast-windows/releases/download/1.1.0/RayCast-Setup.1.1.0.exe"><b>RayCast-Setup 1.1.0</b></a> pour Windows 10 (1809) et plus, ou voir <a href="https://github.com/Codealuxz/raycast-windows/releases">toutes les versions</a>
</p>

<p align="center">
  <img src="docs/readme/mockup.svg" alt="Illustration de la barre de RayCast : la saisie « bloc » propose [IA] bloc, [Application] Bloc-notes et [Web] bloc, avec les raccourcis clavier à côté" width="100%"><br>
  <sub>Illustration de la barre, redessinée d'après <code>MainWindow.xaml</code> (ce n'est pas une capture d'écran)</sub>
</p>

---

## Ce que ça fait

<p align="center">
  <img src="docs/readme/feature-hotkey.svg" alt="Un raccourci, partout : Ctrl + Espace ouvre et ferme la barre" width="32%">&nbsp;<img src="docs/readme/feature-apps.svg" alt="Vos applications : registre, Program Files, menu Démarrer" width="32%">&nbsp;<img src="docs/readme/feature-web.svg" alt="Recherche web : cinq moteurs, celui de votre choix" width="32%">
  <img src="docs/readme/feature-ai.svg" alt="Mode IA : réponse de Gemini, rendue en Markdown" width="32%">&nbsp;<img src="docs/readme/feature-order.svg" alt="Ordre au choix : IA, applications et web, à votre goût" width="32%">&nbsp;<img src="docs/readme/feature-tray.svg" alt="En arrière-plan : zone de notification, thème clair ou sombre" width="32%">
</p>

| | |
|---|---|
| **Raccourci global** | `Ctrl Espace` affiche ou masque la barre depuis n'importe quelle application, grâce à un hook clavier bas niveau. Un second raccourci peut être défini dans les paramètres, en appuyant simplement sur la combinaison voulue |
| **Lancer une application** | Les applications sont indexées au démarrage : clés `Uninstall` du registre, exécutables de `Program Files`, raccourcis du menu Démarrer, et une douzaine d'outils Windows (Bloc-notes, Paint, PowerShell, Gestionnaire des tâches, Éditeur du Registre…). Chaque résultat affiche l'icône du programme |
| **Index en arrière-plan** | Un second passage interroge l'index Windows Search et les raccourcis du Bureau, des Documents et des Téléchargements, puis enregistre la liste dans `exe_cache.json` |
| **Recherche web** | Chaque saisie propose aussi une recherche sur le web avec le moteur choisi : Google, Bing, DuckDuckGo, Ecosia ou Qwant. Le lien s'ouvre dans le navigateur par défaut |
| **Mode IA** | Choisir l'entrée « [IA] … » puis `Entrée` fait passer la barre en mode IA : le texte est envoyé à l'API Gemini et la réponse s'affiche dans un panneau, avec titres, listes, gras et italique rendus depuis le Markdown. Si l'on modifie la question, elle repart après 2 secondes sans frappe. Voir [Limites connues](#limites-connues) |
| **Ordre des résultats** | Les entrées IA, Application et Web s'affichent dans l'ordre choisi, parmi les six combinaisons possibles |
| **Thème** | Clair ou sombre, appliqué à la barre et à la liste des résultats |
| **Discret** | Une seule instance à la fois, une icône dans la zone de notification (Ouvrir, Paramètres, Quitter) et une barre qui se vide et se cache après chaque action |

## Comment ça marche

<p align="center">
  <img src="docs/readme/flow.svg" alt="Ctrl + Espace ouvre la barre, qui filtre à chaque frappe, puis lance une application, ouvre une recherche web ou interroge l'API Gemini" width="100%">
</p>

1. **Au lancement**, RayCast reste caché : il pose son icône dans la zone de notification, charge `config.json` et indexe les applications installées.
2. **`Ctrl Espace`** affiche la barre au centre de l'écran, toujours au premier plan, le curseur dans le champ de recherche.
3. **Chaque frappe** filtre les applications par nom et ajoute deux entrées : rechercher sur le web, ou générer avec l'IA.
4. **`Entrée`** exécute l'élément sélectionné (ou le premier) : l'application est lancée par Windows, la recherche s'ouvre dans le navigateur, la question part à Gemini.
5. **La barre se vide et se cache** aussitôt, ou dès qu'un clic a lieu ailleurs.

### Raccourcis clavier

| Touches | Action |
|---|---|
| `Ctrl` `Espace` | Afficher ou masquer la barre, depuis n'importe où dans Windows |
| Raccourci personnalisé | Afficher la barre (désactivé par défaut, à définir dans les paramètres) |
| `↓` `↑` | Parcourir les résultats (`↑` sur le premier revient au dernier) |
| `Entrée` | Lancer l'élément sélectionné, ou le premier s'il n'y a pas de sélection. Sur « [IA] … », ouvre le mode IA |
| Double-clic | Lancer l'élément cliqué |
| `Échap` | Masquer la barre et vider la recherche |
| `Ctrl` `V` | Coller le texte du presse-papiers dans la barre |

## Installation

### Avec l'installeur

1. Télécharger `RayCast-Setup.1.1.0.exe` depuis la [page des versions](https://github.com/Codealuxz/raycast-windows/releases).
2. Le lancer : l'installeur est en français, ne demande pas de droits administrateur, propose une icône sur le Bureau et démarre RayCast à la fin.
3. Appuyer sur `Ctrl Espace`.

Il faut Windows 10 version 1809 ou plus récent. L'installeur embarque le runtime .NET, rien d'autre à installer.

### Depuis les sources

Il faut Windows 10 ou plus et le **SDK .NET 7** (cible `net7.0-windows10.0.19041.0`). Visual Studio 2022 est facultatif.

```bat
git clone https://github.com/Codealuxz/raycast-windows.git
cd raycast-windows
dotnet build
dotnet run
```

Ou bien `run.bat`, qui ferme l'instance de RayCast déjà ouverte, recompile et relance. Pour travailler dans Visual Studio, ouvrir `RayCast.sln`.

> .NET 7 n'est plus maintenu par Microsoft depuis mai 2024. Le SDK reste téléchargeable dans les archives de .NET, mais passer le projet en .NET 8 serait plus sûr.

### Construire l'installeur

```bat
dotnet publish -c Release -r win-x64 --self-contained true
```

La publication arrive dans `bin\Release\net7.0-windows10.0.19041.0\win-x64\publish\`, le dossier que lit `installer.iss`. Compiler ensuite ce script avec [Inno Setup](https://jrsoftware.org/isinfo.php) (`ISCC installer.iss`) : l'installeur est écrit dans `installer\`.

## Configuration

Les paramètres se règlent depuis la roue dentée de la barre ou depuis l'icône de la zone de notification (clic droit, Paramètres). Ils sont enregistrés dans `config.json`, lu dans le **dossier courant** de l'application.

| Clé | Valeurs | Par défaut |
|---|---|---|
| `SearchEngine` | `Google`, `Bing`, `DuckDuckGo`, `Ecosia`, `Qwant` | `Google` |
| `Theme` | `Light`, `Dark` | `Light` |
| `ResultsOrder` | Les trois types séparés par des virgules, par exemple `Web,IA,Application` | `IA,Application,Web` |
| `IsHotkeyEnabled` | Active le raccourci personnalisé | `false` |
| `Hotkey` | Combinaison du raccourci personnalisé, par exemple `Ctrl+Alt+Space` ou `Shift+A` | vide |
| `AIEngine` | `Gemini` | `Gemini` |
| `GeminiApiKey` | Clé d'API Gemini, à créer sur [Google AI Studio](https://aistudio.google.com/app/apikey) | vide |
| `AITheme`, `StartupEnabled` | Enregistrées, mais pas encore utilisées par l'application | |

```json
{
  "SearchEngine": "Qwant",
  "Theme": "Dark",
  "ResultsOrder": "Web,IA,Application",
  "IsHotkeyEnabled": true,
  "Hotkey": "Ctrl+Alt+Space",
  "GeminiApiKey": "VOTRE_CLE_ICI"
}
```

Une clé d'API ne doit jamais être commitée ni partagée : garder `config.json` hors du dépôt dès qu'il en contient une.

Pour le débogage, RayCast écrit un journal `raycast.log` dans son dossier courant, et un journal de démarrage `raycast_startup.log` dans le dossier temporaire de Windows.

## Limites connues

- **Le mode IA n'aboutit pas en l'état.** La clé `GeminiApiKey` est bien enregistrée dans `config.json`, mais elle n'est jamais transmise à la requête (le champ `geminiApiKey` de `MainWindow` reste vide). En plus, la lecture de la réponse attend un flux d'événements (`data: …`) alors que l'appel vise `generateContent`, qui renvoie un seul objet JSON, et le modèle demandé, `gemini-pro`, est à mettre à jour.
- **`Ctrl I`**, prévu pour basculer en mode IA, est écrit dans `MainWindow.xaml.cs` mais le gestionnaire n'est relié à aucun événement : le raccourci ne fait rien.
- **« Lancer au démarrage de Windows »** et le thème **« System »** apparaissent dans les paramètres sans être branchés : la case n'est ni lue ni enregistrée, et « System » retombe sur le thème clair.
- **`config.json` et `raycast.log`** sont lus et écrits dans le dossier courant, pas à côté de l'exécutable : selon la façon dont RayCast est lancé, les paramètres peuvent ne pas être retrouvés.
- Le code contient un début de calculatrice et d'exécution de commandes, qui n'est pas relié à la recherche.

## Structure du projet

<p align="center">
  <img src="docs/readme/stack.svg" alt="Stack : C#, .NET 7, WPF, Windows Forms, RegisterHotKey, hook clavier, registre, Windows Search, config.json, exe_cache.json, Newtonsoft.Json, HttpClient, API Gemini, Inno Setup, Visual Studio, dotnet CLI" width="100%">
</p>

| Fichier | Rôle |
|---|---|
| `App.xaml.cs` | Démarrage : instance unique (mutex), arrêt des anciennes instances, journal de démarrage |
| `MainWindow.xaml` | La barre de recherche, la liste des résultats et le panneau de réponse de l'IA |
| `MainWindow.xaml.cs` | Indexation des applications, recherche, lancement, appel à Gemini, icône de notification, raccourcis, thèmes |
| `SettingsWindow.xaml` / `.cs` | Fenêtre des paramètres, capture du raccourci, écriture de `config.json` |
| `Settings.cs` | Modèle des paramètres enregistrés dans `config.json` |
| `Scanner.cs` | Scan des exécutables en arrière-plan (Windows Search, raccourcis) et cache `exe_cache.json` |
| `HotKey.cs` | Raccourci global déclaré auprès de Windows (`RegisterHotKey`) |
| `KeyboardHook.cs` | Hook clavier bas niveau (`WH_KEYBOARD_LL`) qui intercepte `Ctrl Espace` |
| `MarkdownConverter.cs` | Rendu Markdown simplifié (titres, listes, gras, italique) de la réponse de l'IA |
| `Converters.cs`, `Base64ToImageSourceConverter.cs` | Convertisseurs WPF (visibilité, icônes) |
| `Config.cs` | Types de la réponse Gemini et un ancien modèle de configuration |
| `installer.iss` | Script Inno Setup de l'installeur |
| `run.bat` | Ferme RayCast, recompile et relance |
| `Assets/`, `logo.ico` | Icône de l'application |

## Licence

MIT. Détails dans [`LICENSE`](LICENSE).

---

<p align="center">
  <sub>Conçu et développé par <a href="https://codealuxz.fr">Codealuxz</a>. Les visuels de ce README sont générés par <code>node docs/readme/build.mjs</code> ; la barre y est illustrée, pas capturée.</sub>
</p>
