The marketing team runs events: conferences, meetups, training days. Nothing in the standard tables fits, so you'll build the app yourself on **custom tables**, and then give it the same care as the standard ones: plug-ins, a form script, a report, security and a day-of-event routine.

## The data model

```
new_event 1 ──── N new_registration N ──── 1 contact
  new_name             new_name
  new_date             new_eventid    → new_event
  new_city             new_contactid  → contact
  new_capacity         new_status     (Registered, Attended, Cancelled)
```

Why a table for registrations, and not simply a lookup from contact to event? Because one person goes to many events, and the link has **data of its own**: whether they came. A table between two others is a *manual many-to-many*. The platform also has native N:N relationships, but those can't carry columns; choose them only when the link is nothing but a link.

## Custom tables in the emulator

Practice 1 builds the model. In the others it's ready, with two events:

| Event | Date | City | Capacity |
| --- | --- | --- | --- |
| CRM Summit | 2026-04-10 | Kyiv | 3 |
| Lviv Meetup | 2026-03-20 | Lviv | 50 |

Maksym Kravets and Sofia Tkachenko are registered for the CRM Summit. Records of custom tables get ids such as `cc000000-0000-4000-8000-000000000001`; every custom table counts from 1. In the Web API the tables are `new_events` and `new_registrations`, and the lookups bind as `new_eventid@odata.bind`.

## The parts

| # | Practice | Tool |
| --- | --- | --- |
| 1 | the data model | tables and columns |
| 2 | registering guests | Web API |
| 3 | an event can be sold out | plug-in |
| 4 | registrations name themselves | plug-in |
| 5 | the form says where the event is | form script |
| 6 | who is coming | FetchXML |
| 7 | who may do what | roles |
| 8 | the day of the event | Web API |

## Remember about new tables

No role grants anything on a new table: until you add privileges, only administrators see it. And linking a registration to an event needs **Append** on the registration and **Append To** on the event, which is easy to forget in practice 7.
