# Agentic Systems Ninja

A 48-hour field guide to **agent harnesses, agent architecture, RAG, the agentic ecosystem, system-design recipes, and industrial-grade evals**, current as of 7 December 2026 and built from primary sources (Anthropic engineering posts, vendor release notes, conference announcements, standards bodies).

**What's inside**

- 23 chapters in six parts: Foundations, Harness & Agent Core, RAG, Ecosystem, System Design, Evals, Industry Pulse
- 10 copy-and-adapt recipes for agentic system design (coding agent, support agent, research agent, text-to-SQL, document pipeline, computer use, long-running builder, knowledge assistant, workflow automation, eval harness)
- A hour-by-hour 48-hour plan with six hands-on labs using free tools
- A 2026 timeline of launches and conferences (re:Invent, DevDay, I/O, Build, Ignite, Data+AI Summit, AI Engineer World's Fair, Interrupt, NeurIPS)
- Free course list, primary-source reading list, glossary, cheat sheets, and a 40-question final exam
- Checkpoint checkboxes on every chapter, saved in your browser

## Run locally

```bash
pip install -r requirements.txt
mkdocs serve          # http://127.0.0.1:8000
```

## Publish on GitHub Pages

1. Create a GitHub repository and push this folder to its `main` branch.
2. In the repository: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. The included workflow `.github/workflows/deploy-pages.yml` builds and deploys on every push to `main`.
4. Update `site_url` and `repo_url` in `mkdocs.yml` to your repository.

### If the site shows the README, a 404, or old content

Pages is probably set to **Deploy from a branch: main**. GitHub then runs its own Jekyll build of the raw repository (the "pages build and deployment" job) and it can replace the MkDocs site. Fix it with either option:

- **Recommended:** Settings → Pages → Source: **GitHub Actions**.
- **Alternative:** Settings → Pages → Source: **Deploy from a branch**, branch **gh-pages**, folder **/ (root)**. The workflow pushes the built site there on every run.

The workflow also tries to switch the source to GitHub Actions automatically, but GitHub may not allow the workflow token to change that setting.

## Contribute

Content is Markdown under `docs/`. Fix a fact, add a recipe, or update a date; note the change in `docs/appendix/sources.md`. Content is CC BY 4.0; code is MIT.
