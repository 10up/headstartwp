#!/usr/bin/env bash
# HeadstartWP upgrade harness.
#
# Simulates an existing project upgrading from the current stable release to a
# candidate release, and compares the two:
#   1. Exports a starter project as it shipped with the stable release (from trunk).
#   2. Installs it with the "baseline" dist-tag (default: latest).
#   3. Type-checks, builds, starts the site against a mock WordPress backend and
#      captures key pages.
#   4. Upgrades only the HeadstartWP packages to the "candidate" dist-tag
#      (default: next), keeping every other dependency at the same version.
#   5. Repeats step 3 and compares the results.
#
# Usage: ./run.sh [baseline-tag] [candidate-tag]
# Needs: Node >= 20, npm, git, curl. Results go to ./results/.
set -uo pipefail

BASELINE="${1:-latest}"
CANDIDATE="${2:-next}"
HERE="$(cd "$(dirname "$0")" && pwd)"
WORK="$HERE/work"
RESULTS="$HERE/results"
REPO_URL="${REPO_URL:-https://github.com/10up/headstartwp}"
# The starter projects as they shipped with HeadstartWP 1.6.1 / 1.5.2. They were removed
# from the repo afterwards, so pin the last commit that has them.
STARTER_REF="${STARTER_REF:-f67617fd7868a5e6134c1c8f281427ce33de0bd2}"
MOCK_PORT="${MOCK_PORT:-8899}"
MOCK="http://127.0.0.1:$MOCK_PORT"
HSWP_PACKAGES=(@headstartwp/core @headstartwp/next @10up/next-redis-cache-provider)

export NEXT_TELEMETRY_DISABLED=1
# next/font/google cannot reach Google in some CI sandboxes. Serve a fixed stylesheet instead.
export NEXT_FONT_GOOGLE_MOCKED_RESPONSES="$HERE/lib/google-fonts-mock.js"

mkdir -p "$WORK" "$RESULTS"
rm -rf "$RESULTS"/*

log() { printf '\n\033[1m== %s\033[0m\n' "$*"; }

# ---- mock WordPress -------------------------------------------------------
log "Starting mock WordPress on $MOCK"
node "$HERE/mock-wp/server.mjs" "$MOCK_PORT" >"$RESULTS/mock-wp.log" 2>&1 &
MOCK_PID=$!
stop_site() {
	# The site runs in its own process group; stop the whole group (npx, next and its workers).
	if [ -n "${SITE_PID:-}" ]; then
		kill -TERM -- "-$SITE_PID" 2>/dev/null
		for _ in $(seq 1 50); do kill -0 "$SITE_PID" 2>/dev/null || break; sleep 0.1; done
		kill -KILL -- "-$SITE_PID" 2>/dev/null
		SITE_PID=
	fi
}
trap 'kill $MOCK_PID 2>/dev/null; stop_site' EXIT
for _ in $(seq 1 50); do curl -sf "$MOCK/wp-json/" >/dev/null && break; sleep 0.2; done

# ---- starters ---------------------------------------------------------------
if [ "$(git -C "$WORK/src-repo" rev-parse HEAD 2>/dev/null)" != "$STARTER_REF" ] || [ ! -d "$WORK/src-repo/projects" ]; then
	log "Fetching starter projects from $STARTER_REF"
	rm -rf "$WORK/src-repo"
	git init -q "$WORK/src-repo"
	git -C "$WORK/src-repo" remote add origin "$REPO_URL"
	git -C "$WORK/src-repo" sparse-checkout set projects/wp-nextjs projects/wp-nextjs-app
	git -C "$WORK/src-repo" fetch -q --depth 1 --filter=blob:none origin "$STARTER_REF"
	git -C "$WORK/src-repo" checkout -q FETCH_HEAD
fi
echo "starter commit: $(git -C "$WORK/src-repo" rev-parse HEAD)" >"$RESULTS/meta.txt"

run_variant() {
	local project="$1" variant="$2" port="$3" dir="$WORK/$1-$2" out="$RESULTS/$1/$2"
	mkdir -p "$out"

	log "$project [$variant] install"
	if [ "$variant" = baseline ]; then
		rm -rf "$dir" && cp -R "$WORK/src-repo/projects/$project" "$dir"
		local pins=()
		for p in "${HSWP_PACKAGES[@]}"; do pins+=("$p@$BASELINE"); done
		(cd "$dir" && npm install --no-audit --no-fund --loglevel=error "${pins[@]}") >"$out/install.log" 2>&1
	else
		rm -rf "$dir" && cp -R "$WORK/$project-baseline" "$dir"
		rm -rf "$dir/.next" "$dir/node_modules"
		local pins=()
		for p in "${HSWP_PACKAGES[@]}"; do pins+=("$p@$CANDIDATE"); done
		(cd "$dir" && npm ci --no-audit --no-fund --loglevel=error &&
			npm install --no-audit --no-fund --loglevel=error "${pins[@]}") >"$out/install.log" 2>&1
	fi
	echo "install=$?" >"$out/steps.txt"
	(cd "$dir" && npm ls "${HSWP_PACKAGES[@]}" next react --depth=0 2>/dev/null) >"$out/versions.txt"

	cat >"$dir/.env.local" <<EOF
NEXT_PUBLIC_HEADLESS_WP_URL=$MOCK
NEXT_PUBLIC_HOST_URL=http://localhost:$port
EOF

	log "$project [$variant] type-check"
	(cd "$dir" && npx tsc --noEmit) >"$out/tsc.log" 2>&1
	echo "tsc=$?" >>"$out/steps.txt"

	log "$project [$variant] build"
	(cd "$dir" && npx next build) >"$out/build.log" 2>&1
	local build=$?
	echo "build=$build" >>"$out/steps.txt"
	[ $build -ne 0 ] && return

	log "$project [$variant] redis cache provider loads"
	(cd "$dir" && node -e "const m=require('@10up/next-redis-cache-provider');if(typeof m.default!=='function'||typeof m.initRedisClient!=='function')process.exit(1)") >"$out/redis.log" 2>&1
	echo "redis_require=$?" >>"$out/steps.txt"

	log "$project [$variant] serve and capture pages"
	if curl -s -o /dev/null "http://localhost:$port/"; then
		echo "Port $port is already in use. Stop that process and run again." | tee "$out/server.log"
		echo "capture=1" >>"$out/steps.txt"
		return
	fi
	# Job control gives the background server its own process group (Linux and macOS).
	set -m
	(cd "$dir" && exec npx next start -p "$port") >"$out/server.log" 2>&1 &
	SITE_PID=$!
	set +m
	local ready=0
	for _ in $(seq 1 100); do
		grep -q "Ready in" "$out/server.log" 2>/dev/null && curl -s -o /dev/null "http://localhost:$port/" && { ready=1; break; }
		kill -0 "$SITE_PID" 2>/dev/null || break
		sleep 0.3
	done
	if [ $ready -ne 1 ]; then
		echo "capture=1" >>"$out/steps.txt"
		stop_site
		return
	fi
	node "$HERE/lib/capture.mjs" "http://localhost:$port" "$out" "$HERE/lib/urls.txt"
	echo "capture=$?" >>"$out/steps.txt"
	stop_site
}

for project in wp-nextjs wp-nextjs-app; do
	run_variant "$project" baseline 3101
	run_variant "$project" candidate 3102
done

log "Comparing"
node "$HERE/lib/compare.mjs" "$RESULTS" | tee "$RESULTS/report.md"
