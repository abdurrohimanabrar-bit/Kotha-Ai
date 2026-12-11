=== Kotha AI — Local Chatbot ===
Requires at least: 6.0
Requires PHP: 7.4
Stable tag: 1.0.0

A browser-only, rule-based chatbot. No API key, external AI service, Node.js, or database tables needed.

== Installation ==
1. WordPress Dashboard > Plugins > Add New Plugin > Upload Plugin.
2. Select kotha-ai.zip, install, and activate.
3. Edit a page and add a Shortcode block containing [kotha_ai].
4. Publish the page. For Elementor, use its Shortcode widget.
5. Use a full-width page template for the largest chat layout.

Optional height: [kotha_ai height="900"] (480–1600 pixels).

Requires a WordPress site that permits custom plugin installation. WordPress.com availability depends on your plan. Do not upload this ZIP as a theme.

== Capabilities and privacy ==
Replies use bounded rules and prepared text, not a generative AI model. Supports greetings, two-number arithmetic, and selected learning/coding/planning prompts. History, search, export, copy and themes run in the browser. No chat text is sent to an AI provider.

Chat history is saved in browser localStorage under kotha.wordpress.chats. Anyone using the same browser profile on this website can access that history. Clearing/uninstalling the plugin does not erase browser storage; use Clear all chats in the chat settings. Clipboard support requires HTTPS and browser permission. The host must allow same-origin iframe embedding.

The iframe isolates the chatbot design from the WordPress theme. It does not add a floating bubble or replace the site's home page automatically.
