The shop's API runs on an ordinary Linux server. Somebody starts it by hand in a terminal, so it dies with every reboot. Write a **systemd** unit `/etc/systemd/system/shop-api.service`:

1. `[Unit]`: any description; it starts **after** the network: `After=network-online.target` (and `Wants=` the same).
2. `[Service]`: works as the user **`shop`**, not root, in the folder `/srv/shop/current`.
3. It starts `/usr/bin/node src/server.js`.
4. Settings are read from the file `/etc/shop/api.env` (`EnvironmentFile`).
5. After a crash it restarts (`Restart=on-failure`) with a pause of **5 seconds** (`RestartSec`).
6. It may use at most **512 MB** of memory (`MemoryMax=512M`).
7. Hardening: `NoNewPrivileges=true`, `ProtectSystem=strict`, `PrivateTmp=true`.
8. `[Install]`: starts at boot: `WantedBy=multi-user.target`.
