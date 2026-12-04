The Contoso Dynamics 365 repository uses Git Flow with the version tag prefix `v` (already configured). `develop` contains the finished feature `Add credit limit plug-in`. The unpacked solution says `<Version>1.3.0.0</Version>` in `src/Solutions/Contoso/Other/Solution.xml`. There are also build leftovers in the folder (a DLL in `bin/` and an exported `.zip`); they are ignored and must stay out of Git.

Release version **1.4.0** with the git flow tool:

1. Run `git status`: the working tree should be clean despite the build output.
2. Start the release `1.4.0`.
3. Change the solution version to `1.4.0.0` and commit as `Bump solution version to 1.4.0.0`.
4. Finish the release with the tag message `Contoso solution 1.4.0.0`.

**Goal:** `main` ends with `Merge branch 'release/1.4.0'`, tagged `v1.4.0` (annotated, "Contoso solution 1.4.0.0"); `develop` ends with `Merge tag 'v1.4.0' into develop`; `Solution.xml` contains `<Version>1.4.0.0</Version>`; the `.zip` and the DLL are still not committed; HEAD is on `develop`; the working tree is clean.

Hint: `sed -i 's/1.3.0.0/1.4.0.0/' src/Solutions/Contoso/Other/Solution.xml`.
