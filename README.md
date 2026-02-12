# 🔐 Générateur de Mots de Passe Sécurisé

![Build Status](https://img.shields.io/badge/build-passing-brightgreen)
![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20Linux%20%7C%20Web-lightgrey)

Une application multiplateforme pour générer des mots de passe forts et sécurisés.

## ✨ Fonctionnalités

- ✅ **Génération sécurisée** : Algorithme cryptographique robuste
- ✅ **Personnalisation complète** : Longueur, types de caractères, etc.
- ✅ **Analyse de force** : Visualisation en temps réel de la solidité
- ✅ **Multiplateforme** : Windows, Linux, macOS et Web
- ✅ **PWA** : Installation comme application native sur mobile/desktop
- ✅ **Hors ligne** : Fonctionne sans connexion internet
- ✅ **Open Source** : Code source disponible et modifiable

## 🚀 Déploiement Rapide

### Version Web (Instant)
1. Ouvrez `index.html` dans votre navigateur
2. L'application est prête à utiliser !

### Version Desktop (via GitHub Actions)
1. Créez un tag : `git tag v1.0.0`
2. Poussez le tag : `git push origin v1.0.0`
3. Attendez 5-10 minutes
4. Téléchargez les exécutables depuis [Releases](https://github.com/votre-username/generateur-mdp/releases)

## 🛠️ Développement

### Prérequis
- Node.js 18+
- Python 3.8+ (pour générer les icônes)
- Git

### Installation
```bash
# 1. Cloner le projet
git clone https://github.com/votre-username/generateur-mdp.git
cd generateur-mdp

# 2. Installer les dépendances
npm install

# 3. Générer les icônes
python generate_icons.py

# 4. Lancer en mode développement
npm start
