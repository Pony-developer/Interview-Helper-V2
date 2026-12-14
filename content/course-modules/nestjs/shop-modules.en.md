A small shop is split into three modules, but it doesn't start: `OrdersService` can't find its dependencies. Fix the module boundaries without moving any class:

- `UsersModule` must let other modules inject `UsersService`;
- `OrdersModule` needs `UsersService`;
- `NotificationsModule.forRoot(options)` must return a **global dynamic module** that provides the options under the `NOTIFICATIONS_OPTIONS` token and `NotificationsService`, and exports the service.

Don't add `UsersService` to the providers of `OrdersModule`: that would create a second instance with its own data.

`AppModule` only imports `NotificationsModule.forRoot(...)` and `OrdersModule`, yet `GET /users/:id` must work too: controllers of every module in the tree are mounted.

## Expected output

```text
GET /users/2 -> 200 { id: 2, name: 'Linus', phone: '+380671234567' }
POST /orders -> 201 {
  order: { id: 100, item: 'Desk lamp', customer: 'Ada' },
  sent: '[sms from Lamp Shop to +380501112233] Order 100 is confirmed'
}
POST /orders -> 404 { message: 'User 9 not found', error: 'Not Found', statusCode: 404 }
```
