Write `createClock()`, time that only moves when the test says so. It returns:

- `setTimeout(fn, ms, ...args)`, `setInterval(fn, ms, ...args)` and `clearTimeout(id)` (which also clears intervals); ids are numbers from 1;
- `now()`: the current fake time, from 0;
- `tick(ms)`: moves time forward and runs every timer that falls into this period, **in order of their time** (ties by creation order), setting `now()` to the moment of each. Timers created during `tick` run too, if they fall into the period;
- `pending()`: how many timers are waiting.

Then use it to test a `debounce` instantly.

## Expected output

```text
20ms a
30ms tick
40ms nested start
45ms nested end
50ms b
60ms tick
pending 0 at 70
[]
[ 'b@1500', 'c@2500' ]
```
