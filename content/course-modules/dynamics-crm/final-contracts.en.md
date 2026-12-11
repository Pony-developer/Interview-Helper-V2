Build a small contracts module **without code**.

1. **Table** `new_contract` (*Contract*, *Contracts*) with the columns:
   - `new_accountid`: a lookup to account,
   - `new_amount`: money,
   - `new_stage`: a choice of Draft, Signed, Cancelled, in this order,
   - `new_reason`: text.
2. **On the form**, a Cancelled contract requires `new_reason`.
3. **Everywhere**, an amount above 1 000 000 is refused.
4. **Security**: a salesperson may create, read and change **their own** contracts and link them to accounts (`append`), and doesn't see the contracts of others.
5. **Data**: a contract `Contoso 2026` with the account Contoso, the amount 120 000 and the stage Signed. Create it as Nina.
