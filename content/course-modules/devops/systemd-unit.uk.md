API магазину працює на звичайному сервері Linux. Його запускають руками в терміналі, тож він гине з кожним перезавантаженням. Напишіть юніт **systemd** `/etc/systemd/system/shop-api.service`:

1. `[Unit]`: будь-який опис; стартує **після** мережі: `After=network-online.target` (і такий самий `Wants=`).
2. `[Service]`: працює від користувача **`shop`**, а не root, у теці `/srv/shop/current`.
3. Запускає `/usr/bin/node src/server.js`.
4. Налаштування читаються з файлу `/etc/shop/api.env` (`EnvironmentFile`).
5. Після падіння перезапускається (`Restart=on-failure`) з паузою **5 секунд** (`RestartSec`).
6. Може використати щонайбільше **512 МБ** пам'яті (`MemoryMax=512M`).
7. Захист: `NoNewPrivileges=true`, `ProtectSystem=strict`, `PrivateTmp=true`.
8. `[Install]`: стартує разом із системою: `WantedBy=multi-user.target`.
