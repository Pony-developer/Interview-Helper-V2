Невеликий магазин розбито на три модулі, але він не запускається: `OrdersService` не може знайти свої залежності. Виправте межі модулів, не переносячи жодного класу:

- `UsersModule` має дозволити іншим модулям впроваджувати `UsersService`;
- `OrdersModule` потрібен `UsersService`;
- `NotificationsModule.forRoot(options)` має повертати **глобальний динамічний модуль**, який надає параметри під токеном `NOTIFICATIONS_OPTIONS` і `NotificationsService`, а також експортує сервіс.

Не додавайте `UsersService` до providers модуля `OrdersModule`: це створило б другий екземпляр із власними даними.

`AppModule` імпортує лише `NotificationsModule.forRoot(...)` і `OrdersModule`, проте `GET /users/:id` теж має працювати: контролери кожного модуля дерева монтуються.

## Очікуваний результат

```text
GET /users/2 -> 200 { id: 2, name: 'Linus', phone: '+380671234567' }
POST /orders -> 201 {
  order: { id: 100, item: 'Desk lamp', customer: 'Ada' },
  sent: '[sms from Lamp Shop to +380501112233] Order 100 is confirmed'
}
POST /orders -> 404 { message: 'User 9 not found', error: 'Not Found', statusCode: 404 }
```
