**CleanPhone** removes the spaces from an account's phone number. But every save ends with an *infinite loop* error. Press **Load the plug-ins** and look at the traces: the depth grows until the platform gives up.

Repair it. The step is registered on Update in **PreOperation** with the filter `telephone1`, and that's all you need: `+380 44 000 0000` has to be saved as `+380440000000`, with the plug-in running only once. Clearing the phone must work too.
