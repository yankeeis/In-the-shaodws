set -e
cd "$(dirname "$0")/../.."
OUT=${1:-/tmp/shadows-page}
PORT=${2:-5300}
ART=$(mktemp -d)
rm -rf "$OUT"; mkdir -p "$OUT"
VITE_EMBED=1 npx vite build --base=./ --outDir "$ART" --emptyOutDir | grep built
python3 tools/embed/pack.py "$ART" "$OUT" > /dev/null
python3 tools/embed/serve.py "$OUT" "$PORT" & SERVER=$!
sleep 1
node tools/embed/smoke.mjs "$PORT" "$OUT.png" || true
kill $SERVER
sha256sum "$OUT"/*
