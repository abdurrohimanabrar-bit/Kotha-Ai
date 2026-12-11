<?php
/**
 * Plugin Name: Kotha AI — Local Chatbot
 * Description: Adds a browser-only, rule-based chatbot with the [kotha_ai] shortcode. No API key required.
 * Version: 1.0.0
 * Requires at least: 6.0
 * Requires PHP: 7.4
 * Author: Kotha AI
 */

if (!defined('ABSPATH')) {
    exit;
}

function kotha_ai_local_shortcode($attributes = array()) {
    $attributes = shortcode_atts(array('height' => '850'), $attributes, 'kotha_ai');
    $height = max(480, min(1600, absint($attributes['height'])));
    $url = plugins_url('app/index.html', __FILE__) . '?v=1.0.0';

    return sprintf(
        '<iframe class="kotha-ai-chat" src="%s" title="%s" width="100%%" height="%d" style="display:block;width:100%%;max-width:100%%;border:0;border-radius:16px;background:#101512" loading="lazy" allow="clipboard-write"></iframe>',
        esc_url($url),
        esc_attr__('Kotha AI chatbot', 'kotha-ai'),
        $height
    );
}

add_shortcode('kotha_ai', 'kotha_ai_local_shortcode');
