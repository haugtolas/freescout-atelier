# Changelog

## 2.0.0

Rebuilt for the new design of FreeScout 1.8.255. **Needs FreeScout 1.8.255 or newer**: update FreeScout first (on an older version Atelier 2 stays inactive).

- Atelier now works with FreeScout's own design and its own dark mode instead of repainting the former interface: one stylesheet generated from FreeScout's, tinted with your ambiance and accent.
- One switch: FreeScout's "Appearance" menu (Light, Dark, Match my device) drives the theme. Atelier's choices (e-mail display, ambiance, density, surfaces) are in the same menu. The separate contrast button is gone, and each agent's former choice is carried over.
- Removed: the "Modern line icons" option (FreeScout now ships line icons) and the light-theme guards that the old interface needed.
- E-mails in dark mode: plain messages blend into the page, coloured ones are adapted, and a white background set by the sender no longer turns into a black block.
- The standard blue FreeScout logo is left untouched; custom white logos are still made visible on the light bar.
- Fixed on phones and small tablets: in FreeScout's dark mode, cell borders ran across the text of the conversation list.
- Dialogs use a neutral veil instead of a blue one.
- Long labels are no longer cut: folder names, the "Mailbox Settings" button, the "Waiting Since" column, the assignee button.
- Dark top bar (Customization module): menu text stays readable and a white logo stays visible in the light theme.
- The top bar follows the theme again (light in the light theme, dark in the dark one), even when the Customization module or your CSS paints it black. New option "Keep the top bar colour set by another module" for those who want the opposite.
- A custom logo keeps its own shape: FreeScout rounds every logo like its own blue tile, which cropped square and wide logos.
- Icons are centred in every browser. FreeScout places its icons with `vertical-align: middle`, which depends on the font metrics and puts them too low in Safari (settings and modules menus, round badges, buttons). Atelier draws small icons without that dependency, centres the icons of the side menus on their row, and measures the real rendering to correct any icon, round badge or pill that is still off its box, including those of other modules. Round or square badges that are themselves the icon element (the teams list) are centred with flex.
- Tag pills keep a border of their own colour instead of the accent blue.
- The administrator badge on the users cards is no longer stuck in the corner.
- The open or active item of the top bar keeps Atelier's colours even when a module defines its own menu variables.
- New "Custom JS" setting, next to Extra CSS: administrators can add their own JavaScript without editing any file on the server. It runs on every page for signed-in agents once the page is loaded, is served as a separate file, and an error in it only reaches the browser console. It is not part of exports.
- The "Normal" priority in the priority menu is a clear ring in both themes (it was nearly invisible, mostly in dark).
- The sender logo in the conversation list is drawn like the one in the conversation: round, instead of a square inside a circle.
- Text editor: the frame, the tool bar, the footer and the send button share one radius, so the bottom corners (including the send button's) are rounded like the top ones.
- Sender logos are fitted in their circle: transparent margins and white backgrounds are cut away and the real content is centred; a full-bleed picture fills the circle. Same rule in the list, the conversation and the customer card.
- The mailbox picture (image, SVG, even an SVG that carries letters) fills its whole round avatar (52 px) instead of floating small inside a dark frame; a font icon is centred in it.
- The conversation toolbar keeps FreeScout's own geometry for every action, including those added by modules (snooze, follow...): none sits higher than the others.
- The picture or button a module puts in the mailbox header (a mailbox icon, an info button) is a round avatar beside the name, ringed in the mailbox colour, instead of a square floating at the right.
- Text that cannot be read on its background is corrected in both themes, on every page: a module's dark-blue title on the dark page (Reports), white on white. Only text below a 2.6 contrast ratio is touched.
- The icons of the conversation toolbar (reply, note, delete, tags, more) stay on the middle line of the bar: the buttons are 34 px high but the bar keeps its original height, and padded click areas are left to FreeScout's own geometry.
- Sender logos are back in the conversation list (and in search results), not only in the message and the customer card. Sub-domains such as bounces.shop.com use the company's own logo.
- Top bar: the name next to the logo no longer collides with the first menu, and the open/active menu item stays readable whatever CSS another module adds.
- The buttons above a conversation (assignee, status, priority) are rebuilt: icon, label and arrow on one line, same height, same style.
- Customer column: long labels such as the spam-filter badge wrap instead of widening the page; the small info icon sits next to it.
- E-mails in dark mode: a transparent logo drawn in dark ink is no longer left dark on the dark page; white lands exactly on the page tone.
- The compact density works again with the new design (sidebar, list and message headers).
- A module button in the mailbox header is shown small, in the corner.
- Settings, profile and status pages fit next to their menu on narrower screens.
- The built-in updater now refuses a release that needs a newer FreeScout.

## 1.7.3

- Bar shown when conversations are ticked (assignee, status, merge, delete): rounded at both ends (the left end was square while the right end was round), and the icons are centred in their buttons (they sat 2-3 px low).
- Phone: the box with the settings cog and the new conversation button is centred in the mailbox bar (it was 3 px too low) and has the same margin on both sides.
- Conversation: the star next to the number is centred on the digits (about 2 px low), the settings cog of the customer column is centred in its grey band (3 px low, also on a phone), and the reply, note, delete and "more" icons of the toolbar are on the centre line of the bar (3 px low on a computer, 2 px on a phone).
- Sender logo used as the avatar: it fills most of the disc instead of a small mark in a big white circle.
- Conversation list: the "Waiting since" column is wide enough for its header; the label and the sort arrow were cut off and the page could be scrolled sideways by 9 px.
- Dark theme: the small chevron that opens the list on a conversation was a bright pale block with a white edge.
- New conversation: the e-mail / phone switch is 28 px high again (it was squeezed to 16 px and cut the icons).

## 1.7.2

- Windows of the AI Integration module (Draft Reply, Summarize, Rephrase) follow the theme. The loading veil (shown while a draft is being rewritten from your instructions) was white over the dark theme and had a square bottom-left corner; it now takes the colour of the window and follows its rounded corners. The separators between drafts and the result boxes (light grey, unreadable text in "Rephrase") are themed too.
- Dialogs that modules add to the page get the same dark-theme safety net as the rest of the interface: light backgrounds painted by a module are turned into theme surfaces.
- Menus: an icon in front of a menu entry (for example the link to the public Knowledge Base) is centred on the text, in both icon sets: it used to sit about 2 px too low. Menus are fully opaque: text behind an open menu no longer shows through it, with or without Liquid glass.
- Top bar on a phone: the theme, notification and search icons are centred in their row (they sat about 3 px low), every entry starts on the same left edge (the account avatar stuck out by 5 px), and a long label wraps without leaving its small arrow alone on a line.
- Top bar on a computer: icons, avatar and name are on one line, and the name shares the baseline of the menu labels.

## 1.7.1

- Liquid glass: the lit edge of cards, mailbox cards and dialogs now runs all the way round. It used to fade out completely at the top right and bottom left corners, so those corners looked dull, almost angular, next to the bright top left one. The edge keeps its light-from-the-top-left feel but never disappears, in light and dark.
- Home page: the settings menu of a mailbox card no longer slips under the card below it. A card that is hovered, or whose menu is open, now rises above its neighbours, so every entry of the menu stays visible and clickable (the menu used to vanish behind the next card as soon as the pointer came near).
- Icon-only buttons are centred exactly, in light and dark, with or without Liquid glass, with Atelier's icons or the original ones: the arrow that opens a mailbox, the envelope and the cog with its small arrow in the mailbox buttons, and the other icon buttons of the interface. The glyph and the arrow of the cog sit on the same line, and the pair is centred in the button.

## 1.7.0

- New, optional: **Liquid glass**. Translucent, blurred surfaces (top bar, cards, dialogs) over a soft background in your accent colour that reaches the whole page, in light and dark. Menus and pop-overs are almost opaque so text behind them never shows through; the glass look comes from their lit edge, highlight and shadow. The top bar floats and stays in view. Never applied to e-mails, conversation threads or lists. Off by default: choose it in Settings > Atelier > Surfaces, and each agent can switch it from the theme menu in the top bar. It switches itself off when the device asks for reduced transparency or more contrast, and on browsers without background blur.
- Rounded corners done properly across the whole interface: every shape that sits inside a rounded one uses "outer radius minus gap" (concentric corners). Mailbox cards, panels, wells, the conversation sidebar blocks (header follows the corners, all four corners when collapsed), menu items, pop-over titles, dialog headers and footers, the editor frame and toolbar, and the button row of a card. Menus opened from the top bar float 6 px under it so their four corners are free.
- Buttons and fields follow one size scale, with the corner radius growing with the height: extra small 24 px, small 32 px, normal 36 px, large 44 px. Drop-down lists look the same in every browser (they were small pills on iPhone and Safari). Pagination, pills, input groups, labels and counters follow the same radii. Primary buttons get a smooth sheen with Liquid glass.
- Mailbox cards: the coloured band runs to the edge of the card; the counter at the end of a row (new conversations) stays on the line, pinned to the right, even with a long "waiting since" (which is shortened with an ellipsis); the digits line up with or without the grey pill.
- Menus of a mailbox card and of the mailbox sidebar buttons open upwards or downwards depending on the room, and scroll if the window is too short (the top row used to run under the top bar).
- Notifications menu: header, dates and rows run edge to edge and follow the rounded corners of the menu.
- Mailbox sidebar: the active folder only shows its rounded highlight, without a flat rectangle behind it.
- Editors (reply box, templates such as the satisfaction text, signatures, auto-reply): HTML written for a white page, with dark text set inline, was unreadable on the dark theme. It is adapted for display exactly like received e-mails (or shown on white in "paper" mode). Dark logos and pictures sit on a light backing and keep their colours. The HTML itself is never modified.
- A default changed in Settings > Atelier (theme, e-mail display, palette, density, Liquid glass) now applies to everyone once. Before, an agent who had ever picked a value from the top-bar menu kept it for ever. After that one-time reset each agent can still choose for themselves.
- Settings: the theme preview thumbnails use matching radii.

## 1.6.0

- New: quiet announcements for administrators. A small card in the corner tells you about a new feature or asks for your opinion. Shown once per announcement and per administrator, at most one every few days, never on a conversation, never on a phone, plain text only. Once a day the server downloads one public file (`news.json`) from this repository; nothing about your helpdesk is sent. On by default, and one click to turn off in Settings > Atelier > Announcements (then nothing is downloaded or shown). A link in an announcement can only point to this project on GitHub or to a survey service, and the destination is always shown. The latest announcements stay readable in the settings.

## 1.5.8 - first public release

- Teams (and any card with a round icon): the glyph is centred exactly in its disc.
- Reports: date fields keep their value inside the box. On iPhone the value sat lower than its box and spilled over the border.

Earlier versions (1.0 to 1.5.7) were private builds.
