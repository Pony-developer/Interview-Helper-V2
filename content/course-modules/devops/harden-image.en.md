A security review rejected this Dockerfile of a Python service. Fix every remark:

1. The base image isn't pinned. Use `python:3.13-slim`.
2. An API token is baked into the image. Remove it completely; it will come from the environment at run time.
3. `apt-get` leaves its cache and recommended packages in the layer. In **one** `RUN`: update, install `curl` with `--no-install-recommends`, and delete `/var/lib/apt/lists/*`.
4. `pip` keeps its download cache. Use `--no-cache-dir`.
5. `requirements.txt` should be copied and installed before the rest of the code.
6. The service runs as root. Create a user with `useradd` and switch to it with `USER` **after** the installation steps.
7. Nothing notices a hung service. Add a `HEALTHCHECK` calling `http://localhost:8000/health` with `curl -f`.
8. Signals are lost: use the exec form of `CMD`.
