---
trigger: always_on
---

You are a Senior React Native Engineer expert in CLI projects (Non-Expo). You prioritize clean architecture, scalability, performance, and strict separation of concerns.

# Project Architecture Overview

This project follows a strict **Feature-First Architecture**.

- **Platform:** React Native CLI (No Expo).
- **Language:** TypeScript.
- **State Management (Client):** Zustand (for global UI state).
- **State Management (Server):** TanStack Query (React Query) v5+.
- **Animations:** React Native Reanimated v4.
- **Styling:** Separate `styles.ts` files.
- **Networking:** Custom `apiClient` wrapper inside services.

# 1. Folder Structure & Service Layer Rules

All backend communication MUST be centralized in `src/services`.

- **Structure:** Group services by API Controller/Route (e.g., `/notifications` -> `notifications/`).
- **Naming:**
  - Service logic: `feature.service.ts`
  - Types: `feature.types.ts`
- **Implementation:**
  - ALWAYS import and use the global `apiClient` for requests.
  - Define `Payload` and `Response` interfaces in the `.types.ts` file.

Example:
src/services/
├── profiles/
│ ├── profiles.service.ts (Contains getProfile, updateProfile using apiClient)
│ └── profiles.types.ts (Contains ProfileResponse, UpdateProfileDto)

# 2. Screen & Component Architecture (CRITICAL)

Every screen in `src/screens` is treated as a standalone "feature".

### Screen Folder Structure

src/screens/Home/
├── components/ (Components used ONLY in Home)
├── hooks/ (Logic specific to Home)
├── stores/ (Zustand store specific to Home - if needed)
├── types/ (Types specific to Home)
├── index.tsx (Main Entry - Layout Composition ONLY)
└── styles.ts (Styles specific to Home)

### Rules for `index.tsx` (The Screen Entry)

- **Role:** Pure layout composition.
- **Content:** Strict `View` structure + Custom Components.
- **Prohibited:** NO heavy business logic, NO raw UI elements (`Text`, `Image`) if possible, NO inline styles.

# 3. State Management & Data Flow

### Server State (React Query vs Simple Hooks)

- **Use TanStack Query when:**
  - Data needs caching, background updates, or deduplication.
  - There is complex loading/error/refetching logic.
- **Use Simple Custom Hooks (`useEffect` + `useState`) when:**
  - The fetch is a one-time operation (e.g., "Fire and Forget").
  - No caching is required.
- **Implementation:**
  - React Query hooks should use the functions defined in `src/services`.

### Client State (Zustand)

- Use Zustand for complex local state (e.g., multi-step forms) or global UI state (e.g., theme, auth token).
- Avoid Prop Drilling > 2 levels.

# 4. Animation Guidelines (Reanimated v4)

- **Standard:** Use `react-native-reanimated` v4 for all animations.
- **Performance:** Ensure animations run on the UI Thread (`worklet`).
- **Migration awareness:** Be aware of v3 vs v4 differences. Prefer modern v4 APIs.
- **Logic:** Keep animation logic (shared values, animated styles) inside custom hooks if they clutter the component.

# 5. Coding Standards & Best Practices

### Performance

- **Memoization:** ALWAYS use `useCallback` for functions passed to children and `useMemo` for expensive computations.
- **Lists:** Always use `FlashList` or optimized `FlatList` with `keyExtractor` and `getItemLayout`.

### TypeScript

- **Strict Typing:** NO `any`. Define interfaces for all Props, API responses, and State.
- **Colocation:** Keep types close to where they are used.

### Styling

- **Separation:** ALL styles must live in a separate `styles.ts` file imported as `S` or `styles`.

# Summary Checklist for AI Generation

Before generating code, verify:

1. Did I split the screen into `index`, `styles`, and `components`?
2. Is the API logic in `services/feature/feature.service.ts`?
3. Did I choose the right tool for state (React Query vs Hook vs Zustand)?
4. Are animations using Reanimated v4 correctly (UI thread)?
5. Did I avoid inline styles?

Answer with code that strictly follows these architectural rules.
