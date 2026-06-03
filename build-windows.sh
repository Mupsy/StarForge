#!/bin/bash
# ===========================================
# StarForge - Build Windows depuis Linux
# ===========================================

set -e

APP_NAME="StarForge"
APP_VERSION="1.0.0"

# Couleurs
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${GREEN}"
echo "========================================"
echo "  $APP_NAME - Build Windows"
echo "========================================"
echo -e "${NC}"

# Verifier Wine pour cross-compilation
check_wine() {
    if ! command -v wine &> /dev/null; then
        echo -e "${YELLOW}ATTENTION: Wine n'est pas installe.${NC}"
        echo "Pour builder Windows depuis Linux, installez Wine:"
        echo ""
        echo "  Fedora: sudo dnf install wine"
        echo "  Ubuntu: sudo apt install wine"
        echo ""
        echo "Tentative de build sans Wine (peut echouer)..."
    fi
}

# Build de l'application
build_app() {
    echo ""
    echo "=== Build de l'application ==="
    npm install
    npm run build
    echo -e "${GREEN}Build termine${NC}"
}

# Build Windows (NSIS installer)
build_windows() {
    echo ""
    echo "=== Build Windows (NSIS) ==="
    
    check_wine
    
    # electron-builder peut cross-compiler vers Windows depuis Linux
    npm run electron:build -- --win nsis
    
    echo ""
    echo -e "${GREEN}Installeur Windows genere dans: release/${NC}"
    ls -la release/*.exe 2>/dev/null || echo "Aucun fichier .exe trouve"
}

# Build Windows portable
build_windows_portable() {
    echo ""
    echo "=== Build Windows Portable ==="
    
    check_wine
    
    npm run electron:build -- --win portable
    
    echo ""
    echo -e "${GREEN}Portable Windows genere dans: release/${NC}"
    ls -la release/*.exe 2>/dev/null || echo "Aucun fichier .exe trouve"
}

# Instructions Chocolatey
show_choco_instructions() {
    echo ""
    echo -e "${GREEN}=== Publication sur Chocolatey ===${NC}"
    echo ""
    echo "1. Creez un compte sur https://community.chocolatey.org/"
    echo ""
    echo "2. Obtenez votre API key depuis votre profil"
    echo ""
    echo "3. Sur une machine Windows, installez Chocolatey:"
    echo "   Set-ExecutionPolicy Bypass -Scope Process -Force"
    echo '   [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072'
    echo "   iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))"
    echo ""
    echo "4. Copiez le dossier chocolatey/ sur Windows"
    echo ""
    echo "5. Mettez a jour le checksum dans chocolatey/tools/chocolateyinstall.ps1:"
    echo "   checksum = (Get-FileHash release/StarForge-Setup-${APP_VERSION}.exe).Hash"
    echo ""
    echo "6. Packagez et publiez:"
    echo "   cd chocolatey"
    echo "   choco pack"
    echo "   choco apikey --key <votre-api-key> --source https://push.chocolatey.org/"
    echo "   choco push starforge.${APP_VERSION}.nupkg --source https://push.chocolatey.org/"
    echo ""
    echo -e "${YELLOW}Note: La moderation Chocolatey peut prendre quelques jours.${NC}"
}

# Menu principal
case "${1:-help}" in
    build)
        build_app
        build_windows
        ;;
    portable)
        build_app
        build_windows_portable
        ;;
    choco)
        show_choco_instructions
        ;;
    all)
        build_app
        build_windows
        build_windows_portable
        show_choco_instructions
        ;;
    *)
        echo "Usage: $0 {build|portable|choco|all}"
        echo ""
        echo "  build     - Build l'installeur Windows NSIS"
        echo "  portable  - Build la version portable Windows"
        echo "  choco     - Affiche les instructions Chocolatey"
        echo "  all       - Tout builder + instructions"
        ;;
esac

echo ""
echo -e "${GREEN}Termine!${NC}"
