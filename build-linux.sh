#!/bin/bash

# StarForge - Script de build pour Linux (Fedora/RPM + Copr)
# Usage: ./build-linux.sh [rpm|copr|all]

set -e

VERSION="1.0.0"
APP_NAME="starforge"

echo "=== StarForge Linux Build Script ==="
echo "Version: $VERSION"
echo ""

# Verifier les dependances
check_deps() {
    echo "Verification des dependances..."
    
    if ! command -v node &> /dev/null; then
        echo "ERREUR: Node.js n'est pas installe"
        exit 1
    fi
    
    if ! command -v npm &> /dev/null; then
        echo "ERREUR: npm n'est pas installe"
        exit 1
    fi
    
    echo "Dependances OK"
}

# Build de l'application
build_app() {
    echo ""
    echo "=== Build de l'application ==="
    npm install
    npm run build
    echo "Build termine"
}

# Build RPM pour Fedora
build_rpm() {
    echo ""
    echo "=== Build RPM pour Fedora ==="
    
    # Verifier libcrypt.so.1 (requis par fpm)
    if ! ldconfig -p | grep -q "libcrypt.so.1"; then
        echo "Installation de libxcrypt-compat (requis pour fpm)..."
        sudo dnf install -y libxcrypt-compat
    fi
    
    if ! command -v rpmbuild &> /dev/null; then
        echo "Installation des outils RPM..."
        sudo dnf install -y rpm-build rpmdevtools
    fi
    
    # Utiliser electron-builder pour generer le RPM
    npm run electron:build -- --linux rpm
    
    echo ""
    echo "RPM genere dans: release/"
    ls -la release/*.rpm 2>/dev/null || echo "Aucun fichier RPM trouve"
}

# Publication sur Copr
publish_copr() {
    echo ""
    echo "=== Publication sur Copr (Fedora Package Manager) ==="
    echo ""
    echo "ETAPE 1: Creer un compte Copr"
    echo "  - Aller sur https://copr.fedorainfracloud.org/"
    echo "  - Se connecter avec un compte Fedora (FAS)"
    echo ""
    echo "ETAPE 2: Installer copr-cli"
    echo "  sudo dnf install copr-cli"
    echo ""
    echo "ETAPE 3: Configurer l'API token"
    echo "  - Aller sur https://copr.fedorainfracloud.org/api/"
    echo "  - Copier le token dans ~/.config/copr"
    echo ""
    echo "ETAPE 4: Creer le projet"
    echo "  copr-cli create starforge --chroot fedora-39-x86_64 --chroot fedora-40-x86_64"
    echo ""
    echo "ETAPE 5: Soumettre le build"
    echo "  copr-cli build starforge starforge.spec"
    echo ""
    echo "ETAPE 6: Les utilisateurs peuvent installer avec:"
    echo "  sudo dnf copr enable <votre-username>/starforge"
    echo "  sudo dnf install starforge"
}

# Menu principal
case "$1" in
    rpm)
        check_deps
        build_app
        build_rpm
        ;;
    copr)
        publish_copr
        ;;
    all)
        check_deps
        build_app
        build_rpm
        publish_copr
        ;;
    *)
        echo "Usage: $0 [rpm|copr|all]"
        echo ""
        echo "Options:"
        echo "  rpm   - Build le package RPM pour Fedora"
        echo "  copr  - Instructions pour publier sur Copr"
        echo "  all   - Build RPM + instructions Copr"
        exit 1
        ;;
esac

echo ""
echo "=== Termine ==="
