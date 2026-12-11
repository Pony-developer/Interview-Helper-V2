Доки акаунт на credit hold, редагувати його не можна. `Contoso.Account.freeze` виконується при відкритті та при зміні `creditonhold`: заблокуйте **всі** поля, крім самого **Credit Hold**, і розблокуйте, коли утримання знято.

`formContext.ui.controls.forEach(…)` обходить усі контроли; `control.getName()` каже, який це.
