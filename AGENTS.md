# Architecture rules
- Keep each annual school page separate and its promotion self-contained so prior school pages and homepage sections remain unchanged.
- Keep countdown calculations in a pure, tested module using an absolute UTC instant so visitor time zones cannot change the start time.
- Use only the hosted iframe for online school registration; accept resize messages only from the embedded frame and its exact trusted origin. Offer paper registration through a hosted PDF asset and mailing instructions, not a custom data-handling backend.
- Keep annual school location and mailing details in the school's data module and embed maps by the supplied address so directions and displayed details stay aligned.
