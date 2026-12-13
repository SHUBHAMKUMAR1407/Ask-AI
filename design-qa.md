# Ask AI design QA

The source is the supplied screenshot at `C:/Users/Asus/AppData/Local/Temp/codex-clipboard-vkMOZR.png`. The desktop capture is `C:/Users/Asus/AppData/Local/Temp/ask-ai-ui-check/desktop.png`. Both images are 1917 × 970 pixels. The browser used a 1917 × 970 CSS viewport with a device scale factor of 1. Both screens show an empty selected conversation with the DeepThink menu open.

## Visual comparison

- Layout and spacing. The sidebar is 325 px wide and the composer is 864 × 184 px. The composer and menu align within a few pixels of the reference. The history starts one row higher because the reference includes a sample project.
- Typography and color. The interface uses Inter with a system fallback. Header, navigation and message labels preserve the reference hierarchy. The dark grid, orange and blue border, and purple send button are visible. Muted labels use lighter grays for legibility.
- Assets and copy. The supplied brand mark renders at 40 × 40 px alongside the Ask AI name. Feather icons have slightly different silhouettes in the response menu. Production history and account labels come from the signed-in account.

## Comparison history

- The first mobile capture showed horizontal overflow and a hard edge in the composer glow. The update clipped the decorative glow to the main panel and changed the radial fade. The 390 × 844 capture then filled the viewport.
- A 320 px recheck found the toolbar could outgrow the composer after giving the attachment button a fixed width. Compact button spacing and sizing resolved it. The final 320 × 650 test measured a 320 px document width and placed the send button inside the composer.
- The final mobile captures are `C:/Users/Asus/AppData/Local/Temp/ask-ai-ui-check/mobile.png` and `C:/Users/Asus/AppData/Local/Temp/ask-ai-ui-check/mobile-sidebar.png`, both 390 × 844 at a scale factor of 1.

## Interaction checks

Chrome verified sidebar collapse and reopen, search and clear, account and settings menus, mode and tone selection, message submission and streamed rendering, and new chat. The test used fixture history and a mocked response stream and recorded no uncaught JavaScript exceptions. Flask tests exercised mode and tone instructions, legacy chat requests, and image-only messages with an upstream stub. Live provider responses and microphone permissions were outside the test.

final result: passed
