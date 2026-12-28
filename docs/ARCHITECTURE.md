# Architecture

Expo Router screens live in `app/`. Shared UI lives in `components/`. Network and auth logic lives in `service/`. Client state lives in `store/` with Zustand. Keep screens thin: move reusable logic into hooks or services.
