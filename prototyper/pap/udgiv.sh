#!/bin/bash
# lægger udgivelsen (app/) på main i roden, hvor GitHub Pages viser den; lydene kopieres med. Kræver at bygspil.py er kørt.
set -e
P=/tmp/claude-0/-home-claude/7e6e1ec2-3e3e-53cb-a86a-d449a4e04a32/scratchpad/pap; M=/home/claude/gs-main; R=/home/claude/glimmerstudio
cd $R; git fetch -q origin main; [ -d $M ] || git worktree add -q $M origin/main --detach
cd $M; git checkout -q --detach origin/main
cp $P/app/* $M/; cp $P/README-main.md $M/README.md; cp -n $R/lyd/* $M/lyd/ 2>/dev/null || true; for f in $R/lyd/*; do cmp -s $f $M/lyd/$(basename $f) || cp $f $M/lyd/; done
git add -A .; git commit -qm "$1

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_015VbpWRNocQ4KaFkp31j5kf"; git push -q origin HEAD:main 2>&1 | tail -1; git log --oneline -1
