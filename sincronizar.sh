#!/bin/bash
# Sincroniza las dos ramas sin perder nada por el camino.
#
#   main      = el sitio publicado
#   PruebaUI  = lo mismo, MÁS admin/ y traspaso.html
#
# Esa asimetría es la trampa: al traer main a PruebaUI, el merge arrastra las
# eliminaciones de esos dos y la rama de trabajo se queda sin ellos. Ha pasado
# dos veces. Este script lo hace en el orden correcto y lo comprueba.
set -e
cd "$(dirname "$0")"

SOLO_EN_PRUEBAUI="admin traspaso.html"

echo "→ Trayendo lo que haya en GitHub…"
git fetch -q origin

echo "→ PruebaUI: incorporando lo publicado en main"
git checkout -q PruebaUI
if ! git merge -q origin/main -m "Sincronizar con main" 2>/dev/null; then
  # El choque esperable: main borró a propósito lo que solo vive aquí, y aquí
  # se ha modificado. Siempre gana esta rama. Cualquier otro conflicto se para.
  OTROS=$(git diff --name-only --diff-filter=U | grep -v -E "^($(echo $SOLO_EN_PRUEBAUI | tr ' ' '|'))" || true)
  if [ -n "$OTROS" ]; then
    echo "✗ Conflicto en: $OTROS"; echo "  Resuélvelo a mano y vuelve a ejecutar."; exit 1
  fi
  echo "  · el merge quería borrar lo que solo vive aquí; se conserva"
  git checkout HEAD -- $SOLO_EN_PRUEBAUI 2>/dev/null || true
  git add -A
  git commit -q -m "Sincronizar con main"
fi

# El merge puede haberse llevado lo que solo vive aquí.
RESCATE=$(git rev-parse HEAD~1 2>/dev/null || echo HEAD)
for x in $SOLO_EN_PRUEBAUI; do
  if [ ! -e "$x" ]; then
    echo "  · recuperando $x, que el merge se llevó"
    # Ojo: el último commit que tocó el archivo es justamente el que lo borró,
    # así que hay que ir al anterior.
    BORRO=$(git log --format=%H -1 --all -- "$x")
    git checkout "$BORRO^" -- "$x" 2>/dev/null || {
      echo "    ✗ no pude recuperar $x de $BORRO^"; exit 1; }
    git add "$x"
  fi
done
git diff --cached --quiet || git commit -q -m "Devolver a PruebaUI lo que solo vive aquí"

for x in $SOLO_EN_PRUEBAUI; do
  [ -e "$x" ] || { echo "✗ Falta $x en PruebaUI"; exit 1; }
done
echo "  ✓ PruebaUI conserva: $SOLO_EN_PRUEBAUI"

echo "→ main: incorporando el trabajo de PruebaUI"
git checkout -q main
git merge -q PruebaUI -m "Merge PruebaUI" || { echo "✗ Conflicto: resuélvelo a mano"; exit 1; }

for x in $SOLO_EN_PRUEBAUI; do
  if [ -e "$x" ]; then
    echo "  · quitando $x del sitio publicado"
    git rm -r -q --cached "$x" >/dev/null
    rm -rf "$x"
  fi
done
git diff --cached --quiet || git commit -q -m "El sitio publicado no incluye la maqueta ni el traspaso"
echo "  ✓ main sin: $SOLO_EN_PRUEBAUI"

echo "→ Publicando las dos ramas"
git push -q origin main
git checkout -q PruebaUI
git push -q origin PruebaUI

echo
echo "Listo.  main=$(git rev-parse --short main)  PruebaUI=$(git rev-parse --short PruebaUI)"
