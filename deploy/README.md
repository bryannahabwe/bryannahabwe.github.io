# Deploying bryan.umbatech.com

The portfolio is live in two places, built from the same `main` branch:

| Address | Host | How it deploys |
|---|---|---|
| https://bryan.umbatech.com (canonical) | cognix server, Docker Swarm stack `bryan-portfolio` | Push `main` to GitLab `cognix2/myportfolio` → `.gitlab-ci.yml` triggers `cognix2/infra`, which runs the Ansible ship |
| https://bryannahabwe.github.io | GitHub Pages, `gh-pages` branch | Push `main` to GitHub → `.github/workflows/deploy.yml` |

Both builds put `https://bryan.umbatech.com` in canonical tags, the sitemap and structured
data, so search engines treat the github.io copy as a duplicate. Push `main` to both remotes.

The server side (stack, nginx site, certificate, health check) is defined in the infra repo:
`systems/bryan-portfolio.yml` in `cognix2/infra`. This repo only provides the `Dockerfile` and
`container-nginx.conf` (nginx inside the image, with caching rules).

## Deploy by hand

When CI is unavailable (for example, the group is out of CI minutes), from a clone of the infra
repo with the vault password at `~/.config/cognix-infra/vault-pass`:

```bash
ansible-playbook playbooks/ship.yml -e system=bryan-portfolio
```

It builds `main` from GitLab, so push first. Then commit the updated `releases/bryan-portfolio.yml`
in the infra repo.

## One-time CI setup

1. **cognix2/infra → Settings → CI/CD → Variables:** `VAULT_PASS` (protected, masked) and
   `INFRA_PUSH_TOKEN` (a project access token with `write_repository`). `SERVER_IP` and
   `SERVER_SSH_KEY` are group-level variables already.
2. **cognix2/myportfolio → Settings → CI/CD → Job token permissions:** add `cognix2/infra`, so
   the infra pipeline can fetch this repo.
3. Whoever pushes to `main` here needs at least Developer access to `cognix2/infra` to trigger
   its pipeline.
