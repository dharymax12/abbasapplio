# Development

## Requirements
- Node.js 20+
- npm 10+

## Local setup

    npm install
    npm run dev

## Validation

    npm run check
    npm test
    npm run build
    npm run preview

The build output is in dist/. The service worker caches static app assets only.

## Android preparation

After a successful web build, a developer can run npm run cap:android and npm run cap:sync. Android packaging and native authentication are outside this initial release.