---
description: 'The yourls-api.php API: built-in actions (shorturl, expand, url-stats, stats, db-stats, version), parameters, output formats, authentication, and request examples in JavaScript and PHP.'
---

# API

YOURLS comes with an API wrapper, `yourls-api.php` at the root of your install.
The API allows to:

- Generate or get existing short URLs, with sequential or custom keyword.
- Get some statistics about your links: top clicked links, least clicked links, newest links.
- Return your preferred output format: JSON, XML, or simple raw text.
- Authenticate either with login/password or using a secure [passwordless](passwordless-api) mechanism.
- Even define your own custom API requests and actions.

## Usage

Parameters must be sent to `https://your-own-domain-here.com/yourls-api.php` either via GET or POST.

:::tip
Remember to URL-encode parameters if via GET
:::

The built-in API parameters are:

- Authentication:
  - A valid `username` / `password` pair, or
  - Your `signature` token (see [Passwordless API](passwordless-api) requests)
- One of the following built-in `action` values:
  - `shorturl` action: Get short URL for a link.
    - the `url` to shorten
    - optional `keyword` for custom short URLs
    - optional `title` to override YOURLS' auto-fetch
    - `format`: one of `jsonp`, `json`, `xml`, or `simple`
  - `expand` action: Get long URL of a shorturl.
    - the `shorturl` to expand (can be either `abc` or `https://sho.rt/abc`)
    - `format`: one of `jsonp`, `json`, `xml`, or `simple`
  - `url-stats` action: Get stats about one short URL.
    - the `shorturl` for which to get stats (can be either `abc` or `https://sho.rt/abc`)
    - `format`: one of `jsonp`, `json`, or `xml`
  - `stats` action: Get stats about your links.
    - the `filter`: one of `top`, `bottom` , `rand`, or `last`
    - the `limit` (maximum number of links to return)
    - optional `start` (offset of the first link to return, for pagination)
    - `format`: one of `jsonp`, `json`, or `xml`
  - `db-stats` action: Get global link and click counts.
    - `format`: one of `jsonp`, `json`, or `xml`
  - `version` action: Get YOURLS version.
    - optional `db` set to `1` to also get the database schema version
    - `format`: one of `jsonp`, `json`, `xml`, or `simple`

The `format` parameter defaults to `xml` when omitted. With `jsonp`, pass the name of your JavaScript function in a `callback` (or `jsonp`) parameter.

When the `shorturl` action is given a long URL that already exists and your setup only allows one short URL per long URL (see `YOURLS_UNIQUE_URLS` in [Configuration](/docs/guide/essentials/configuration)), the response has `status` set to `fail`, `statusCode` set to `409` and contains the existing `shorturl`.

## Examples

### `GET` request with JavaScript (using jQuery) to shorten a URL

#### JavaScript Request

```javascript
var api_url = 'https://sho.rt/yourls-api.php'
var response = $.get(
  api_url,
  {
    username: 'your_username',
    password: 'your_password',
    action: 'shorturl',
    format: 'json',
    url: 'https://ozh.org/',
  },
  // callback function that will deal with the server response
  function (data) {
    // now do something with the data, for instance show new short URL
    alert(data.shorturl)
  },
)
```

#### JSON Return

```json
{
  "url": {
    "keyword": "ozh",
    "url": "https:\/\/ozh.org",
    "title": "Ozh RICHARD \u00ab ozh.org",
    "date": "2014-10-24 16:01:39",
    "ip": "127.0.0.1"
  },
  "status": "success",
  "message": "https:\/\/ozh.org added to database",
  "title": "Ozh RICHARD \u00ab ozh.org",
  "shorturl": "https:\/\/sho.rt\/ozh",
  "statusCode": "200"
}
```

### `POST` request with PHP to expand a short URL.

#### PHP Request

```php
<?php
$username = 'your_username';
$password = 'your_password';
$api_url =  'https://sho.rt/yourls-api.php';

// Init the CURL session
$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, $api_url);
curl_setopt($ch, CURLOPT_HEADER, 0);            // No header in the result
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true); // Return, do not echo result
curl_setopt($ch, CURLOPT_POST, 1);              // This is a POST request
curl_setopt($ch, CURLOPT_POSTFIELDS, array(     // Data to POST
    'shorturl' => 'ozh',
    'format'   => 'json',
    'action'   => 'expand',
    'username' => $username,
    'password' => $password
));

// Fetch and return content
$data = curl_exec($ch);
curl_close($ch);

// Do something with the result. Here, we echo the long URL
$data = json_decode( $data );
echo $data->longurl;
```

#### XML Return

```xml
<result>
    <keyword>ozh</keyword>
    <shorturl>https://sho.rt/ozh</shorturl>
    <longurl>https://ozh.org/</longurl>
    <title>Ozh RICHARD « ozh.org</title>
    <message>success</message>
    <statusCode>200</statusCode>
</result>
```

## Sample file

There's a sample PHP file included, at the root of your install, that serves as an example on how to play with the API.
Copy and modify this file to suit your needs.

## Expand the API

You can easily implement custom API actions with a plugin. See the plugin list for examples: [YOURLS/awesome](https://github.com/YOURLS/awesome).
