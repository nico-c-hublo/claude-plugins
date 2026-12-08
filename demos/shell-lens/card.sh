#!/usr/bin/env bash
# Prints a title card in the middle of the terminal: card.sh TITLE SUBTITLE [FOOTER]
clear; tput civis
rows=$(tput lines); cols=$(tput cols)
center() { local s="$1" plain; plain=$(printf '%s' "$s" | sed $'s/\e\\[[0-9;]*m//g'); printf '%*s%s\n' $(( (cols - ${#plain}) / 2 )) '' "$s"; }
for ((i=0; i<rows/2-3; i++)); do echo; done
center $'\e[1;38;5;209m'"$1"$'\e[0m'; echo
center $'\e[38;5;252m'"$2"$'\e[0m'
[ -n "${3:-}" ] && { echo; echo; center $'\e[38;5;244m'"$3"$'\e[0m'; }
sleep 30
