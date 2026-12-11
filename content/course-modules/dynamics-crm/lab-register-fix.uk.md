Від учора ніхто не може створити акаунт, а кожне збереження повільне. Колега похапцем зареєстрував два кроки:

```
step add FollowUpTask Create of account preoperation
step add CreditLimit Update of account postoperation
```

З'ясуйте, що не так із кожним, видаліть їх (`step remove <плагін>`) і зареєструйте як слід:

- **FollowUpTask** потребує, щоб акаунт уже існував;
- **CreditLimit** має виконуватися, лише коли надіслано `creditlimit`, і відмовляти до запису в базу.
