A long call is sent to speech recognition in pieces. Put the transcripts back together so that nobody notices the seam.

`cut(duration, size, overlap)`: pieces of at most `size` seconds; each next one begins `overlap` seconds before the end of the previous one, and the last one ends together with the recording.

`merge(pieces, overlap)` gets a list of pairs: the start of the piece in the recording and its segments. The time in the segments is counted from the start of the **piece**, and the speakers in each piece are numbered anew. Return the segments with the time from the start of the recording and the common names `A`, `B`, `C`…:

1. speakers of the first piece get names in the order they appear;
2. in the next piece, each speaker gets the name of the one from the earlier segments with whom their speech **coincides in time** the longest (add up the common seconds). Those who don't coincide with anybody get the next free letter;
3. the seam is in the middle of the common part: `start + overlap / 2`. From the earlier segments take those whose middle is before the seam, from the new ones the rest. This way a phrase cut off at the edge gives way to the whole one. Names are matched **before** cutting.

`clock(seconds)`: `01:02:05`, without fractions of a second. `transcript(segments)`: lines `[00:00:07] B: …`, where what one speaker says in a row is joined with a space into one line.

Don't change the segments: `replace(segment, start=...)` makes a copy.

## Expected output

```text
[(0, 60), (50, 100)] [(0, 60)] [(0, 60), (50, 110), (100, 130)]
['00:00:00', '00:00:59', '01:02:05']
0-6 A: Hello, this is Lampa.
7-15 B: Hello. My lamp is broken.
16-40 A: What's the number of the order?
41-51 B: One zero four two.
52-57 A: One moment, please.
58-60 B: Thank you.
61-80 A: A new one will be sent today.
81-95 C: Olha, dinner is ready!
---
[00:00:00] A: Hello, this is Lampa.
[00:00:07] B: Hello. My lamp is broken.
[00:00:16] A: What's the number of the order?
[00:00:41] B: One zero four two.
[00:00:52] A: One moment, please.
[00:00:58] B: Thank you.
[00:01:01] A: A new one will be sent today.
[00:01:21] C: Olha, dinner is ready!
---
[00:00:00] A: Yes. Of course.
[00:00:04] B: Fine.
[01:01:40] A: Bye.
one piece: 6 | the pieces are untouched: 1 0
```
