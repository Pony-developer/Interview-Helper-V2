On an opportunity, the **Contact** lookup (`parentcontactid`) offers every contact in the system. Let it offer only the contacts **of the chosen account** (`parentaccountid`); when there is no account, all of them.

Add a pre-search handler in `Contoso.Opportunity.onLoad`. Read the account *inside* the handler: the user may have changed it since the form was opened.
