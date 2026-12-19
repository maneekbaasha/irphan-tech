#!/usr/bin/env bash
# Sauvegarde hors GitHub : historique Git + sources exactes + site statique.
# À exécuter depuis un clone complet du dépôt (macOS/Linux, Node >=22.12).
set -euo pipefail

repo="$(git rev-parse --show-toplevel)"
revision="$(git -C "$repo" rev-parse HEAD)"
if [[ "$(git -C "$repo" rev-parse --is-shallow-repository)" == true ]]; then
  echo "Clone superficiel : récupérer l'historique complet avant la sauvegarde." >&2
  exit 1
fi
if [[ -n "$(git -C "$repo" status --porcelain)" ]]; then
  echo "Le dépôt contient des changements non enregistrés. Committer ou mettre de côté avant de sauvegarder." >&2
  exit 1
fi

destination="${1:-$(dirname "$repo")/irphan-backup-$(date +%Y%m%d-%H%M%S)}"
# Refuser d'écrire dans le dépôt et de remplacer une sauvegarde précédente.
parent="$(cd "$(dirname "$destination")" && pwd -P)"
out="$parent/$(basename "$destination")"
case "$out/" in "$repo/"*) echo "Choisir un dossier hors du dépôt." >&2; exit 1;; esac
if [[ -e "$out" ]]; then echo "Le dossier existe déjà : $out" >&2; exit 1; fi

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
git clone --quiet --no-hardlinks --no-checkout "$repo" "$tmp/source"
git -C "$tmp/source" checkout --quiet --detach "$revision"
(
  cd "$tmp/source"
  npm ci
  npm run check
)
# Vérifier le build avant de créer le dossier de destination.
mkdir "$tmp/backup"
git -C "$repo" bundle create "$tmp/backup/irphan-tech.bundle" --all
git -C "$repo" bundle verify "$tmp/backup/irphan-tech.bundle"
git -C "$repo" archive --format=tar.gz --prefix=irphan-tech/ -o "$tmp/backup/source.tar.gz" "$revision"
tar -czf "$tmp/backup/site-static.tar.gz" -C "$tmp/source/dist" .
printf 'commit=%s\nnode=%s\nnpm=%s\nutc=%s\n' "$revision" "$(node --version)" "$(npm --version)" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" > "$tmp/backup/manifest.txt"
(
  cd "$tmp/backup"
  if command -v shasum >/dev/null 2>&1; then
    shasum -a 256 irphan-tech.bundle source.tar.gz site-static.tar.gz manifest.txt > SHA256SUMS
  else
    sha256sum irphan-tech.bundle source.tar.gz site-static.tar.gz manifest.txt > SHA256SUMS
  fi
)
mkdir "$out"
cp "$tmp/backup/"* "$out/"
echo "Sauvegarde créée : $out"
echo "À conserver dans un emplacement privé, idéalement chiffré et indépendant de GitHub."
