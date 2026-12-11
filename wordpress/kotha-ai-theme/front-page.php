<?php
if (!defined('ABSPATH')) { exit; }
get_header();
?>
<main id="main-content">
<iframe class="kotha-frame" src="<?php echo esc_url(get_template_directory_uri() . '/app/index.html?v=1.0.0'); ?>" title="<?php esc_attr_e('Kotha AI chatbot', 'kotha-ai-theme'); ?>" allow="clipboard-write"></iframe>
</main>
<?php get_footer(); ?>
