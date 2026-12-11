A complaint: “The page opens for eight seconds on a phone.” In the code:

- a script in the head blocks the page;
- the first picture, 4000 pixels wide, is loaded for phones as well; there are `hero-800.jpg` and `hero-1600.jpg`, the picture always takes the full width;
- the pictures below load at once, and without sizes (all 400×300);
- the video at the bottom downloads entirely though nobody has pressed “play”.
