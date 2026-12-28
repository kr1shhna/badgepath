# Badgepath

See how many merged PRs, accepted answers and stars you need for your next GitHub achievement tier. Host your own progress card with GitHub Pages and an hourly Actions workflow.

[**Try the dashboard**](https://kr1shhna.github.io/badgepath/) · [Download the example SVG](https://kr1shhna.github.io/badgepath/card.svg) · [Report a problem](https://github.com/kr1shhna/badgepath/issues)

[![Badgepath hourly progress for kr1shhna](https://kr1shhna.github.io/badgepath/card.svg)](https://kr1shhna.github.io/badgepath/)

## Share a dashboard

Look up a username and choose **Share** to copy a [personalized link](https://kr1shhna.github.io/badgepath/?user=kr1shhna) or open a draft on X or LinkedIn. Shared URLs include the username. Anyone with the link can see the public estimates. Ordinary searches stay out of the URL.

## Watch the 18-second demo

[![Enter a username, expand Pull Shark tiers, preview the card and copy the Markdown](docs/demo.gif)](https://kr1shhna.github.io/badgepath/)

[Download the MP4](https://github.com/kr1shhna/badgepath/releases/download/v1.0.0/badgepath.mp4)

## Publish your own card

### Hosted card without a fork

1. Add 👍 to the [signup post](https://github.com/kr1shhna/badgepath/issues/1) from your own GitHub account.
2. After the next successful hourly refresh, reload the [dashboard](https://kr1shhna.github.io/badgepath/) and search for your username.
3. Choose **Copy Markdown** and paste into your profile README. The card links to your dashboard. If you see **Copy local Markdown**, the hosted version isn't ready yet.

The first 25 active personal accounts get a public SVG and JSON snapshot. Remove your 👍 to opt out on the next successful refresh. GitHub may cache older images. A failed profile lookup or more than 500 answers can leave a card unavailable for that run.

### Self-host with GitHub Pages

1. [Fork Badgepath](https://github.com/kr1shhna/badgepath/fork) to your personal account. Keep the fork public.
2. Under **Settings → Pages**, choose **GitHub Actions** as the source.
3. Open **Actions**, enable workflows on the fork, then run **Refresh dashboard** on the default branch. Enable the scheduled workflow if prompted.
4. Open the deployment URL in the completed run. Select **Copy Markdown** and paste it into your profile README.

The job uses the built-in GitHub token and runs at 23 minutes past each hour (UTC). GitHub may cache the card or pause scheduled workflows on inactive forks. Run the workflow manually to refresh it.

For a one-time card, search for a username in the demo and download the SVG. Save it beside your README as `badgepath.svg` and use **Copy local Markdown**. This version omits accepted answers.

## What counts?

| Track | Public activity | Tier thresholds |
| --- | --- | --- |
| Pull Shark | Merged PRs you authored | 2 / 16 / 128 / 1,024 |
| Galaxy Brain | Your GitHub Discussions comments marked as answers | 2 / 8 / 16 / 32 |
| Starstruck | Current stars on your most-starred public non-fork repository | 16 / 128 / 512 / 4,096 |

These are [community estimates](https://github.com/Schweinepriester/github-profile-achievements). GitHub awards the actual badges. Private work, search indexing, repository transfers and changing star counts can make your profile differ.

The scheduled build counts merged PRs through public GitHub REST search and uses GraphQL for accepted answers and stars. It publishes a username, timestamp, three counts and the rendered card. Browser searches send usernames directly to GitHub's public REST API and can hit unauthenticated rate limits. There is no analytics service or token field.

## Run locally

Use Node.js 22 or newer, the authenticated GitHub CLI and Python 3 for the preview server. No npm install is needed.

```sh
node --test
node build.mjs YOUR_GITHUB_LOGIN
python3 -m http.server 8000 --bind 127.0.0.1 --directory site
```

Open http://127.0.0.1:8000/. Generated files stay out of git. To suggest a change, include a small test or a reproducible example.
