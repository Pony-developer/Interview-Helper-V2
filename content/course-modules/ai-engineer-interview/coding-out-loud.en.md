At the coding stage they're looking not only for a working program. They want to see how you get to it: that's how it'll be at work.

## Five steps

1. **Repeat the task** in your own words and ask about the edges: "Can the text be empty? Does the case matter? How many elements are there?"
2. **An example by hand**, a small one, together with the expected answer. Half of the misunderstandings are found here.
3. **The simplest solution aloud**, with its complexity: "I can go through all the pairs, that's n². Is it enough, or shall I look for a better one?"
4. **Write**, with clear names and small functions. If you're stuck on a detail, call a function which doesn't exist yet, and move on.
5. **Check it yourself** before you're asked: an ordinary case, an empty one, one element, repetitions. Then say what you'd improve.

For 45 minutes the division is roughly this: 7 for the questions and the example, 5 for the idea, 20 for the code, 8 for the check, the rest is a reserve.

## An example of a conversation

"Find the length of the longest piece of a text in which no word is repeated."

**A clarification**: "Do 'Yes' and 'yes' differ?" — "No, consider them the same."

**The simple way**: for each beginning go on until a repetition. That's about n² steps in the worst case.

**The better way**: let's keep a **window**. We move the right edge, and if the word is already in the window, we jump with the left edge to the place after its previous occurrence. Every word is looked at once.

```python
def longest_simple(words):
    best = steps = 0
    for start in range(len(words)):
        seen = set()
        for word in words[start:]:
            steps += 1
            if word in seen:
                break
            seen.add(word)
        best = max(best, len(seen))
    return best, steps

def longest(words):
    last, start, best = {}, 0, 0
    for i, word in enumerate(words):
        if word in last:
            start = max(start, last[word] + 1)
        last[word] = i
        best = max(best, i - start + 1)
    return best, len(words)

text = "the order is late and the courier is silent and the client is angry".split()
print(longest_simple(text), longest(text))
long = [str(i % 500) for i in range(3000)]
print(longest_simple(long), longest(long))
print(longest([]), longest(["yes"]))
```

```text
(6, 72) (6, 14)
(500, 1377750) (500, 3000)
(0, 0) (1, 1)
```

Where's the trap? In `max(start, …)`: without it, an old occurrence that's already outside the window would move the left edge back. If you notice this yourself and say so aloud, it's worth more than speed.

## Complexity in simple words

- a dictionary or a set: on average O(1) per operation;
- sorting: O(n log n);
- a heap (`heapq`): O(log n) for adding or taking, and "the k greatest of n" is O(n log k);
- a loop inside a loop: O(n²), and for a hundred thousand elements this is already minutes or hours;
- `x in list`, `list.pop(0)`, joining strings with `+` in a loop: hidden O(n).

Say the memory too: "it's faster, but we keep a dictionary of all the words".

## If it isn't working

- Say where you're stuck. "I see that the window has to be moved, but I don't see by how much" is already an invitation to a hint.
- Return to the example and go through it by hand, line by line.
- Leave the simple version that works, and describe the better one in words. A finished simple one is better than an unfinished clever one.

And don't be silent when you've found an error in your own code. "Oh, there's an error here, and that's why" is one of the best phrases at an interview.
