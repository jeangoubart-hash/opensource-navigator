# OpenSource Navigator

**Find your place in open source.** OpenSource Navigator is a lightweight, browser-based tool that helps people explore public GitHub repositories and discover beginner-friendly contribution opportunities.

## Why this project?

Open-source projects can be difficult to approach when you are unfamiliar with their code, conventions, or community. New contributors often do not know where to begin. OpenSource Navigator aims to make the first exploration step clearer by bringing repository context, project activity signals, documentation, and newcomer-labelled issues into one simple view.

## Current features

- Look up a public repository using `owner/repository` or a GitHub URL.
- View repository description, stars, forks, open issues, and primary language.
- Find open issues labelled `good first issue`, `beginner`, `help wanted`, or `first timers`.
- Preview the repository README and open the original documentation.
- Use the tool without signing in or creating an account.
- Responsive interface with accessible labels and status messages.

## Run locally

No build step or dependencies are required.

1. Clone this repository.
2. Open `index.html` in a browser, or run a local static server from this folder:

   ```bash
   python3 -m http.server 8000
   ```

3. Visit `http://localhost:8000`.

The app calls the public GitHub REST API directly from the browser. GitHub may apply unauthenticated API rate limits. The application does not request or store GitHub credentials.

## How issue discovery works

The first version checks open issues returned by GitHub and looks for common newcomer labels: `good first issue`, `beginner`, `help wanted`, and `first timers`. Labels are chosen by repository maintainers and are not a guarantee that an issue is easy or still available. Always read the issue discussion and the repository's contribution guide before starting work.

## Roadmap

- [ ] Add language and topic filters for issue discovery.
- [ ] Add repository health signals with clear explanations.
- [ ] Add maintainer-configurable newcomer guidance.
- [ ] Improve documentation previews and accessibility testing.
- [ ] Explore optional AI-assisted explanations, with user consent and transparent limits.
- [ ] Add automated browser tests and community feedback workflows.

## Privacy

OpenSource Navigator does not ask users to sign in, does not collect personal information, and does not store repository searches. Repository data is requested from the GitHub public API in the user's browser. See [PRIVACY.md](PRIVACY.md).

## Contributing

Contributions, bug reports, and suggestions are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md) before participating.

## Project status

This project is an early-stage MVP. It currently has no claimed user, download, or adoption metrics. The roadmap is aspirational and will be updated as features are implemented and tested.

## License

MIT. See [LICENSE](LICENSE).
