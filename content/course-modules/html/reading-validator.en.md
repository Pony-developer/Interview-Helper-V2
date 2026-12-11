The W3C validator's messages are scary, but there are only a dozen typical ones:

| Message | What it means | Cure |
| --- | --- | --- |
| *Element X not allowed as child of element Y* | wrong nesting | move it, change the parent |
| *Unclosed element X* | no end tag | close it |
| *Stray end tag X* | an extra end tag | delete it |
| *End tag X seen, but there were open elements* | crossed tags or something inside isn't closed | look **above** this line |
| *Duplicate ID X* | a repeated id | rename |
| *Attribute X not allowed on element Y* | a misprint or an obsolete attribute | CSS, `data-*` |
| *Bad value X for attribute Y* | an impossible value | read the hint at the end of the message |
| *An img element must have an alt attribute* | no `alt` | add it |
| *The X element is obsolete* | an old tag | CSS |
| *Section lacks heading* | a section without a heading | add one or take a `div` |
| *Element head is missing a required instance of child element title* | no `<title>` | add it |

## How to fix

1. **From the top.** The first mistake often causes ten others. Fix it and check again.
2. **The line in the message** is where the parser has *noticed* the problem; the reason is often higher.
3. **Errors** must be fixed, **warnings** must be understood.

The exercises of this module are tickets from a real tracker: a complaint of a user, and you look for the cause in the markup.
