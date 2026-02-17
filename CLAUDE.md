# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build & Development Commands

```bash
npx react-native start          # Start Metro dev server
npx react-native run-android    # Build and run on Android
npx react-native run-ios        # Build and run on iOS
yarn lint                        # ESLint
yarn test                        # Jest tests
yarn clean                       # Remove node_modules and yarn.lock
```

After `yarn install`, `patch-package` runs automatically via postinstall.

## Architecture

**React Native CLI (no Expo)** project using TypeScript strict mode. Feature-first architecture with Zustand for client state and TanStack React Query v5 for server state.

### Key Directories

- `src/screens/` — Each screen is a standalone feature module with its own `index.tsx` (layout only), `styles.tsx`, `components/`, `hooks/`, `stores/`, and `types/`
- `src/services/` — All backend communication, grouped by API domain. Each has `feature.service.ts` and `feature.types.ts`. All use the shared `apiClient` (fetch-based, auto-injects Firebase Bearer token)
- `src/store/` — Global Zustand stores (auth, app, coin, notifications, sheets, sidebar, etc.)
- `src/navigations/` — React Navigation v7 stacks: root splits into Auth, Main (with bottom tabs), Admin, and UpdateRequired flows
- `src/providers/` — Context providers: QueryProvider (React Query), WebSocketProvider (real-time market data), ThemeProvider (dark/light), IAPProvider (in-app purchases)
- `src/localization/` — i18next with English and Turkish (`src/localization/locales/`)
- `src/utils/` — Responsive scaling (`horizontalScale`, `verticalScale`, `moderateScale`), logging (`createUILogger`), error handling

### API Client

Custom `ApiClient` class in `src/services/apiClient.ts` wraps `fetch` with:
- Automatic Firebase ID token injection
- 15s default timeout with AbortController
- Typed `ApiResponse<T>` / `ApiErrorResponse` return format
- Query parameter serialization

### WebSocket

Custom `WebSocketProvider` handles real-time feeds (positions, order fills, P&L, signals, online count) with auto-reconnect and background/foreground awareness.

### Auth Flow

Firebase Authentication (email/password + Google Sign-In) → backend email verification via OTP → profile completion check via `decideNextStep()` → app entry.

## Code Conventions

- **Screen `index.tsx`**: Pure layout composition only. No heavy logic, no raw `Text`/`Image`, no inline styles.
- **Styles**: Always in separate `styles.tsx` files using `StyleSheet.create()`. Import as `S` or `styles`.
- **TypeScript**: No `any`. All props, responses, and state must be typed with interfaces.
- **Memoization**: Always `useCallback` for functions passed to children, `useMemo` for expensive computations.
- **Lists**: Use `FlashList` or optimized `FlatList` with `keyExtractor`.
- **Animations**: React Native Reanimated v4. Keep animation logic in custom hooks. Ensure UI thread execution (`worklet`).
- **State decisions**: React Query for cached/refetchable server data. Simple `useEffect`+`useState` for fire-and-forget fetches. Zustand for global UI state. Avoid prop drilling beyond 2 levels.
- **Services**: All API calls go through `src/services/` using the global `apiClient`. Group by API controller/route.
- **Fonts**: DMSans family (Bold, Medium, Regular).
- **Forms**: react-hook-form + yup validation.
