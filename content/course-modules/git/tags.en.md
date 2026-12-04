A **tag** is a name for a commit that, unlike a branch, never moves. Tags mark releases: "this exact commit is version 1.4.0".

## Lightweight and annotated

```bash
git tag v1.1.0-beta                              # lightweight: just a name → commit
git tag -a v1.0.0 -m "First stable release"      # annotated: a tag object with tagger, date, message
git tag -a v0.9.0 -m "Beta" 3f2a9c1              # tag an older commit
git tag -s v1.0.0 -m "Signed release"            # annotated and GPG/SSH-signed
```

Use **annotated** tags for releases: they record who tagged, when and why, `git describe` uses them by default, and they can be signed. Lightweight tags are fine for private bookmarks.

## Working with tags

```bash
git tag                       # list
git tag -l "v1.*"             # filter
git tag -n                    # with the first line of their message
git show v1.0.0               # tag info and the commit
git switch --detach v1.0.0    # look at / build that release
git tag -d v1.1.0-beta        # delete locally
git describe --tags           # "v1.0.0-3-g9d8e7f6": 3 commits after v1.0.0
```

## Tags are not pushed by default

```bash
git push origin v1.0.0         # one tag
git push origin --tags         # all tags
git push --follow-tags         # commits plus the annotated tags pointing at them
git push origin --delete v1.1.0-beta   # delete on the server
```

Set `git config --global push.followTags true` to never forget release tags.

Moving a published tag (`git tag -f`) is bad practice: everyone who fetched it keeps the old commit and Git won't update existing tags on fetch. If a release was tagged wrong, tag a new version.

## Semantic versioning

Most teams name release tags with **SemVer**, `MAJOR.MINOR.PATCH`:

- **PATCH** (1.4.0 → 1.4.1): bug fixes only;
- **MINOR** (1.4.1 → 1.5.0): new, backward-compatible features;
- **MAJOR** (1.5.0 → 2.0.0): breaking changes.

Pre-releases add a suffix: `2.0.0-beta.1`, `2.0.0-rc.1`. A `v` prefix (`v1.4.0`) is common but optional; pick one convention.

Dynamics 365 solutions use four parts (`1.4.0.0`, major.minor.build.revision); teams usually tag the first three or the full version.

## Tags in pipelines

CI/CD systems trigger on tags: pushing `v1.4.0` builds and publishes release artifacts, creates a GitHub/Azure DevOps release with notes, or deploys a managed solution to production. Git Flow creates the release tag for you when a release or hotfix is finished.
