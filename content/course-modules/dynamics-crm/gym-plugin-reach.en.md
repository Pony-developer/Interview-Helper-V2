A contact must always have an **email** (`emailaddress1`) **or** a **mobile phone** (`mobilephone`). **ReachMe** runs before Create and before Update, when either column is sent; on Update there's a pre-image with both.

Refuse a save after which **both** would be empty, with the message `A contact needs an email or a phone.`

The interesting cases: clearing the only one; swapping one for the other in a single update.
