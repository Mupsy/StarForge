Name:           starforge
Version:        1.0.0
Release:        1%{?dist}
Summary:        Application desktop pour astronomes amateurs

License:        MIT
URL:            https://github.com/starforge/starforge
Source0:        %{name}-%{version}.tar.gz

BuildRequires:  nodejs >= 18
BuildRequires:  npm
Requires:       electron

%description
StarForge est une application Electron pour les astronomes amateurs.
Elle offre une carte du ciel interactive, des conditions meteo en temps reel,
un calendrier d'evenements astronomiques et un assistant IA pour vous aider
dans vos observations.

Fonctionnalites:
- Carte du ciel interactive avec positions des etoiles
- Conditions meteo et visibilite astronomique
- Calendrier des evenements (eclipses, pluies de meteores, conjonctions)
- Assistant IA pour repondre a vos questions d'astronomie
- Notifications des evenements a venir

%prep
%setup -q

%build
npm install
npm run build

%install
mkdir -p %{buildroot}/opt/%{name}
mkdir -p %{buildroot}/usr/share/applications
mkdir -p %{buildroot}/usr/share/icons/hicolor/256x256/apps

cp -r dist/* %{buildroot}/opt/%{name}/
cp -r dist-electron/* %{buildroot}/opt/%{name}/

# Desktop file
cat > %{buildroot}/usr/share/applications/%{name}.desktop << EOF
[Desktop Entry]
Name=StarForge
Comment=Application pour astronomes amateurs
Exec=/opt/%{name}/starforge
Icon=starforge
Type=Application
Categories=Education;Science;Astronomy;
Keywords=astronomy;stars;telescope;weather;sky;map;
EOF

# Icon
cp public/icon.png %{buildroot}/usr/share/icons/hicolor/256x256/apps/%{name}.png

%files
/opt/%{name}
/usr/share/applications/%{name}.desktop
/usr/share/icons/hicolor/256x256/apps/%{name}.png

%changelog
* Tue Jun 03 2026 StarForge Team <contact@starforge.app> - 1.0.0-1
- Initial release
- Carte du ciel interactive avec Three.js
- Integration meteo Open-Meteo
- Calendrier d'evenements astronomiques NASA
- Assistant IA integre
- Support Sentry pour crash reporting
