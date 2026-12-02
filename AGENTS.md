# Architecture rules
- Keep each annual school page separate and its promotion self-contained so prior school pages and homepage sections remain unchanged.
- Keep countdown calculations in a pure, tested module using an absolute UTC instant so visitor time zones cannot change the start time.
- Use only the hosted registration iframe for school registration; accept resize messages only from the embedded frame and its exact trusted origin so the static site needs no payment or data-handling backend.
