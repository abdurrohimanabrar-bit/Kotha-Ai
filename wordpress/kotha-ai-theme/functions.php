<?php
if (!defined('ABSPATH')) { exit; }
function kotha_ai_theme_setup() {
    add_theme_support('title-tag');
    add_theme_support('post-thumbnails');
    add_theme_support('automatic-feed-links');
    add_theme_support('html5', array('search-form', 'comment-form', 'comment-list', 'gallery', 'caption', 'style', 'script'));
}
add_action('after_setup_theme', 'kotha_ai_theme_setup');
function kotha_ai_theme_assets() {
    wp_enqueue_style('kotha-ai-theme', get_stylesheet_uri(), array(), '1.0.0');
}
add_action('wp_enqueue_scripts', 'kotha_ai_theme_assets');
