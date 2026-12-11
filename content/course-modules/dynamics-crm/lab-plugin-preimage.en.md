A salesperson may lower the estimated value of a deal, but **not below half** of what it was: that needs approval. **GuardDeal** runs before an opportunity is updated, with a pre-image of `estimatedvalue`.

Throw an exception that mentions `approval` when the new value is less than half of the old one. Exactly half is allowed. Don't query: the old value is in the image.
