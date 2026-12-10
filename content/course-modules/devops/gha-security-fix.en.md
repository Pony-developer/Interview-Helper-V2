This workflow was found by a security audit. Fix every problem:

1. `pull_request_target` runs strangers' code with your secrets. Use the ordinary `pull_request`.
2. The token may do anything (`write-all`). Leave only `contents: read`.
3. The title of the pull request is pasted straight into the shell. Pass it through an environment variable named `TITLE` and print `"$TITLE"`.
4. A cloud key is written right in the file. Read it from the secret `AWS_KEY`.
5. A third-party action is pinned to a movable branch. Pin `acme/notify` to the commit `8f4b7f84864484a7bf31766abe9204da3cbe65b3`.
