An ASP.NET Core API ships as a 900 MB image because it contains the whole SDK and the source code. Turn the Dockerfile into a **multi-stage** build.

**Stage 1, named `build`:**

1. Base `mcr.microsoft.com/dotnet/sdk:8.0`, working folder `/src`.
2. Copy `Shop.csproj` and run `dotnet restore` **before** copying the rest of the code.
3. Publish in the `Release` configuration to `/out`.

**Final stage:**

4. Base `mcr.microsoft.com/dotnet/aspnet:8.0` (the runtime, not the SDK), working folder `/app`.
5. Copy **only** `/out` from the `build` stage.
6. Run as the non-root user `app`.
7. `ENTRYPOINT` in exec form: `dotnet Shop.dll`.
