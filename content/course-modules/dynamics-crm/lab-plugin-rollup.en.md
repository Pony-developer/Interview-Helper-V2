Accounts have a new column **Pipeline** (`new_pipeline`): the total estimated value of their **open** opportunities. The plug-in **Pipeline**, which runs after an opportunity is created, has to keep it right.

Read the account's open opportunities, add them up and update the account. The new opportunity is already in the database, so the query finds it as well.

Mind the gaps: an opportunity may have no account, or no estimated value.
