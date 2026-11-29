---
description: 'Append .qr to a short URL to display its QR code.'
---

# Example plugin: QRCode

Add "`.qr`" to short URLs to display the shorturl's QR code.

## Install

- In `/user/plugins`, create a new folder named `qr-code`
- In this new directory, create a blank file named `plugin.php`
- In this new file, cut and paste the following code
- Go to the Plugins administration page and activate the plugin

## Code

```php
<?php
/*
Plugin Name: QR Code Short URLS
Plugin URI: https://yourls.org/
Description: Add .qr to shorturls to display QR Code
Version: 1.1
Author: Ozh
Author URI: https://ozh.org/
*/

// Kick in if the loader does not recognize a valid pattern
yourls_add_action('redirect_keyword_not_found', 'ozh_yourls_qrcode', 1);

function ozh_yourls_qrcode( $request ) {
        // Get authorized charset in keywords and make a regexp pattern
        $pattern = yourls_make_regexp_pattern( yourls_get_shorturl_charset() );

        // Shorturl is like bleh.qr?
        if( preg_match( "@^([$pattern]+)\.qr?/?$@", $request[0], $matches ) ) {
                // this shorturl exists?
                $keyword = yourls_sanitize_keyword( $matches[1] );
                if( yourls_is_shorturl( $keyword ) ) {
                        // Show the QR code then!
                        // API documentation: https://goqr.me/api/doc/create-qr-code/
                        // Terms: Requesting IP and referrer are logged, but not requested QR data. Limit 10,000 requests per day.
                        header('Location: https://api.qrserver.com/v1/create-qr-code/?size=200x200&qzone=2&ecc=M&data='.YOURLS_SITE.'/'.$keyword);
                        exit;
                }
        }
}
```
