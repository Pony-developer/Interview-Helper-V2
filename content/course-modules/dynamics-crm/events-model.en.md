Build the data model from the lecture:

1. A table `new_event` (*Event*, *Events*) with `new_date` (date), `new_city` (text) and `new_capacity` (whole number).
2. A table `new_registration` (*Registration*, *Registrations*) with the lookups `new_eventid` to `new_event` and `new_contactid` to `contact`, and a choice `new_status`: Registered, Attended, Cancelled.
