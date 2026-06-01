<?php
declare(strict_types=1);

session_start();
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>SharkDB - PHP MySQL Admin Panel</title>
  <meta name="description" content="SharkDB is a lightweight PHP MySQL admin panel and modern phpMyAdmin alternative for browsing databases, editing rows, running SQL, and importing or exporting SQL.">
  <meta property="og:title" content="SharkDB - PHP MySQL Admin Panel">
  <meta property="og:description" content="A fast, dark, single-page MySQL database manager built with PHP and Vue 3. A simple phpMyAdmin alternative for local development.">
  <meta property="og:type" content="website">
  <meta name="twitter:card" content="summary">
  <meta name="twitter:title" content="SharkDB - PHP MySQL Admin Panel">
  <meta name="twitter:description" content="A lightweight PHP MySQL admin panel and phpMyAdmin alternative for browsing tables, editing rows, running SQL, and SQL import/export.">
  <link rel="stylesheet" href="assets/styles.css">
  <script type="importmap">
    {
      "imports": {
        "vue": "https://unpkg.com/vue@3/dist/vue.esm-browser.prod.js"
      }
    }
  </script>
</head>
<body>
  <div id="app">
    <div class="boot">Loading SharkDB...</div>
  </div>
  <script type="module" src="assets/app.js"></script>
</body>
</html>
