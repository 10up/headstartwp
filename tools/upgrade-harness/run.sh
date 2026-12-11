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
# Usage: ./run.sh [baseline] [candidate]
#   baseline, candidate: an npm dist-tag or version, or a folder of `npm pack` tarballs
#   (to test packages before they are published).
# For a major release, set CANDIDATE_STARTER_REF (or the candidate-starters.ref file) to a
# commit whose starters were upgraded for the candidate. The candidate then runs those
# starters, installed fresh, instead of the baseline project with only HeadstartWP upgraded.
# Needs: Node >= 20, npm, git, curl. Results go to ./results/.
set -uo pipefail

BASELINE="${1:-latest}"
CANDIDATE="${2:-next}"
HERE="$(cd "$(dirname "$0")" && pwd)"
WORK="$HERE/work"
RESULTS="$HERE/results"
REPO_URL="${REPO_URL:-https://github.com/10up/headstartwp}"
# The starter projects as upgraded for HeadstartWP 2.0 (Next.js 16). They were removed from
# the repo afterwards, so pin the last commit that has them. The 1.x starters are at f67617f.
STARTER_REF="${STARTER_REF:-3865317f4f7a7484621fcb4c92451503e593c6e7}"
# Starters upgraded for a major release. Empty means the candidate reuses the baseline project.
if [ -z "${CANDIDATE_STARTER_REF+x}" ] && [ -f "$HERE/candidate-starters.ref" ]; then
	CANDIDATE_STARTER_REF="$(tr -d '[:space:]' <"$HERE/candidate-starters.ref")"
fi
CANDIDATE_STARTER_REF="${CANDIDATE_STARTER_REF:-}"
# Starters to compare. projects.txt narrows the list when a release drops one, as 2.0 drops the
# Pages Router (wp-nextjs). Set PROJECTS to override it for one run.
if [ -z "${PROJECTS:-}" ] && [ -f "$HERE/projects.txt" ]; then
	PROJECTS="$(grep -v '^#' "$HERE/projects.txt" | tr '\n' ' ')"
fi
PROJECTS="${PROJECTS:-wp-nextjs wp-nextjs-app}"
MOCK_PORT="${MOCK_PORT:-8899}"
MOCK="http://127.0.0.1:$MOCK_PORT"
HSWP_PACKAGES=(@headstartwp/core @headstartwp/next @10up/next-redis-cache-provider)

export NEXT_TELEMETRY_DISABLED=1
# Where Google Fonts is unreachable, set MOCK_GOOGLE_FONTS=1 to serve a fixed stylesheet to
# next/font/google. This works with webpack builds (Next.js 15) only: Turbopack (Next.js 16)
# still downloads the font file. GitHub-hosted runners reach Google, so CI leaves it off.
if [ "${MOCK_GOOGLE_FONTS:-0}" = 1 ]; then
	export NEXT_FONT_GOOGLE_MOCKED_RESPONSES="$HERE/lib/google-fonts-mock.js"
fi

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
fetch_starters() {
	local ref="$1" dest="$2"
	if [ "$(git -C "$dest" rev-parse HEAD 2>/dev/null)" != "$ref" ] || [ ! -d "$dest/projects" ]; then
		log "Fetching starter projects from $ref"
		rm -rf "$dest"
		git init -q "$dest"
		git -C "$dest" remote add origin "$REPO_URL"
		git -C "$dest" sparse-checkout set projects/wp-nextjs projects/wp-nextjs-app
		git -C "$dest" fetch -q --depth 1 --filter=blob:none origin "$ref"
		git -C "$dest" checkout -q FETCH_HEAD
	fi
}
fetch_starters "$STARTER_REF" "$WORK/src-repo"
echo "starter commit: $(git -C "$WORK/src-repo" rev-parse HEAD)" >"$RESULTS/meta.txt"
if [ -n "$CANDIDATE_STARTER_REF" ]; then
	fetch_starters "$CANDIDATE_STARTER_REF" "$WORK/src-repo-candidate"
	{
		echo
		echo "candidate starter commit: $(git -C "$WORK/src-repo-candidate" rev-parse HEAD)"
		echo
		echo "The candidate uses starters upgraded for this release, installed fresh. Differences can come"
		echo "from those upgrades (Next.js, React, project code), not only from HeadstartWP."
	} >>"$RESULTS/meta.txt"
fi

# The install arguments for one release: "pkg@tag" for each package, or the matching
# tarballs when the release is a folder of `npm pack` output.
pins_for() {
	local release="$1" p file
	for p in "${HSWP_PACKAGES[@]}"; do
		if [ -d "$release" ]; then
			file=$(ls "$release/$(echo "${p#@}" | tr / -)"-[0-9]*.tgz 2>/dev/null | head -1)
			[ -n "$file" ] || { echo "No tarball for $p in $release" >&2; return 1; }
			(cd "$(dirname "$file")" && printf '%s\n' "$PWD/$(basename "$file")")
		else
			printf '%s\n' "$p@$release"
		fi
	done
}

run_variant() {
	local project="$1" variant="$2" port="$3" dir="$WORK/$1-$2" out="$RESULTS/$1/$2"
	mkdir -p "$out"

	log "$project [$variant] install"
	if [ "$variant" = baseline ]; then
		rm -rf "$dir" && cp -R "$WORK/src-repo/projects/$project" "$dir"
		local pins=()
		mapfile -t pins < <(pins_for "$BASELINE")
		(cd "$dir" && npm install --no-audit --no-fund --loglevel=error "${pins[@]}") >"$out/install.log" 2>&1
	elif [ -n "$CANDIDATE_STARTER_REF" ]; then
		rm -rf "$dir" && cp -R "$WORK/src-repo-candidate/projects/$project" "$dir"
		local pins=()
		mapfile -t pins < <(pins_for "$CANDIDATE")
		(cd "$dir" && npm install --no-audit --no-fund --loglevel=error "${pins[@]}") >"$out/install.log" 2>&1
	else
		rm -rf "$dir" && cp -R "$WORK/$project-baseline" "$dir"
		rm -rf "$dir/.next" "$dir/node_modules"
		local pins=()
		mapfile -t pins < <(pins_for "$CANDIDATE")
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

echo "starters compared: $PROJECTS" >>"$RESULTS/meta.txt"

for project in $PROJECTS; do
	run_variant "$project" baseline 3101
	run_variant "$project" candidate 3102
done

log "Comparing"
node "$HERE/lib/compare.mjs" "$RESULTS" | tee "$RESULTS/report.md"
