#!/bin/bash
# One-time server setup: a limited `oscar-deploy` user for GitHub Actions
# (and for manual deploys from your laptop).
#
# Run ON THE SERVER, as root, with a file holding one public key per line:
#   sudo bash setup-deploy-user.sh /tmp/oscar-deploy-keys
# (A file, not key strings: `ssh host cmd "key"` re-splits arguments on spaces.)
# The file REPLACES oscar-deploy's authorized_keys, so list every key you want.
#
# What it does:
#   - creates group `oscar-tracker` (members: www-data, ubuntu, oscar-deploy)
#   - creates user `oscar-deploy`: no password, SSH key only, keys marked `restrict`
#     (each line is validated with ssh-keygen; nothing is written if any is invalid)
#   - gives oscar-deploy ownership of /srv/oscar-tracker and /srv/oscar-tracker-beta,
#     except var/ (DB, logs, backups), which only switches group so www-data keeps writing
#   - installs Poetry for oscar-deploy
#   - sudoers: oscar-deploy may ONLY start/stop/restart the two oscar-tracker services
#   - restarts both services + reloads nginx so they pick up the new group
#
# Safe to re-run.
set -euo pipefail

DEPLOY_USER=oscar-deploy
APP_GROUP=oscar-tracker
SERVICE_USER=www-data
ADMIN_USER=ubuntu
ROOTS=(/srv/oscar-tracker /srv/oscar-tracker-beta)
SERVICES=(oscar-tracker oscar-tracker-beta)
POETRY_VERSION=2.2.1

if [[ $EUID -ne 0 ]]; then
    echo "Run with sudo." >&2
    exit 1
fi
if [[ $# -ne 1 || ! -f "$1" ]]; then
    echo "Usage: sudo bash $0 <file with one public key per line>" >&2
    exit 1
fi
KEYS_FILE=$1

echo "== Group $APP_GROUP"
getent group "$APP_GROUP" >/dev/null || groupadd "$APP_GROUP"
usermod -aG "$APP_GROUP" "$SERVICE_USER"
usermod -aG "$APP_GROUP" "$ADMIN_USER"

echo "== User $DEPLOY_USER"
if ! id "$DEPLOY_USER" &>/dev/null; then
    useradd --create-home --shell /bin/bash --gid "$APP_GROUP" "$DEPLOY_USER"
fi
passwd -l "$DEPLOY_USER" >/dev/null   # no password login, ever
home=$(getent passwd "$DEPLOY_USER" | cut -d: -f6)

echo "== SSH keys (replacing $DEPLOY_USER's authorized_keys with the contents of $KEYS_FILE)"
install -d -m 700 -o "$DEPLOY_USER" -g "$APP_GROUP" "$home/.ssh"
ak="$home/.ssh/authorized_keys"
new_ak=$(mktemp)
while IFS= read -r key || [[ -n "$key" ]]; do
    [[ -z "${key// }" || "$key" == \#* ]] && continue
    if ! printf '%s\n' "$key" | ssh-keygen -lf - >/dev/null 2>&1; then
        echo "ERROR: not a valid public key line: ${key:0:40}..." >&2
        rm -f "$new_ak"
        exit 1
    fi
    printf '%s\n' "$key" | ssh-keygen -lf -
    # `restrict` = no pty, no port/agent/X11 forwarding. Commands, scp and rsync still work.
    printf 'restrict %s\n' "$key" >> "$new_ak"
done < "$KEYS_FILE"
if [[ ! -s "$new_ak" ]]; then
    echo "ERROR: no keys found in $KEYS_FILE" >&2
    rm -f "$new_ak"
    exit 1
fi
install -m 600 -o "$DEPLOY_USER" -g "$APP_GROUP" "$new_ak" "$ak"
rm -f "$new_ak"

echo "== Poetry $POETRY_VERSION for $DEPLOY_USER"
sudo -u "$DEPLOY_USER" -H bash -c "
    set -e
    if [ ! -x ~/.local/bin/poetry ]; then
        python3.12 -m venv ~/.local/share/pypoetry/venv
        ~/.local/share/pypoetry/venv/bin/pip install -q poetry==$POETRY_VERSION
        mkdir -p ~/.local/bin
        ln -sfn ~/.local/share/pypoetry/venv/bin/poetry ~/.local/bin/poetry
    fi
    ~/.local/bin/poetry --version
"

echo "== Ownership"
for root in "${ROOTS[@]}"; do
    # Everything except var/ -> owned by the deploy user. -h: change symlinks themselves,
    # never their targets (release dirs contain var/.env symlinks).
    find "$root" -path "$root/var" -prune -o -exec chown -h "$DEPLOY_USER:$APP_GROUP" {} +
    # var/ keeps its file owners (www-data writes logs and the DB there); switch the
    # group, make it group-writable, and setgid dirs so new files inherit the group.
    if [[ -d "$root/var" ]]; then
        chgrp -hR "$APP_GROUP" "$root/var"
        chmod -R g+rwX "$root/var"
        find "$root/var" -type d -exec chmod g+s {} +
    fi
done

echo "== sudoers"
tmp=$(mktemp)
{
    printf '# Managed by oscar-tracker scripts/server/setup-deploy-user.sh\n'
    for svc in "${SERVICES[@]}"; do
        for verb in start stop restart; do
            printf '%s ALL=(root) NOPASSWD: /usr/bin/systemctl %s %s\n' "$DEPLOY_USER" "$verb" "$svc"
        done
    done
} > "$tmp"
visudo -cf "$tmp"
install -m 440 -o root -g root "$tmp" /etc/sudoers.d/oscar-deploy
rm -f "$tmp"

echo "== Restart services so www-data picks up the new group"
for svc in "${SERVICES[@]}"; do
    systemctl restart "$svc"
    systemctl is-active "$svc"
done
systemctl reload nginx

echo
echo "Done. Test from your laptop:"
echo "  ssh $DEPLOY_USER@<host> 'id; sudo -n -l'"
