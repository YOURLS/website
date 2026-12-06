---
description: 'How to declare users and passwords in config.php, how YOURLS auto-encrypts them, and how to fix related errors.'
---

# Credentials

**How to use encrypted passwords in your config file.**

In `config.php`, the variable `$yourls_user_passwords` shall contain an array of usernames and passwords.

To improve security and user experience, YOURLS **automatically encrypts** these passwords within your config file.

## Editing login & passwords in `config.php`

Edit and save your config file with an array of simple `key => value` associations like the following:

One login/password:

```php
<?php
$yourls_user_passwords = array(
    'joe' => 'MyPassword',
);
```

Two or more users and login/passwords pairs:

```php
<?php
$yourls_user_passwords = array(
    'joe'     => 'MyPassword',
    'Randall' => 'correct horse battery staple',
    'leetboy' => 'h3ll0w0rld!',
    'api'     => 'passwordfortheapi',
);
```

## Password auto-encryption

Next time you'll run YOURLS, this array will be rewritten, replacing plain text passwords with encrypted and
undecipherable hashes. If you check now your `config.php`, you should see something like:

```php
<?php
$yourls_user_passwords = array(
    'joe' => 'phpass:!2y!10!Fk3Bq7qXHcZvDnKQZbD1eOq7pI2y3yA6t0uW2YJm9kV8xQ0dC4o2G' /* Password encrypted by YOURLS */ ,
    'api' => 'phpass:!2y!10!0bTz8vYkN6ZR1sLw3eH5aOmX7cQ9dF2gJ4uK6iB8nV1yZ3rT5sW7C' /* Password encrypted by YOURLS */ ,
    // etc.
);
```

User will still log in using `joe` as a username and `MyPassword` as a password, but this password is no longer written
down anywhere in the config file.

:::tip Nerd note:
We're using PHP's `password_hash()` with PHP's default password hashing algorithm, an industry standard strong one-way hashing algorithm.
This will hash your passwords so tight even the NSA will never be able to find out.
:::

## FAQ

### I have an error message: "_Could not auto-encrypt passwords_"

If YOURLS cannot edit and save your `config.php` file, you will see the following notice:

> _Could not auto-encrypt passwords. Error was: "cannot write file"._

Your config file is probably locked for reading and or writing (eg _chmoded_), which can be a good security practice. In a terminal console, note
the original _chmod_ (`stat -c "%a" config.php`), temporarily lift that restriction (`chmod 0666 config.php`), load a YOURLS page again,
then `chmod` it back to the original value (for example `chmod 600 config.php`).

### I have an error message: "_Password stored as MD5 hash_"

If your `config.php` contains password encrypted the old way with `md5()`, you should consider using more robust hashes.

To do so: simply replace the string `md5:<5 digits>:<32 chars>` with your password in clear text, load a YOURLS page again. Everything should be now encrypted.

### Why hash passwords?

Storing your password as a encrypted hash is more secure: if someone has access to your `config.php`, they won't be able to determine what your password is and won't be able to log in your setup. The drawback is that if you forget your own password, you cannot retrieve it: see below.

### I don't remember my password / I want to change it

Simply edit your `config.php` and write a new password in clear text. Next time you'll load YOURLS, it will be encrypted again.

### I don't want to encrypt my password

If for some reason you'd rather keep your password unencrypted and in plain text in your config, simply add the following at the end of your `config.php`:

```php
define( 'YOURLS_NO_HASH_PASSWORD', true );
```
