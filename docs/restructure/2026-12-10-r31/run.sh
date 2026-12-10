#!/bin/bash
# run.sh <out-name> <flags...> -- <pages...>: the kit's proof over the scratch build, a theme set with transitions held
S=/private/tmp/claude-501/s/110716833094/scratchpad; cd $S/proofrepo
V="document.documentElement.classList.toggle('light', document.documentElement.dataset.theme === 'light')"
out=$1; shift; flags=(); while [ "$1" != "--" ]; do flags+=("$1"); shift; done; shift
args=(); for p in "$@"; do args+=(--view "$p" "$V"); done
node ~/Projects/claude-kit/tooling/proof.mjs $S/work-$out "${flags[@]}" "${args[@]}" "$@" > $S/$out.txt 2>&1; echo "exit $?" >> $S/$out.txt
