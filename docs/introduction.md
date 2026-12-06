---
description: 'What YOURLS is, its main features, and the server requirements: Apache 2.4 with mod_rewrite or Nginx, PHP 8.1+, MySQL 5.5+ or MariaDB 10.0+.'
slug: /
---

# Welcome to YOURLS

## Introduction

**YOURLS** is a powerful set of PHP scripts that empowers you to run **Y**our **O**wn **URL** **S**hortener, on your server.
With YOURLS, you have complete control over your links, detailed statistics, plugin support, and more, all wrapped in a free and open-source package.

## Key Features

- **Total Control**: YOURLS lets you take charge of your short links. Use your domain or subdomain, ensuring that your branding takes center stage.
- **Detailed Stats**: Gain insights into link performance with YOURLS' comprehensive statistics and analytics.
- **Extensible**: Customize and extend your URL shortener with a variety of plugins available in the YOURLS ecosystem.
- **Open Source**: YOURLS is open-source, allowing you to modify and adapt it to your specific needs.

## Requirements

To get started with YOURLS, you need to ensure that your server and client meet the following requirements:

### Server Requirements

- **Web Server**: Apache (httpd) version **2.4** or greater with the **`mod_rewrite`** module enabled, or Nginx. See [Server configuration](/docs/guide/server-configuration).
- **PHP**: PHP version **8.1** or greater is required for YOURLS to function correctly.
  - If you plan on utilizing the YOURLS API, make sure the PHP [cURL](https://www.php.net/curl) extension is enabled.
- **Database**: YOURLS supports either MySQL (version **5.5** or greater) or MariaDB (version **10.0** or greater) for storing link data.
- **HTTPS Support**: For security reasons, we recommend hosting your YOURLS installation on a server with HTTPS support.

### Client Requirements

For accessing and using your shortened links, any modern web browser will suffice.

By meeting these requirements, you can leverage the full potential of YOURLS to create and manage your URL shortener. If you're ready to get started, head over to the installation guide for a step-by-step setup process.
